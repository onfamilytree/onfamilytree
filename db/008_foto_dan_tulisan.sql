-- Foto (A10, G7). Gambar disusun ulang sebelum disimpan, jadi lokasi dan data kamera tidak ikut.
create table foto (
  id uuid primary key default gen_random_uuid(), orang uuid references orang(id) on delete cascade, cerita uuid references cerita(id) on delete cascade,
  isi bytea not null, lebar int not null, tinggi int not null, keterangan text not null default '' check (char_length(keterangan) <= 300), sumber text not null default '' check (char_length(sumber) <= 300),
  dibuat timestamptz not null default now(), check (num_nonnulls(orang, cerita) = 1)
);
create unique index satu_foto_profil on foto (orang) where orang is not null;
create index on foto (cerita) where cerita is not null;
create view foto_tayang as select f.id, f.cerita, f.isi, f.lebar, f.tinggi, f.keterangan, f.sumber from foto f join cerita_tayang c on c.id = f.cerita;

-- Isi situs yang diatur admin tanpa mengubah kode (M1, M4, M22)
create table tulisan (slug text primary key check (slug ~ '^[a-z0-9][a-z0-9-]{1,78}[a-z0-9]$'), judul text not null check (char_length(judul) between 3 and 140), kategori text not null check (char_length(kategori) between 2 and 60), ringkas text not null default '' check (char_length(ringkas) <= 300), isi text not null check (char_length(isi) between 40 and 40000), sumber text not null check (char_length(sumber) between 3 and 3000), pemeriksa text not null default '' check (char_length(pemeriksa) <= 120), urut int not null default 100, tayang boolean not null default false, diubah timestamptz not null default now());
create table marga_contoh (slug text primary key, nama text not null check (char_length(nama) between 2 and 60), asal text not null default '' check (char_length(asal) <= 60), besar int not null default 9 check (besar between 5 and 20), tampil boolean not null default true);
create table riwayat_isi (id bigint generated always as identity primary key, tabel text not null check (tabel in ('tulisan','marga_contoh')), kunci text not null, lama jsonb, akun_id text, waktu timestamptz not null default now());
create view tulisan_tayang as select slug, judul, kategori, ringkas, isi, sumber, pemeriksa, urut, diubah from tulisan where tayang;
grant select on foto_tayang, tulisan_tayang, marga_contoh to oft_publik;
grant select, insert, update, delete on foto, tulisan, marga_contoh, riwayat_isi to oft_app;
grant select on foto_tayang, tulisan_tayang to oft_app;
grant usage, select on all sequences in schema public to oft_app;
