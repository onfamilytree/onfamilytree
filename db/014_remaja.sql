-- Akun remaja, 13 sampai 17 tahun. Mati sampai admin menyalakannya, setelah pemeriksaan hukum.
insert into fitur values ('remaja', false);
-- Sebelum orang tua menyetujui, hanya ini yang tersimpan. Dihapus kalau 30 hari tidak dijawab.
create table minta_remaja (akun text primary key references "user"(id) on delete cascade, nama text not null check (char_length(nama) between 1 and 40), lahir date not null, jk text not null check (jk in ('L','P')), ortu uuid not null references orang(id) on delete cascade, dibuat timestamptz not null default now());
create index on minta_remaja (ortu);
-- Terisi selama akun itu akun remaja. Dikosongkan saat pemiliknya memberi persetujuan sendiri di usia 18.
alter table akun add column wali uuid references orang(id) on delete set null, add column remaja boolean not null default false;
grant select, insert, update, delete on minta_remaja to oft_app;
grant select on fitur to oft_publik;
