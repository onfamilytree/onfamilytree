-- B22: leluhur tidak dibatasi jumlah generasinya. Orang yang sedarah beserta pasangannya selalu terjangkau, yang lain tetap paling jauh 14 langkah.
create function terjangkau(x uuid) returns setof uuid language sql stable as $$
  with s as materialized (select id from sekeluarga(x, 60))
  select jangkauan(x, 14) union select id from s union select n.b from pernikahan n join s on s.id = n.a union select n.a from pernikahan n join s on s.id = n.b $$;
grant execute on function terjangkau(uuid) to oft_app;
