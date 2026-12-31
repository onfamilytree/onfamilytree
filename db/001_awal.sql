-- Skema OnFamilyTree tahap 1 dan 2. Tabel login (user, session, account, verification) dibuat oleh Better Auth.
create table akun (
  id text primary key references "user"(id) on delete cascade,
  lahir date not null,
  bahasa text not null default 'id' check (bahasa in ('id','en','zh','de','ja','ar')),
  peran text not null default 'anggota' check (peran in ('anggota','relawan','moderator','admin')),
  dibekukan timestamptz,
  dibuat timestamptz not null default now()
);
create table orang (
  id uuid primary key default gen_random_uuid(),
  akun_id text unique references akun(id) on delete set null,
  nama text check (nama is null or char_length(nama) between 1 and 120),
  jk text check (jk in ('L','P')),
  lahir_tahun int check (lahir_tahun between 1000 and 2200),
  wafat boolean not null default false,
  marga text, kota text,
  izin text not null default 'belum' check (izin in ('belum','diundang','setuju','tolak','lewat')),
  diundang_pada timestamptz,
  dibuat_oleh text references akun(id) on delete set null,
  terverifikasi_pada timestamptz,
  versi int not null default 1,
  dibuat timestamptz not null default now()
);
create index on orang (diundang_pada) where izin = 'diundang';
create table hubungan_anak (
  ortu uuid not null references orang(id) on delete cascade,
  anak uuid not null references orang(id) on delete cascade,
  jenis text not null default 'kandung' check (jenis in ('kandung','tiri','angkat')),
  primary key (ortu, anak), check (ortu <> anak)
);
create index on hubungan_anak (anak);
create table pernikahan (
  id uuid primary key default gen_random_uuid(),
  a uuid not null references orang(id) on delete cascade,
  b uuid not null references orang(id) on delete cascade,
  status text not null default 'tercatat' check (status in ('tercatat','aktif','berakhir')),
  dibuat timestamptz not null default now(), check (a < b), unique (a, b)
);
create table undangan (
  sidik text primary key,                 -- hanya hash token yang disimpan
  orang_id uuid not null references orang(id) on delete cascade,
  dari text not null references akun(id) on delete cascade,
  kedaluwarsa timestamptz not null, dipakai timestamptz
);
create table permintaan (
  id uuid primary key default gen_random_uuid(),
  pemohon uuid not null references orang(id) on delete cascade,
  penerima uuid not null references orang(id) on delete cascade,
  status text not null default 'menunggu' check (status in ('menunggu','ya','salah','tidak_kenal','lapor')),
  dibuat timestamptz not null default now(), dijawab timestamptz
);
create unique index satu_permintaan_aktif on permintaan (pemohon, penerima) where status = 'menunggu';
create table pengakuan (
  id uuid primary key default gen_random_uuid(),
  pemohon uuid not null references orang(id) on delete cascade,
  pengaku uuid not null references orang(id) on delete cascade,
  jenis text not null check (jenis in ('kerabat','relawan')),
  alasan text, dibuat timestamptz not null default now(), dicabut timestamptz, alasan_cabut text,
  check (pemohon <> pengaku), check (dicabut is null or alasan_cabut is not null)
);
create unique index satu_pengakuan on pengakuan (pemohon, pengaku) where dicabut is null;
create table persetujuan (
  id bigint generated always as identity primary key,
  akun_id text not null references akun(id) on delete cascade,
  tujuan text not null, versi_teks text not null, diberikan timestamptz not null default now(), ditarik timestamptz
);
create table riwayat (
  id bigint generated always as identity primary key,
  orang_id uuid not null, akun_id text, tindakan text not null, lama jsonb, baru jsonb, waktu timestamptz not null default now()
);
create index on riwayat (orang_id);
create table daftar_hapus (jenis text not null, nomor text not null, waktu timestamptz not null default now(), primary key (jenis, nomor));
create table jejak_petugas (
  id bigint generated always as identity primary key,
  akun_id text not null, tindakan text not null, berkas uuid not null, alasan text not null check (char_length(trim(alasan)) >= 5), waktu timestamptz not null default now()
);
create table batas (kunci text not null, waktu timestamptz not null default now());
create index on batas (kunci, waktu);
create table surat (
  id uuid primary key default gen_random_uuid(), tunggal text unique, ke text not null, judul text not null, isi text not null,
  dibuat timestamptz not null default now(), terkirim timestamptz, gagal int not null default 0
);
create table angka_publik (marga text not null, kota text not null, teks text not null, angka int not null, primary key (marga, kota));

-- B13: garis keluarga tidak boleh berputar, dan anak tidak lahir sebelum orang tuanya
create function cek_garis() returns trigger language plpgsql as $$
declare o int; a int;
begin
  perform pg_advisory_xact_lock(7701);
  if exists (with recursive naik(id) as (select new.ortu union select h.ortu from naik n join hubungan_anak h on h.anak = n.id) select 1 from naik where id = new.anak)
    then raise exception 'GARIS_BERPUTAR'; end if;
  select lahir_tahun into o from orang where id = new.ortu; select lahir_tahun into a from orang where id = new.anak;
  if o is not null and a is not null and a <= o then raise exception 'LAHIR_MUSTAHIL'; end if;
  return new;
end $$;
create trigger cek_garis before insert or update on hubungan_anak for each row execute function cek_garis();
create function cek_lahir() returns trigger language plpgsql as $$
begin
  if new.lahir_tahun is not null and exists (
    select 1 from hubungan_anak h join orang x on x.id = case when h.ortu = new.id then h.anak else h.ortu end
    where (h.ortu = new.id and x.lahir_tahun <= new.lahir_tahun) or (h.anak = new.id and x.lahir_tahun >= new.lahir_tahun))
    then raise exception 'LAHIR_MUSTAHIL'; end if;
  return new;
end $$;
create trigger cek_lahir before update of lahir_tahun on orang for each row execute function cek_lahir();

create function leluhur(x uuid, n int) returns table(id uuid, d int) language sql stable as $$
  with recursive t(id, d) as (select x, 0 union select h.ortu, t.d + 1 from t join hubungan_anak h on h.anak = t.id where t.d < n)
  select t.id, min(t.d) from t group by t.id $$;
-- Jalur terpendek lewat leluhur bersama
create function jalur(x uuid, y uuid) returns table(a int, b int) language sql stable as $$
  select p.d, q.d from leluhur(x, 12) p join leluhur(y, 12) q using (id) order by p.d + q.d, abs(p.d - q.d) limit 1 $$;
create function sekeluarga(x uuid, n int) returns table(id uuid) language sql stable as $$
  with recursive turun(id, d) as (select l.id, 0 from leluhur(x, n) l union select h.anak, t.d + 1 from turun t join hubungan_anak h on h.ortu = t.id where t.d < n)
  select distinct turun.id from turun $$;

-- Dua akun database. Halaman publik memakai oft_publik, yang tidak bisa membaca tabel orang sama sekali (O2).
do $$ begin
  if not exists (select from pg_roles where rolname = 'oft_app') then create role oft_app login; end if;
  if not exists (select from pg_roles where rolname = 'oft_publik') then create role oft_publik login; end if;
end $$;
grant usage on schema public to oft_app, oft_publik;
grant select, insert, update, delete on all tables in schema public to oft_app;
grant usage, select on all sequences in schema public to oft_app;
revoke update, delete, truncate on jejak_petugas from oft_app;
revoke update, delete, truncate on daftar_hapus from oft_app;
grant select on angka_publik to oft_publik;

-- Semua orang yang tersambung lewat garis keluarga atau pernikahan, paling jauh n langkah
create function jangkauan(x uuid, n int) returns setof uuid language plpgsql stable as $$
declare lihat uuid[] := array[x]; tepi uuid[] := array[x]; i int := 0;
begin
  while i < n and cardinality(tepi) > 0 loop
    select coalesce(array_agg(distinct s.id), '{}') into tepi from (
      select h.ortu id from hubungan_anak h where h.anak = any(tepi) union select h.anak from hubungan_anak h where h.ortu = any(tepi)
      union select p.a from pernikahan p where p.b = any(tepi) union select p.b from pernikahan p where p.a = any(tepi)) s where s.id <> all(lihat);
    lihat := lihat || tepi; i := i + 1;
  end loop;
  return query select unnest(lihat);
end $$;
-- Kerabat segenerasi atau satu generasi di atas
create function kerabat_pengaku(x uuid) returns table(id uuid, a int, b int) language sql stable as $$
  with recursive t(id, a, b) as (select l.id, l.d, 0 from leluhur(x, 12) l union select h.anak, t.a, t.b + 1 from t join hubungan_anak h on h.ortu = t.id where t.b < t.a)
  select distinct on (t.id) t.id, t.a, t.b from t where t.id <> x and t.a - t.b in (0, 1) order by t.id, t.a + t.b $$;
grant execute on all functions in schema public to oft_app;
