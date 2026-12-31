-- Pernikahan yang berakhir tanpa jawaban pasangan selama 30 hari: dua kerabat menjawab. Tidak ada akta yang diminta atau disimpan.
create table saksi_cerai (id uuid primary key default gen_random_uuid(), pernikahan uuid not null references minta_cerai(pernikahan) on delete cascade, kerabat uuid not null references orang(id) on delete cascade, jawaban boolean, dibuat timestamptz not null default now(), unique (pernikahan, kerabat));
-- Notifikasi di HP. Kunci dibuat sekali saat memasang, lihat scripts/pasang-db.ts
create table kunci_dorong (satu boolean primary key default true check (satu), publik text not null, pribadi text not null);
create table langganan_dorong (id uuid primary key default gen_random_uuid(), akun_id text not null references akun(id) on delete cascade, alamat text not null unique check (char_length(alamat) <= 1000), p256dh text not null, auth text not null, dibuat timestamptz not null default now());
create index on langganan_dorong (akun_id);
alter table notifikasi add column didorong timestamptz;
update notifikasi set didorong = now();
create index notifikasi_belum_didorong on notifikasi (id) where didorong is null;
grant select, insert, update, delete on saksi_cerai, langganan_dorong to oft_app;
grant select on kunci_dorong to oft_app;
