-- G17: satu keluarga tampil di bawah marganya setelah salah satu anggotanya setuju. Nama leluhurnya dihitung saat dibuka, tidak disalin ke sini.
create table keluarga_marga (id uuid primary key default gen_random_uuid(), orang uuid not null unique references orang(id) on delete cascade, slug text not null, kampung text check (length(kampung) <= 120), kota text check (length(kota) <= 80), generasi text check (length(generasi) <= 200), dibuat timestamptz not null default now());
create index on keluarga_marga (slug);
grant select, insert, update, delete on keluarga_marga to oft_app;
