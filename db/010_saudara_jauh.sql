-- Saudara jauh dan peta (F1 sampai F7), serta blokir (E10). Awalnya semua orang tidak bisa ditemukan.
create table bisa_ditemukan (orang uuid primary key references orang(id) on delete cascade, kontak text not null default '' check (char_length(kontak) <= 200), sejak timestamptz not null default now());
create table kenalan (id uuid primary key default gen_random_uuid(), dari uuid not null references orang(id) on delete cascade, ke uuid not null references orang(id) on delete cascade, status text not null default 'menunggu' check (status in ('menunggu','ya','tidak')), dibuat timestamptz not null default now(), dijawab timestamptz, check (dari <> ke));
create unique index satu_kenalan on kenalan (least(dari, ke), greatest(dari, ke)) where status <> 'tidak';
create table blokir (oleh uuid not null references orang(id) on delete cascade, terhadap uuid not null references orang(id) on delete cascade, waktu timestamptz not null default now(), primary key (oleh, terhadap), check (oleh <> terhadap));
create function terblokir(x uuid, y uuid) returns boolean language sql stable as $$ select exists (select 1 from blokir where (oleh, terhadap) in ((x, y), (y, x))) $$;
create function kunci_kota(t text) returns text language sql immutable as $$ select trim(regexp_replace(regexp_replace(lower(regexp_replace(normalize(coalesce(t, ''), NFD), '[\u0300-\u036f]', '', 'g')), '^(kota|kabupaten|kab\.?)\s+', ''), '\s+', ' ', 'g')) $$;
grant select, insert, update, delete on bisa_ditemukan, kenalan, blokir to oft_app;
grant execute on function terblokir(uuid, uuid), kunci_kota(text) to oft_app;
