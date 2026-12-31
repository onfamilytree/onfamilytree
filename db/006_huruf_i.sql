-- Huruf i tanpa titik dalam bahasa Turki, supaya alamatnya sama dengan yang dihitung aplikasi: Yılmaz menjadi yilmaz.
create or replace function slug_marga(t text) returns text language sql immutable as $$
  select trim(both '-' from regexp_replace(lower(regexp_replace(normalize(translate(coalesce(t, ''), 'ıİ', 'ii'), NFD), '[\u0300-\u036f''’`.]', '', 'g')), '[^a-z0-9]+', '-', 'g')) $$;
reindex table orang;
