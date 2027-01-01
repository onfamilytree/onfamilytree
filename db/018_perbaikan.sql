-- Surat yang gagal dicoba lagi dengan jeda, bukan tiga kali dalam beberapa detik. Kode masuk yang sudah lewat 10 menit tidak dikirim.
alter table surat add column coba_lagi timestamptz not null default now(), add column habis timestamptz;
create index surat_antrean on surat (coba_lagi) where terkirim is null;
-- Tautan undangan disimpan terenkripsi, supaya pengundang bisa membagikannya lagi. Kuncinya ada di .env, bukan di database.
alter table undangan add column rahasia text;
create index on undangan (orang_id);
