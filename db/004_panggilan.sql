-- Kerabat yang diundang, menolak, atau tidak menjawab tetap ada di pohon dengan nama panggilan, hanya untuk keluarga dekat.
alter table orang add column panggilan text check (char_length(panggilan) between 1 and 40);
update orang set panggilan = left(split_part(trim(nama), ' ', 1), 40) where izin = 'diundang' and nama is not null;
-- Orang tua, kakek nenek, anak, cucu, saudara, paman, bibi, keponakan, sepupu, dan pasangan
create function keluarga_dekat(x uuid) returns setof uuid language sql stable as $$
  with recursive t(id, a, b) as (select l.id, l.d, 0 from leluhur(x, 2) l union select h.anak, t.a, t.b + 1 from t join hubungan_anak h on h.ortu = t.id where t.b < 2)
  select t.id from t where t.id <> x union select case when n.a = x then n.b else n.a end from pernikahan n where x in (n.a, n.b) $$;
grant execute on function keluarga_dekat(uuid) to oft_app;
