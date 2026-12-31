-- Fitur yang belum boleh dibuka mati sampai admin menyalakannya
create table fitur (nama text primary key, nyala boolean not null default false);
insert into fitur values ('jodoh', false);
-- Status lajang (D2, D3) dan cerai dengan dua konfirmasi (D4)
create table tanya_lajang (id uuid primary key default gen_random_uuid(), orang uuid not null references orang(id) on delete cascade, kerabat uuid not null references orang(id) on delete cascade, jawaban boolean, dibuat timestamptz not null default now(), dijawab timestamptz, check (orang <> kerabat));
create unique index satu_tanya_lajang on tanya_lajang (orang, kerabat) where jawaban is null;
create table minta_cerai (pernikahan uuid primary key references pernikahan(id) on delete cascade, oleh uuid not null references orang(id) on delete cascade, dibuat timestamptz not null default now());
create function punya_pasangan(x uuid) returns boolean language sql stable as $$ select exists (select 1 from pernikahan n join orang o on o.id = case when n.a = x then n.b else n.a end where x in (n.a, n.b) and n.status <> 'berakhir' and not o.wafat) $$;
create function lajang_sejak(x uuid) returns timestamptz language sql stable as $$ select case when punya_pasangan(x) or count(*) < 2 then null else min(w) end from (select max(dijawab) w from tanya_lajang where orang = x and jawaban and dijawab > now() - interval '180 days' and not exists (select 1 from tanya_lajang t where t.orang = x and t.jawaban = false and t.dijawab > tanya_lajang.dijawab) group by kerabat order by 1 desc limit 2) q $$;
-- Mertua, menantu, orang tua tiri, dan anak tiri
create function keluarga_kawin(x uuid, y uuid) returns boolean language sql stable as $$
  select exists (select 1 from pernikahan n join hubungan_anak h on (h.anak = x and h.ortu in (n.a, n.b)) or (h.ortu = x and h.anak in (n.a, n.b)) where y in (n.a, n.b))
      or exists (select 1 from pernikahan n join hubungan_anak h on (h.anak = y and h.ortu in (n.a, n.b)) or (h.ortu = y and h.anak in (n.a, n.b)) where x in (n.a, n.b)) $$;
create table jodoh_profil (
  id uuid primary key default gen_random_uuid(), orang uuid not null unique references orang(id) on delete cascade, nyala boolean not null default true,
  tujuan text not null check (tujuan in ('serius','kenalan')), cerita text not null default '' check (char_length(cerita) <= 600), agama text check (char_length(agama) <= 40), merokok boolean, pindah boolean, semarga boolean not null default false,
  kontak text not null default '' check (char_length(kontak) <= 200), dibuat timestamptz not null default now()
);
create table jodoh_kenal (id uuid primary key default gen_random_uuid(), dari uuid not null references jodoh_profil(id) on delete cascade, ke uuid not null references jodoh_profil(id) on delete cascade, status text not null default 'menunggu' check (status in ('menunggu','ya','tidak')), dibuat timestamptz not null default now(), dijawab timestamptz, check (dari <> ke));
create unique index satu_jodoh_kenal on jodoh_kenal (least(dari, ke), greatest(dari, ke));
alter table laporan drop constraint laporan_jenis_check, add constraint laporan_jenis_check check (jenis in ('orang','cerita','permintaan','jodoh'));
alter table laporan drop constraint laporan_alasan_check, add constraint laporan_alasan_check check (alasan in ('ancaman','uang','palsu','sudah_menikah','lain'));
grant select, insert, update, delete on fitur, tanya_lajang, minta_cerai, jodoh_profil, jodoh_kenal to oft_app;
grant execute on function punya_pasangan(uuid), lajang_sejak(uuid), keluarga_kawin(uuid, uuid) to oft_app;
