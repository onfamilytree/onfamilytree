-- B22: leluhur tidak dibatasi jumlah generasinya. Orang yang sedarah selalu terjangkau, yang lain tetap paling jauh 14 langkah.
create function terjangkau(x uuid) returns setof uuid language sql stable as $$ select jangkauan(x, 14) union select id from sekeluarga(x, 60) $$;
grant execute on function terjangkau(uuid) to oft_app;
