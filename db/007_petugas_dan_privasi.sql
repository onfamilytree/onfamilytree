-- Tabel dan fungsi baru otomatis bisa dipakai aplikasi, tidak pernah oleh akun publik
alter default privileges in schema public grant select, insert, update, delete on tables to oft_app;
alter default privileges in schema public grant usage, select on sequences to oft_app;
alter default privileges in schema public grant execute on functions to oft_app;

-- Petugas (I1 sampai I5, C12). slug '' berarti relawan umum
create table tugas_relawan (akun_id text not null references akun(id) on delete cascade, slug text not null default '', primary key (akun_id, slug));
insert into tugas_relawan select id, '' from akun where peran='relawan';
create table laporan (
  id uuid primary key default gen_random_uuid(), nomor bigint generated always as identity unique,
  pelapor text references akun(id) on delete set null, terlapor text references akun(id) on delete set null,
  jenis text not null check (jenis in ('orang','cerita','permintaan')), sasaran uuid not null,
  alasan text not null check (alasan in ('ancaman','uang','palsu','lain')), isi text not null default '' check (char_length(isi) <= 2000),
  dibuat timestamptz not null default now(), diputus timestamptz, putusan text check (putusan in ('abaikan','sembunyikan','bekukan')), oleh text
);
create index on laporan (dibuat) where diputus is null;
create table banding (id uuid primary key default gen_random_uuid(), akun_id text not null references akun(id) on delete cascade, isi text not null check (char_length(isi) between 10 and 2000), dibuat timestamptz not null default now(), diputus timestamptz, diterima boolean, bekuan timestamptz not null, unique (akun_id, bekuan));
create table permintaan_hapus (
  id uuid primary key default gen_random_uuid(), nomor bigint generated always as identity unique,
  nama text not null check (char_length(nama) between 2 and 120), kontak text not null check (char_length(kontak) between 5 and 200), cerita text not null default '' check (char_length(cerita) <= 1000),
  dibuat timestamptz not null default now(), selesai timestamptz, hasil text check (hasil in ('dihapus','ditolak'))
);
create table ganti_email (
  id uuid primary key default gen_random_uuid(), akun_id text not null references akun(id) on delete cascade, user_baru text not null references "user"(id) on delete cascade,
  dibuat timestamptz not null default now(), setuju uuid[] not null default '{}', petugas text, berlaku timestamptz, selesai timestamptz, batal timestamptz
);
create unique index satu_ganti_email on ganti_email (akun_id) where selesai is null and batal is null;

create table notifikasi (id bigint generated always as identity primary key, akun_id text not null references akun(id) on delete cascade, teks text not null, tuju text not null default '', dibuat timestamptz not null default now(), dibaca timestamptz, tunggal text unique);
create index on notifikasi (akun_id, id desc);

-- Isian yang lebih lengkap (B2, B12, B16, B17, N1)
alter table orang add column gelar text check (char_length(gelar) <= 80), add column aksara text check (char_length(aksara) <= 80), add column wafat_tahun int check (wafat_tahun between 1000 and 2200), add column makam text check (char_length(makam) <= 200),
  add column kisah text check (char_length(kisah) <= 2000), add column generasi_ke int check (generasi_ke between 1 and 999),
  add column budaya text not null default 'umum' check (budaya in ('umum','batak','minang','tionghoa')), add column pengurus uuid references orang(id) on delete set null;
create table koreksi (id uuid primary key default gen_random_uuid(), orang uuid not null references orang(id) on delete cascade, pengusul uuid not null references orang(id) on delete cascade, isi jsonb not null, catatan text not null default '' check (char_length(catatan) <= 500), dibuat timestamptz not null default now(), diputus timestamptz, diterima boolean);
create index on koreksi (orang) where diputus is null;
create table kabar_wafat (orang uuid not null references orang(id) on delete cascade, kerabat uuid not null references orang(id) on delete cascade, waktu timestamptz not null default now(), primary key (orang, kerabat));

-- Sembunyi dari kerabat tertentu atau dari semua orang (J4). dari kosong berarti semua orang
create table sembunyi (orang uuid not null references orang(id) on delete cascade, dari uuid references orang(id) on delete cascade, unique nulls not distinct (orang, dari));
create function tersembunyi(o uuid, dari_siapa uuid) returns boolean language sql stable as $$ select o <> dari_siapa and exists (select 1 from sembunyi s where s.orang = o and (s.dari is null or s.dari = dari_siapa)) $$;
alter table akun add column pengingat boolean not null default true;
alter table permintaan add column diingatkan int not null default 0;

grant select, insert, update, delete on tugas_relawan, laporan, banding, permintaan_hapus, ganti_email, notifikasi, koreksi, kabar_wafat, sembunyi to oft_app;
grant usage, select on all sequences in schema public to oft_app;
grant execute on function tersembunyi(uuid, uuid) to oft_app;
revoke delete, truncate on laporan from oft_app;
