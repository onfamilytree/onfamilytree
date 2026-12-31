-- Cerita leluhur di halaman marga. Tayang setelah dibaca dan disetujui satu orang lain yang ikut di marga itu.
create table cerita (
  id uuid primary key default gen_random_uuid(),
  slug text not null references marga(slug) on delete cascade, penulis uuid not null references orang(id) on delete cascade,
  judul text not null check (char_length(judul) between 3 and 120), isi text not null check (char_length(isi) between 40 and 8000), sumber text not null check (char_length(sumber) between 3 and 300),
  dibuat timestamptz not null default now(), penyetuju uuid references orang(id) on delete set null, tayang timestamptz, ditahan timestamptz, check (penyetuju is null or penyetuju <> penulis)
);
create index on cerita (slug);
create view cerita_tayang as select c.id, c.slug, c.judul, c.isi, c.sumber, c.tayang from cerita c join marga m on m.slug = c.slug and m.dibuka is not null where c.tayang is not null and c.ditahan is null;
grant select, insert, update, delete on cerita to oft_app;
grant select on cerita_tayang to oft_app, oft_publik;
