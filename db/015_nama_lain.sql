-- Satu orang bisa punya beberapa nama: panggilan, nama Mandarin, nama adat, nama baptis, nama lama. Satu per baris: jenis|nama
alter table orang add column nama_lain text check (char_length(nama_lain) <= 800);
update orang set nama_lain = 'aksara|' || replace(aksara, '|', ' '), aksara = null where aksara is not null;
