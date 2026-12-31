-- Menyambungkan dua akun (C4) dan menggabungkan catatan ganda (B9, B10).
-- Garis milik catatan ganda disimpan di gabungan_isi sebelum dipindah, jadi penggabungan bisa dibatalkan tanpa ada data yang hilang.
create table permintaan_hubung (id uuid primary key default gen_random_uuid(), dari uuid not null references orang(id) on delete cascade, ke uuid not null references orang(id) on delete cascade, hubungan text not null check (hubungan in ('ayah','ibu','anak','saudara')), status text not null default 'menunggu' check (status in ('menunggu','ya','tidak')), dibuat timestamptz not null default now(), dijawab timestamptz, check (dari <> ke));
create unique index satu_hubung on permintaan_hubung (least(dari, ke), greatest(dari, ke)) where status = 'menunggu';
create table gabungan (id uuid primary key default gen_random_uuid(), utama uuid not null references orang(id) on delete cascade, salinan uuid not null references orang(id) on delete cascade, dibuat timestamptz not null default now(), jadi timestamptz, batal timestamptz, check (utama <> salinan));
create unique index satu_gabungan on gabungan (least(utama, salinan), greatest(utama, salinan)) where batal is null;
create table gabungan_setuju (gabungan uuid not null references gabungan(id) on delete cascade, orang uuid not null references orang(id) on delete cascade, primary key (gabungan, orang));
create table gabungan_isi (id bigint generated always as identity primary key, gabungan uuid not null references gabungan(id) on delete cascade, utama uuid not null, salinan uuid not null, anak jsonb not null, nikah jsonb not null);
alter table orang add column digabung_ke uuid references orang(id) on delete set null;
create index on orang (digabung_ke) where digabung_ke is not null;
alter table hubungan_anak add column gabungan uuid references gabungan(id) on delete set null;
alter table pernikahan add column gabungan uuid references gabungan(id) on delete set null;
grant select, insert, update, delete on permintaan_hubung, gabungan, gabungan_setuju, gabungan_isi to oft_app;
grant usage, select on all sequences in schema public to oft_app;
