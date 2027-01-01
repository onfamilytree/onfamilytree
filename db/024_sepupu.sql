-- C18: sepupu tersambung lewat dua orang yang bersaudara: satu leluhur pengirim (garis_dari) dan satu leluhur penerima (garis_ke). Boleh kosong dulu dan disambungkan nanti.
alter table permintaan_hubung drop constraint permintaan_hubung_hubungan_check;
alter table permintaan_hubung add constraint permintaan_hubung_hubungan_check check (hubungan in ('ayah','ibu','anak','saudara','sepupu')), add column garis_dari uuid references orang(id) on delete set null, add column garis_ke uuid references orang(id) on delete set null;
