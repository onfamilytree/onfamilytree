-- Chat terenkripsi (K1 sampai K9). Server hanya menyimpan sandi, kunci publik, dan titipan kunci yang juga tersandi.
create table chat_akun (akun_id text primary key references akun(id) on delete cascade, kode uuid not null unique default gen_random_uuid());
create table chat_perangkat (akun_id text not null references chat_akun(akun_id) on delete cascade, perangkat text not null check (perangkat ~ '^[A-Z0-9]{6,20}$'), kunci jsonb not null, dibuat timestamptz not null default now(), terakhir timestamptz not null default now(), primary key (akun_id, perangkat));
create table chat_kunci (akun_id text not null, perangkat text not null, nomor text not null, isi jsonb not null, cadangan boolean not null default false, terpakai boolean not null default false, primary key (akun_id, perangkat, nomor), foreign key (akun_id, perangkat) references chat_perangkat on delete cascade);
create table chat_titipan (id bigint generated always as identity primary key, akun_id text not null, perangkat text not null, jenis text not null, dari text not null, isi jsonb not null, dibuat timestamptz not null default now(), foreign key (akun_id, perangkat) references chat_perangkat on delete cascade);
create index on chat_titipan (akun_id, perangkat, id);
-- Nomor ruang sama dengan nomor perkenalannya, kenalan.id atau jodoh_kenal.id. `cap` mengikat isi pesan tanpa membukanya (K9).
create table chat_pesan (id bigint generated always as identity primary key, ruang uuid not null, akun_id text not null references akun(id) on delete cascade, perangkat text not null, isi jsonb not null, cap text not null check (char_length(cap) <= 64), dibuat timestamptz not null default now());
create index on chat_pesan (ruang, id);
create table chat_dibaca (akun_id text not null references akun(id) on delete cascade, ruang uuid not null, sampai bigint not null default 0, primary key (akun_id, ruang));
create table chat_cadangan (akun_id text primary key references akun(id) on delete cascade, versi int not null default 1, kunci_publik text not null);
create table chat_cadangan_isi (akun_id text not null references chat_cadangan(akun_id) on delete cascade, ruang uuid not null, sesi text not null, isi jsonb not null, primary key (akun_id, ruang, sesi));
-- Perkenalan putus, karena blokir, hapus akun, atau ditarik, berarti isinya ikut hilang
create function hapus_ruang() returns trigger language plpgsql security definer set search_path = public as $$ begin delete from chat_pesan where ruang = old.id; delete from chat_dibaca where ruang = old.id; delete from chat_cadangan_isi where ruang = old.id; return null; end $$;
create trigger ruang_kenalan after delete on kenalan for each row execute function hapus_ruang();
create trigger ruang_jodoh after delete on jodoh_kenal for each row execute function hapus_ruang();
alter table laporan add column bukti jsonb;
grant select, insert, update, delete on chat_akun, chat_perangkat, chat_kunci, chat_titipan, chat_pesan, chat_dibaca, chat_cadangan, chat_cadangan_isi to oft_app;
