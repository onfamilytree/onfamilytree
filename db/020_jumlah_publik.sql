-- M5: jumlah seluruh kerabat untuk halaman depan. Hanya dua angka, tanpa nama.
create table jumlah_publik (kunci text primary key, angka int not null);
grant select, insert, delete on jumlah_publik to oft_app;
grant select on jumlah_publik to oft_publik;
