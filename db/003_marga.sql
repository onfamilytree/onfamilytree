-- Halaman marga. Terbuka sendiri setelah 5 kerabat dekat dari satu keluarga ikut dari akunnya masing-masing.
create function slug_marga(t text) returns text language sql immutable as $$
  select trim(both '-' from regexp_replace(lower(regexp_replace(normalize(coalesce(t, ''), NFD), '[\u0300-\u036f''’`.]', '', 'g')), '[^a-z0-9]+', '-', 'g')) $$;
create table marga (
  slug text primary key check (slug ~ '^[a-z][a-z0-9-]{0,38}[a-z0-9]$'), nama text not null,
  dibuat timestamptz not null default now(), dibuka timestamptz
);
create table marga_ikut (
  slug text not null references marga(slug) on delete cascade, orang uuid not null references orang(id) on delete cascade,
  waktu timestamptz not null default now(), primary key (slug, orang)
);
create index on marga_ikut (orang);
create index on orang (slug_marga(marga)) where akun_id is not null;
-- Orang tua, anak, saudara kandung atau tiri, paman, bibi, keponakan, dan sepupu
create function kerabat_dekat(x uuid) returns setof uuid language sql stable as $$
  with recursive t(id, a, b) as (select l.id, l.d, 0 from leluhur(x, 2) l union select h.anak, t.a, t.b + 1 from t join hubungan_anak h on h.ortu = t.id where t.b < 2)
  select distinct t.id from t where t.id <> x and t.a <= 2 and abs(t.a - t.b) <= 1 $$;
-- Yang boleh dibaca halaman publik: hanya angka, tanpa nama orang
create table marga_publik (slug text primary key, nama text not null, peminta int not null, terkumpul int not null, dibuka timestamptz, terdaftar text, terverifikasi text);
create table marga_kota (slug text not null references marga_publik(slug) on delete cascade, kota text not null, teks text not null, angka int not null, primary key (slug, kota));
create table marga_sambung (slug text not null references marga_publik(slug) on delete cascade, ke text not null, primary key (slug, ke));
create table alamat_aktif (slug text primary key, waktu timestamptz not null default now());
grant select, insert, update, delete on marga, marga_ikut, marga_publik, marga_kota, marga_sambung, alamat_aktif to oft_app;
grant select on marga_publik, marga_kota, marga_sambung to oft_publik;
grant execute on function slug_marga(text), kerabat_dekat(uuid) to oft_app;
