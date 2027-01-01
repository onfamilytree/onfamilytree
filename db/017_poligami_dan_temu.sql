-- D8: pernikahan berikutnya tercatat setelah calon pasangan dan semua istri yang tercatat setuju
alter table permintaan_nikah add column setuju_ke timestamptz;
create table setuju_nikah (id uuid primary key default gen_random_uuid(), permintaan uuid not null references permintaan_nikah(id) on delete cascade, istri uuid not null references orang(id) on delete cascade, jawaban boolean, dibuat timestamptz not null default now(), dijawab timestamptz, unique (permintaan, istri));
-- E12 dan E13: nama agama tidak ditanyakan. Jawaban istri tidak pernah diperlihatkan ke suaminya
create table jodoh_poligami (orang uuid primary key references orang(id) on delete cascade, dibuat timestamptz not null default now());
create table izin_istri (pernikahan uuid primary key references pernikahan(id) on delete cascade, jawaban boolean not null, dijawab timestamptz not null default now());
-- E15: awalnya mati
alter table jodoh_profil add column mau_menikah boolean not null default false;
-- Waktu izin istri yang paling lama, atau kosong bila ada satu saja yang belum, menolak, atau sudah lewat 180 hari
create function istri_setuju(x uuid) returns timestamptz language sql stable as $$
  select case when count(*) > 0 and count(*) = count(i.dijawab) then min(i.dijawab) end
  from pernikahan n join orang s on s.id = case when n.a = x then n.b else n.a end
  left join izin_istri i on i.pernikahan = n.id and i.jawaban and i.dijawab > now() - interval '180 days' and s.akun_id is not null and s.terverifikasi_pada is not null
  where x in (n.a, n.b) and n.status <> 'berakhir' and not s.wafat
    and exists (select 1 from orang o join jodoh_poligami p on p.orang = o.id where o.id = x and o.jk = 'L') $$;
create function boleh_jodoh(x uuid) returns boolean language sql stable as $$ select lajang_sejak(x) is not null or istri_setuju(x) is not null $$;
-- E25: tempat dan tanggal bertemu untuk satu kerabat, tanpa menyebut siapa yang ditemui
create table temu (id uuid primary key default gen_random_uuid(), orang uuid not null references orang(id) on delete cascade, kerabat uuid not null references orang(id) on delete cascade, tempat text not null check (char_length(tempat) between 1 and 200), tanggal date not null, jam text check (jam ~ '^[0-2][0-9]:[0-5][0-9]$'), dibuat timestamptz not null default now(), check (orang <> kerabat));
create index on temu (kerabat); create index on temu (orang);
grant select, insert, update, delete on setuju_nikah, jodoh_poligami, izin_istri, temu to oft_app;
grant execute on function istri_setuju(uuid), boleh_jodoh(uuid) to oft_app;
