-- M29: hanya jumlah per hari. Tidak ada alamat internet, sidik, atau akun pengunjung di tabel ini.
create table kunjungan (
  hari date not null, jenis text not null check (jenis in ('orang','lihat','negara','kota','asal','alat','bahasa','halaman','marga','video')),
  nilai text not null default '' check (char_length(nilai) <= 90), jumlah int not null default 1, primary key (hari, jenis, nilai)
);
