-- M30: selama masa uji, orang yang membawa tautan undangan atau ajakan yang sah boleh mendaftar. Barisnya dihapus setelah 30 hari.
create table izin_masuk (email text primary key check (email = lower(email)), dari text references akun(id) on delete cascade, dibuat timestamptz not null default now());
