-- Kode keluarga: unik untuk setiap akun, dipakai untuk menunjuk orang yang tepat walau namanya sama
alter table akun add column kode text not null unique check (kode ~ '^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{8}$');
create table permintaan_nikah (
  id uuid primary key default gen_random_uuid(),
  dari uuid not null references orang(id) on delete cascade, ke uuid not null references orang(id) on delete cascade,
  tanggal date, status text not null default 'menunggu' check (status in ('menunggu','ya','tidak')),
  dibuat timestamptz not null default now(), dijawab timestamptz, check (dari <> ke)
);
create unique index satu_nikah_aktif on permintaan_nikah (least(dari, ke), greatest(dari, ke)) where status = 'menunggu';
alter table pernikahan add column tanggal date;
grant select, insert, update, delete on permintaan_nikah to oft_app;
