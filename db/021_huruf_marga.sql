-- M13: satu ejaan bisa milik beberapa marga, misalnya Wu untuk 吳, 伍, dan 武. Angkanya dipisah per huruf di halaman yang sama.
alter table marga_publik add column huruf jsonb not null default '[]';
grant execute on function slug_marga(text) to oft_publik;
create or replace view cerita_tayang as select c.id, c.slug, c.judul, c.isi, c.sumber, c.tayang, (select case when slug_marga(o.marga) = c.slug then substring(o.marga from '[㐀-鿿]+') end from orang o where o.id = c.penulis) huruf from cerita c join marga m on m.slug = c.slug and m.dibuka is not null where c.tayang is not null and c.ditahan is null;
