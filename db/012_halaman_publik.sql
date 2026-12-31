-- Daftar tunggu Jodoh per kota dan pesan dari halaman Bantuan. Keduanya hanya dibaca petugas.
create table daftar_tunggu (email text primary key check (char_length(email) <= 200), kota text not null check (char_length(kota) between 2 and 80), dibuat timestamptz not null default now());
create table pesan_masuk (id uuid primary key default gen_random_uuid(), perihal text not null check (char_length(perihal) <= 60), email text not null check (char_length(email) <= 200), isi text not null check (char_length(isi) between 10 and 3000), dibuat timestamptz not null default now(), selesai timestamptz);
grant select, insert, update, delete on daftar_tunggu, pesan_masuk to oft_app;
-- Tulisan budaya pertama. Bisa diubah dari ruang petugas.
insert into tulisan (slug, judul, kategori, ringkas, isi, sumber, pemeriksa, urut, tayang) values
('nama-generasi-satu-karakter-untuk-satu-angkatan', 'Nama generasi, satu karakter untuk satu angkatan', 'Tionghoa', 'Banyak keluarga Tionghoa memberi satu karakter yang sama kepada semua anak dalam satu generasi.', 'Banyak keluarga Tionghoa memberi satu karakter yang sama kepada semua anak dalam satu generasi. Urutan karakternya sering diambil dari sebuah puisi di buku silsilah.

Kalau kakekmu bernama 德明 dan seseorang seangkatannya bernama 德光, karakter 德 bisa menjadi petunjuk bahwa mereka satu generasi.', 'The Jiapu Chronicles, National Library Board Singapore
https://biblioasia.nlb.gov.sg/vol-9/issue-4/jan-march-2014/jiapu-chinese-family-lineage/', '', 10, true),
('marga-batak-dan-tarombo', 'Marga Batak dan tarombo', 'Batak', 'Orang Batak mewarisi marga dari ayah dan mencatat garis keturunannya dalam tarombo.', 'Orang Batak mewarisi marga dari ayah dan mencatat garis keturunannya dalam tarombo. Menurut adat, orang yang semarga tidak menikah.

Orang Batak Toba mengatur hubungan keluarga dengan Dalihan Na Tolu. Isinya hula-hula dari pihak istri, dongan tubu yang semarga, dan boru dari pihak yang menikahi anak perempuan.', 'Dalihan Na Tolu, Jurnal Lektur Keagamaan
https://jlka.kemenag.go.id/index.php/lektur/article/download/553/374/1641
Rismawati, Perkawinan dan Pertukaran Batak Toba, 2011
https://media.neliti.com/media/publications/28525-ID-perkawinan-dan-pertukaran-batak-toba-sebuah-tinjauan-strukturalisme-antropologi.pdf', '', 20, true),
('suku-minang-turun-dari-ibu', 'Suku Minang turun dari ibu', 'Minang', 'Anak Minang mengikuti suku ibunya, bukan ayahnya.', 'Anak Minang mengikuti suku ibunya, bukan ayahnya. Contoh suku Minang adalah Koto, Piliang, dan Chaniago.

Aplikasi silsilah yang hanya mengikuti garis ayah akan salah mencatat keluarga Minang. Karena itu, kami membuat aturan tiap budaya terpisah.', 'Misnal Munir, Jurnal Filsafat UGM, 2015
https://journal.ugm.ac.id/wisdom/article/download/12612/9073
Minangkabau clans, Wikipedia
https://en.wikipedia.org/wiki/Minangkabau_clans', '', 30, true),
('ceng-beng-hari-berkunjung-ke-makam-leluhur', 'Ceng Beng, hari berkunjung ke makam leluhur', 'Tionghoa', 'Ceng Beng jatuh pada tanggal 4, 5, atau 6 April.', 'Ceng Beng jatuh pada tanggal 4, 5, atau 6 April. Keluarga berkumpul, membersihkan makam, dan berdoa untuk leluhur.

Gunakan hari itu untuk mencatat. Foto batu nisannya, karena di sana sering tertulis nama Mandarin, kampung asal, serta tahun lahir dan wafatnya.', 'Qingming Festival, FamilySearch
https://www.familysearch.org/en/blog/qingming-festival-tomb-sweeping-day
Clues from Chinese Gravestones, FamilySearch
https://edge.fscdn.org/en/chinese/research/gravestones', '', 40, true),
('sama-sama-kim-tetapi-beda-asal', 'Sama-sama Kim, tetapi beda asal', 'Korea', 'Marga Kim di Korea terbagi menurut tempat asal leluhurnya, yang disebut bon-gwan.', 'Marga Kim di Korea terbagi menurut tempat asal leluhurnya, yang disebut bon-gwan. Kim dari Gimhae dan Kim dari Gyeongju adalah dua klan yang berbeda.

Kalau kerabatmu bermarga Kim, tanyakan juga bon-gwannya. Marga saja belum cukup untuk tahu apakah kalian satu keluarga.', 'Are All Kims the Same?, Asia Society
https://asiasociety.org/node/29266', '', 50, true),
('dua-nama-keluarga-di-spanyol', 'Dua nama keluarga di Spanyol', 'Spanyol', 'Orang Spanyol biasanya memakai dua nama keluarga, satu dari ayah dan satu dari ibu.', 'Orang Spanyol biasanya memakai dua nama keluarga, satu dari ayah dan satu dari ibu. Anak dari García López dan Martín Ruiz bisa bernama García Martín.

Karena itu, garis ibu lebih mudah ditelusuri. Catat kedua nama keluarganya, jangan hanya yang pertama.', 'Spanish naming, Cultural Atlas
https://theculturalatlas.org/spanish-culture/spanish-culture-naming', '', 60, true),
('islandia-tidak-memakai-marga', 'Islandia tidak memakai marga', 'Islandia', 'Sebagian besar orang Islandia memakai nama ayah atau ibunya.', 'Sebagian besar orang Islandia memakai nama ayah atau ibunya. Anak laki-laki Jón bernama belakang Jónsson, dan anak perempuannya Jónsdóttir.

Kakak dan adik bisa punya nama belakang berbeda. Untuk keluarga seperti ini, pohon lebih berguna daripada daftar marga.', 'Icelandic naming convention, Island.is
https://island.is/en/name-giving/icelandic-naming-convention-surnames', '', 70, true),
('cara-mulai-mencatat-silsilah-keluargamu', 'Cara mulai mencatat silsilah keluargamu', 'Semua suku', 'Mulai dari kerabat tertua yang masih bisa bercerita.', 'Mulai dari kerabat tertua yang masih bisa bercerita. Tanyakan nama lengkap, nama Mandarin atau nama adat, tahun lahir, kampung asal, dan nama saudara-saudaranya.

Rekam suaranya kalau beliau mengizinkan. Catat juga siapa yang bercerita, supaya kerabat lain bisa memeriksa kalau ada versi yang berbeda.', 'How to Do Oral History, Smithsonian Institution Archives
https://siarchives.si.edu/history/how-do-oral-history', '', 80, true)
on conflict (slug) do nothing;
