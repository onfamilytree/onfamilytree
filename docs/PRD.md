# PRD OnFamilyTree

31 Desember 2026. Nama orang di dokumen ini hanya contoh.

OnFamilyTree membantu anak muda menemukan jodoh dan saudara jauh, dengan silsilah yang diakui keluarganya sendiri sebagai tiket masuk. Versi 0.1, draf untuk disetujui sebelum pembangunan dimulai.

## Yang masih perlu diputuskan

Nama utama aplikasi masih bisa berubah. Yang bertanda “Diputuskan” sudah selesai. PRD ini memakai usulan di kolom kedua sampai ada keputusan.

| Hal | Usulan yang dipakai | Kalau salah |
| --- | --- | --- |
| Klaim di promosi | Diputuskan: “Capek kenalan, ternyata dia sudah menikah? Di sini, status lajangnya dikonfirmasi keluarganya sendiri.” Kata “pasti lajang” tidak dipakai. Keluarga bisa ikut menutupi, dan nikah siri atau nikah di luar negeri bisa tidak tercatat | Satu kasus bohong merusak kepercayaan dan bisa jadi tuntutan |
| Poligami di fitur jodoh | Diputuskan: dibuka dengan syarat. Pria menyatakan agamanya mengizinkan, istrinya mengonfirmasi, dan profilnya selalu bertanda “Sudah menikah” (E12 sampai E15) | Istri bisa ditekan untuk setuju, dan pencari yang lajang bisa merasa tertipu bila tandanya tidak jelas |
| Jodoh semarga | Diputuskan: pengguna memilih sendiri. Awalnya yang semarga disembunyikan | Sebagian keluarga Tionghoa dan Batak menganggap nikah semarga tabu |
| Batas “masih saudara” | Diputuskan: patokannya kebiasaan 3 generasi. Saudara dekat disembunyikan. Yang lebih jauh boleh tampil, dengan hubungan dan alasannya dijelaskan (bab 8) | Terlalu sempit terasa tidak aman, terlalu lebar mengosongkan pilihan |
| Orang hidup yang belum setuju | Diputuskan: ia tetap ada di pohon, juga bila menolak atau tidak menjawab. Yang tampil hanya nama panggilan dan tanda “belum terverifikasi”, dan hanya untuk keluarga dekat (B26) | Melanggar aturan data pribadi |
| Usia pengguna | Diputuskan: akun penuh untuk 18 tahun ke atas. Remaja 13 sampai 17 tahun boleh punya akun khusus silsilah dengan izin orang tua, tanpa jodoh, chat, dan peta. Di bawah 13 tahun hanya dicatat orang tuanya | Data anak wajib izin orang tua yang diverifikasi |
| Preferensi pasangan | Diputuskan: versi pertama mencocokkan laki-laki dan perempuan. Saringannya umur, kota, dan tujuan. Agama boleh diisi atau dikosongkan (E16, E17) | Aturan pencocokan dan ambang buka kota berubah |

## 1. Masalah

- **Anak muda lajang:** di aplikasi kencan, siapa saja bisa mengaku belum menikah. Tidak ada cara mengecek apakah kenalan baru masih saudara.
- **Generasi muda:** banyak yang tidak lagi tahu nama Mandarin kakek atau asal keluarganya. Silsilah saja tidak cukup menarik untuk membuat mereka mengisi.
- **Orang yang bepergian:** punya saudara jauh di kota lain, misalnya Shenzhen, tetapi tidak tahu orangnya.
- **Keluarga dan perkumpulan marga:** catatan silsilah tersebar di buku, kertas, dan ingatan orang tua.

## 2. Tujuan

**Tujuan akhir:** satu pohon keluarga dunia yang menghubungkan 8 miliar orang. Semua data berada di satu pohon. Halaman marga dan halaman cabang hanya cara menampilkannya.

Angka di bawah adalah target awal, belum berdasarkan data pengguna.

1. Minimal 60% pendaftar mengisi syarat pohon (3 dari 6 leluhur) dalam 7 hari.
2. Setengah dari anggota terverifikasi selesai diverifikasi dalam 7 hari atau kurang.
3. Fitur jodoh kota pertama terbuka dalam 90 hari sejak promosi pertama di Threads.
4. Laporan “ternyata sudah menikah” yang terbukti di bawah 0,5% dari profil jodoh aktif.
5. Minimal 20% anggota terverifikasi terhubung dengan satu saudara yang sebelumnya tidak dikenal dalam 90 hari.

Bentuk: web yang nyaman di HP dan bisa dipasang di layar utama. Bahasa: Indonesia, Inggris, Mandarin, Jerman, Jepang, dan Arab. Uji pertama: satu keluarga, lalu anak muda di kota pertama.

## 3. Pengguna dan hak akses

Hak akses diperiksa di server. Menyembunyikan tombol saja tidak cukup.

| Tindakan | Tamu | Anggota | Terverifikasi | Relawan marga | Moderator |
| --- | --- | --- | --- | --- | --- |
| Lihat halaman marga dan jumlah anggota | Ya | Ya | Ya | Ya | Ya |
| Isi pohon keluarga sendiri | Tidak | Ya | Ya | Ya | Tidak |
| Lihat nama orang hidup | Tidak | Hanya kerabat yang sudah setuju | Hanya kerabat yang sudah setuju | Hanya berkas yang ditugaskan | Hanya berkas yang dilaporkan |
| Mengakui anggota lain | Tidak | Tidak | Kerabat yang memenuhi syarat | Marga tugasnya, bukan keluarga intinya | Tidak |
| Pakai jodoh, chat, dan cari saudara | Tidak | Tidak | Ya, bila syaratnya terpenuhi | Ya, sebagai anggota | Tidak |
| Baca isi chat | Tidak | Chat sendiri | Chat sendiri | Chat sendiri | Hanya pesan yang dilaporkan |
| Bekukan akun | Tidak | Tidak | Tidak | Tidak | Ya |

Anggota yang belum terverifikasi bisa mencari kerabat untuk dimintai verifikasi. Hasilnya hanya nama, marga, dan generasi orang yang mengizinkan dirinya dicari. Admin mengangkat relawan dan moderator serta mengatur sistem. Chat terenkripsi, jadi admin tidak bisa membacanya. Dokumen hanya bisa dibuka dengan alasan yang tercatat.

## 4. Cakupan

**Masuk versi pertama:** silsilah lintas marga, verifikasi keluarga, status nikah, jodoh, saudara jauh, peta dunia, halaman per marga, chat teks, pelaporan, dan kendali privasi.

**Tidak masuk versi pertama:**

- Aplikasi App Store dan Play Store: web lebih cepat diuji dan diubah.
- Rekaman suara kakek nenek dan kalender keluarga: berharga, tetapi bukan alasan orang mendaftar pertama kali.
- Pemeriksaan izin poligami dari pengadilan: aplikasi hanya mengingatkan bahwa izin itu diperlukan sebelum menikah.
- Tes DNA, panggilan video, dan pembayaran: menambah risiko dan biaya sebelum manfaat utama terbukti.
- Lokasi langsung: kota saja sudah cukup dan jauh lebih aman.

## 5. Halaman

Menu bawah di HP berisi lima tombol: Beranda, Pohon, Jodoh, Saudara, Profil.

| Halaman | Isi | Tindakan utama |
| --- | --- | --- |
| Halaman depan | Galaksi marga dengan pencarian di tengah, lalu lima cerita yang mengembang saat digulir: jodoh, saudara jauh, pohon keluarga, halaman marga, dan tulisan budaya | Daftar |
| Beranda | Langkah berikutnya, permintaan yang menunggu, kemajuan verifikasi | Lanjutkan langkah |
| Pohon | Keluarga besar yang bisa dibuka per generasi, keluarga dekat satu orang, pencarian nama, dan jalur ke saudara jauh | Tambah keluarga |
| Verifikasi | Siapa sudah mengakui, sisa yang dibutuhkan, dan pencarian kerabat di marga ayah atau ibu | Minta bantuan verifikasi |
| Jodoh | Syarat untuk mulai, calon, permintaan, chat, dan pengaturan, atau daftar tunggu kota | Kirim permintaan kenal |
| Saudara | Peta dunia, daftar saudara yang mau ditemukan | Connect |
| Chat | Percakapan yang sudah saling setuju | Kirim, blokir, laporkan |
| Halaman marga | Panel cerita keluarga bergambar, jumlah terdaftar dan terverifikasi, sebaran kota | Gabung |
| Profil dan privasi | Nama, status, izin, unduh dan hapus data | Atur siapa bisa melihat |
| Ruang relawan | Antrean verifikasi marga | Setujui atau tolak dengan alasan |
| Ruang moderator | Antrean laporan dan sengketa | Putuskan dengan alasan |

## 6. Fungsi

Hanya fungsi Wajib yang menjadi syarat selesai versi pertama.

### A. Akun

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| A1 | Daftar dan masuk lewat email atau Google | Kode email berlaku 10 menit. Kode salah 5 kali mengunci percobaan 15 menit | Wajib |
| A2 | Batas usia | Akun penuh menolak usia di bawah 18 tahun. Usia 13 sampai 17 diarahkan ke akun remaja, dan di bawah 13 ditolak. Tahun lahir ikut dikonfirmasi keluarga saat verifikasi | Wajib |
| A3 | Hak akses per peran | Membuka alamat atau data milik peran lain menghasilkan “Tidak punya akses” | Wajib |
| A4 | Pilih bahasa | Semua menu berubah ke Indonesia, Inggris, Mandarin, Jerman, Jepang, atau Arab tanpa teks yang tertinggal | Wajib |
| A5 | Verifikasi nomor HP sebelum jodoh | Satu nomor hanya bisa dipakai satu akun | Diinginkan |
| A10 | Foto profil | Foto boleh dilewati saat mendaftar. Bila masih kosong, pengingat tampil sebelum permintaan verifikasi pertama. File yang bukan gambar atau lebih dari 5 MB ditolak dengan alasan | Wajib |
| A11 | Pulihkan akun saat email hilang | Email diganti setelah 2 kerabat terverifikasi atau 1 moderator mengonfirmasi. Email lama diberi tahu, dan perubahan berlaku setelah 72 jam | Wajib |

**Akun remaja**

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| A6 | Izin orang tua | Akun remaja baru aktif setelah orang tua yang terverifikasi di pohon yang sama menyetujui dari akunnya. Orang tua bisa menutup akun itu kapan saja | Wajib |
| A7 | Isi akun remaja | Bisa melihat pohon dan cerita keluarganya serta menulis cerita kakek nenek, yang tampil setelah disetujui orang tua. Jodoh, chat, connect, peta, dan sponsor tidak tersedia, termasuk bila alamatnya dibuka langsung | Wajib |
| A8 | Remaja tidak bisa ditemukan | Akun remaja tidak muncul di pencarian, peta, atau jumlah kota, dan tidak bisa mengakui orang lain | Wajib |
| A9 | Pindah ke akun penuh | Saat berusia 18 tahun, pemilik akun memberi persetujuan baru atas namanya sendiri. Jodoh dan peta tetap mati sampai ia menyalakannya | Wajib |

### B. Silsilah

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| B1 | Tambah orang tua, pasangan, dan anak | Orang baru langsung tersambung di pohon dengan hubungan yang benar | Wajib |
| B2 | Nama dalam beberapa bentuk | Nama Mandarin, Indonesia, dan asing tersimpan. Mencari salah satunya menemukan orang yang sama | Wajib |
| B3 | Undang kerabat hidup | Kerabat menerima tautan dan bisa setuju atau menolak tanpa membuat akun | Wajib |
| B4 | Kerabat belum menjawab | Sejak undangan dikirim, nama lengkapnya tidak tampil ke siapa pun, termasuk pengundang. Keluarga dekat melihat nama panggilannya, dan kerabat lain melihat “Belum ditampilkan”. Tampilannya sama saat menunggu, menolak, atau lewat waktu. Undangan diingatkan pada hari ke-30, 180, dan 330. Hari ke-366, atau saat ia menolak, nama lengkap, tahun lahir, marga, dan kotanya terhapus | Wajib |
| B5 | Catat kerabat yang sudah wafat | Nama tampil di pohon, dan kerabat terverifikasi lain bisa mengajukan koreksi | Wajib |
| B6 | Catat anak di bawah umur | Hanya orang tuanya yang melihat nama. Orang lain tidak melihat anak itu sama sekali | Wajib |
| B7 | Anak kandung, tiri, dan angkat | Ketiganya tampil sama. Jenis hubungan hanya terlihat oleh orang itu dan orang tuanya | Wajib |
| B8 | Satu orang tua saja | Pohon tersimpan tanpa peringatan dan tanpa tanda khusus | Wajib |
| B9 | Deteksi orang ganda | Dua orang dengan minimal 2 kecocokan dari tahun lahir, nama pasangan, dan nama anak memunculkan saran “Mungkin orang yang sama”, walau namanya beda bahasa. Sistem tidak pernah menggabungkan sendiri | Wajib |
| B10 | Gabung dua pohon | Hanya terjadi setelah dua anggota terverifikasi dari tiap cabang setuju. Semua nama tetap tersimpan. Bisa dipisahkan lagi kapan saja tanpa data yang hilang | Wajib |
| B11 | Tampilan pohon | Pohon 500 orang terbuka dalam 3 detik di HP menengah dengan jaringan 4G | Wajib |
| B12 | Nomor generasi | Mengubah nomor leluhur pertama menggeser semua keturunannya dengan benar | Wajib |
| B13 | Tolak data mustahil | Anak lahir sebelum orang tua, atau orang menjadi leluhur dirinya sendiri, tidak bisa disimpan | Wajib |
| B14 | Riwayat perubahan | Setiap perubahan mencatat siapa, kapan, isi lama dan baru, dan bisa dikembalikan | Wajib |
| B15 | Impor file silsilah GEDCOM | File contoh 200 orang masuk tanpa hubungan yang hilang | Nanti |
| B18 | Lihat keluarga siapa pun di pohon | Satu orang berada di tengah dengan orang tua, kakek nenek, saudara, pasangan, dan anaknya. Memilih “Lihat keluarga Hendra” memindahkan Hendra ke tengah dan menampilkan semua anak serta saudaranya, sesuai izin B4 | Wajib |
| B19 | Tambah saudara | Saudara kandung, seayah, dan seibu bisa ditambahkan. Saudara seayah hanya tersambung ke ayah | Wajib |
| B20 | Dua orang mengubah bersamaan | Simpanan yang memakai versi lama ditolak. Layar menampilkan kedua isian, dan tidak ada isian yang hilang | Wajib |
| B21 | Siapa boleh mengubah | Orang hidup yang punya akun hanya diubah oleh dirinya. Orang wafat diubah oleh anak, pasangan, saudara, atau cucunya yang terverifikasi. Kerabat lain hanya bisa mengusulkan | Wajib |
| B22 | Pohon keluarga besar | “Naik satu generasi” membuka leluhur berikutnya beserta semua keturunannya, tanpa batas jumlah generasi. Tidak ada nama yang bertumpuk. Pohon bisa digeser, diperbesar, dan ditutup lagi per generasi | Wajib |
| B23 | Jalur ke saudara jauh | Memilih seseorang menyalakan garis dari pengguna ke leluhur bersama lalu ke orang itu, dengan sebutan dan jumlah langkahnya. Contoh: “Kakek kalian bersaudara. Jaraknya 6 langkah”. Orang yang belum setuju tampil dengan nama panggilan untuk keluarga dekatnya, dan “Belum ditampilkan” untuk yang lain | Wajib |
| B24 | Cari nama di pohon | Memilih hasil membuka generasi yang diperlukan dan memusatkan pohon ke orang itu. Nama orang yang belum setuju tidak muncul di hasil | Wajib |
| B25 | Kode keluarga | Setiap akun punya satu kode 8 huruf dan angka yang tidak pernah sama, misalnya 4H7K-9Q2M. Kode dipakai untuk menunjuk pasangan atau kerabat yang tepat. Sebelum memilih, pengguna melihat nama, tahun lahir, kota, dan orang tuanya. Percobaan ke-21 dalam satu jam ditolak | Wajib |
| B26 | Kerabat yang menolak atau menghapus akun tetap ada di pohon | Yang tampil hanya nama panggilan, hubungan, dan “belum terverifikasi”. Yang melihatnya hanya orang tua, kakek nenek, anak, cucu, saudara, paman, bibi, keponakan, sepupu, dan pasangan. Ia bisa memilih nama panggilannya saat menolak atau menghapus akun. Namanya tidak muncul di pencarian, peta, jodoh, halaman marga, dan unduhan, dan tidak ada yang bisa menghubunginya atau mendapat kabar tentangnya lewat aplikasi. Anak di bawah 18 tahun tidak bisa diundang | Wajib |

**Isi data dan profil kenangan**

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| B16 | Data yang diisi | Wajib: nama, jenis kelamin, orang tua, dan hidup atau wafat. Tahun lahir disarankan. Pilihan: tanggal lahir, kota, pasangan, foto, cerita, serta tahun wafat dan makam. NIK, alamat lengkap, dan nomor HP publik tidak punya kolom | Wajib |
| B17 | Profil kenangan | Setelah 3 kerabat terverifikasi mengonfirmasi wafat, akun keluar dari jodoh dan peta, chat ditutup, dan cerita tetap ada. Pemilik akun yang masih hidup bisa membatalkan dengan masuk. Pengurus profil bisa ditunjuk lebih dulu | Wajib |

### C. Verifikasi

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| C1 | Syarat pengakuan | Status berubah menjadi terverifikasi tepat saat aturan bab 8 terpenuhi | Wajib |
| C2 | Siapa yang boleh mengakui | Hanya kerabat terverifikasi yang segenerasi atau satu generasi di atas. Yang lain ditolak dengan alasan | Wajib |
| C3 | Relawan sebagai pengganti | Relawan hanya mengisi kekurangan sesuai bab 8, dan ditolak bila orang itu keluarga intinya | Wajib |
| C4 | Cari kerabat yang sudah terdaftar | Pencarian mencakup marga ayah dan marga ibu, kerabat terdekat di urutan atas. Contoh: Zhang dengan ibu Lim menemukan ibunya di marga Lim | Wajib |
| C5 | Kirim permintaan verifikasi | Penerima mendapat permintaan berisi nama pengirim dan hubungan yang diakui. Layar pengirim menampilkan “1 dari 5” setelah ibunya mengakui | Wajib |
| C6 | Email permintaan verifikasi | Email terkirim dalam 5 menit berjudul “\[Nama\] butuh bantuan verifikasimu”, hanya memuat nama, foto, dan hubungan yang diakui pengirim, dengan tombol “Lihat siapa dia” dan “Bukan kerabatku”. Data lain tidak dikirim lewat email karena alamatnya bisa salah. Jawaban baru sah setelah masuk akun | Wajib |
| C7 | Email pengingat | Permintaan yang menunggu digabung dalam satu email per minggu, paling banyak 2 pengingat, dan bisa dimatikan | Wajib |
| C8 | Saran siapa yang bisa dimintai | Daftar kerabat yang memenuhi syarat dan belum diminta tampil sampai kebutuhan terpenuhi | Wajib |
| C9 | Batas permintaan | Permintaan ke-11 dalam satu hari ditolak. Orang yang menjawab “tidak kenal” tidak bisa diminta lagi selama 90 hari | Wajib |
| C10 | Kerabat belum punya akun | Pengirim bisa membagikan tautan undangan lewat WhatsApp atau email | Wajib |
| C11 | Tolak dan cabut pengakuan | Alasan wajib diisi. Bila jumlah turun di bawah syarat, status kembali menunggu dan jodoh berhenti | Wajib |
| C12 | Relawan umum untuk marga baru | Orang pertama di marga tanpa relawan bisa diverifikasi oleh 2 relawan umum yang bukan keluarga intinya. Permintaan yang belum dijawab 7 hari ditandai di antrean | Wajib |
| C13 | Halaman untuk mengenali pengirim | Setelah masuk, penerima melihat foto, tahun lahir, kota, jalur hubungan dari pengirim sampai dirinya, dan siapa yang sudah mengakui. Pilihannya: benar, kenal tetapi hubungannya salah, tidak kenal, dan laporkan. Kerabat hidup yang belum setuju tampil mengikuti B26. “Hubungannya salah” tidak dihitung sebagai pengakuan | Wajib |
| C14 | Batas pengakuan | Akun baru boleh mengakui orang lain 7 hari setelah terverifikasi. Pengakuan ke-11 dalam 30 hari ditahan sampai moderator memeriksa. Moderator bisa menaikkan batas untuk satu orang | Wajib |
| C15 | Tautan email tidak mengubah data | Membuka semua tautan di email 10 kali tanpa menekan tombol di situs tidak menghasilkan pengakuan atau penolakan | Wajib |
| C16 | Setiap permintaan menunjukkan orangnya | Semua permintaan di beranda menampilkan foto, nama, dan hubungan. Mengkliknya membuka tahun lahir, kota, siapa yang sudah mengakui, jalur keluarga, dan tautan ke pohon. Selalu ada pilihan “Tidak kenal” untuk permintaan dari kerabat | Wajib |

### D. Status nikah

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| D1 | Catat menikah | Pasangan dipilih lewat kode keluarga (B25), bukan nama. Status resmi setelah ia mengonfirmasi dari akunnya sendiri. Pasangan tanpa akun menerima tautan undangan | Wajib |
| D2 | Konfirmasi lajang | Butuh 2 kerabat terverifikasi. Pertanyaannya netral, tanpa menyebut jodoh | Wajib |
| D3 | Masa berlaku lajang | Hari ke-181 profil jodoh berhenti sampai dikonfirmasi ulang | Wajib |
| D4 | Cerai dengan dua konfirmasi | Status berubah setelah kedua pihak mengonfirmasi | Wajib |
| D5 | Cerai saat satu pihak tidak menjawab | Akta cerai diperiksa moderator, lalu file dihapus 7 hari setelah keputusan | Wajib |
| D6 | Pasangan wafat | Status berubah setelah 2 kerabat mengonfirmasi atau akta kematian diperiksa | Wajib |
| D7 | Laporan “dia sudah menikah” | Profil jodoh langsung disembunyikan sampai moderator memutuskan | Wajib |
| D8 | Lebih dari satu pernikahan aktif | Bisa dicatat setelah semua pasangan mengonfirmasi. Jodoh hanya terbuka lewat syarat E12 | Wajib |

### E. Jodoh

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| E1 | Syarat masuk | Hanya terbuka bila terverifikasi, syarat pohon bab 8 terpenuhi, dan lajang terkonfirmasi atau memenuhi E12 | Wajib |
| E2 | Nyalakan dan matikan | Awalnya mati. Setelah dimatikan, profil hilang dari pencarian dalam 1 menit | Wajib |
| E3 | Terlihat sesama pencari saja | Orang yang tidak mengaktifkan jodoh, termasuk keluarga, tidak bisa melihat siapa yang aktif | Wajib |
| E4 | Isi profil terbatas | Tampil nama panggilan, umur, kota, marga, foto, dan cerita singkat. Pohon dan tanggal lahir lengkap tidak tampil | Wajib |
| E5 | Sembunyikan yang masih saudara | Saudara dekat menurut bab 8 tidak pernah saling tampil, dan alasannya tidak disebut | Wajib |
| E6 | Pilihan semarga | Awalnya mati. Dua orang semarga saling tampil hanya bila keduanya menyalakan, dan batas saudara di bab 8 tetap berlaku | Wajib |
| E7 | Keterangan pengecekan | Saudara jauh menampilkan hubungannya dan tombol “Kenapa ini penting?” berisi penjelasan 3 generasi. Selain itu tampil “Tidak ditemukan hubungan keluarga dari data yang tercatat”, tanpa menyebut bagian yang kosong | Wajib |
| E8 | Permintaan kenal | Chat baru terbuka setelah dua pihak setuju. Batas 10 permintaan per hari | Wajib |
| E9 | Chat teks | Pesan sampai dalam 2 detik. Saat koneksi putus, pesan menunggu lalu terkirim sekali | Wajib |
| E10 | Blokir | Keduanya langsung tidak saling terlihat di jodoh, peta, pencarian, dan chat | Wajib |
| E11 | Daftar tunggu kota | Sebelum ambang bab 8 tercapai, pengguna melihat kemajuan kotanya, bukan halaman kosong | Wajib |

**Jodoh untuk pria yang sudah menikah**

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| E12 | Syarat poligami | Terbuka hanya bila pria menjawab “Ya” pada “Apakah agama Anda mengizinkan poligami?” dan semua istrinya mengonfirmasi. Nama agama tidak ditanyakan. Layar mengingatkan bahwa menikah lagi perlu izin pengadilan | Wajib |
| E13 | Konfirmasi istri | Istri menjawab dari akunnya sendiri yang terverifikasi. Persetujuan berlaku 180 hari dan bisa dicabut kapan saja, lalu profil hilang dalam 1 menit. Suami hanya melihat “Syarat belum terpenuhi” | Wajib |
| E14 | Tanda “Sudah menikah” | Tampil di hasil pencarian, profil, permintaan kenal, dan bagian atas chat. Pemilik profil tidak bisa menyembunyikannya | Wajib |
| E15 | Pilihan pencari | Profil yang sudah menikah hanya tampil ke orang yang menyalakan “Bersedia melihat yang sudah menikah”. Awalnya mati | Wajib |

**Saringan calon**

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| E16 | Saring umur, kota, dan tujuan | Hasil hanya memuat laki-laki untuk perempuan dan sebaliknya. Jenis kelamin diambil dari data pohon, jadi tidak ditanyakan di saringan. Umur dipilih dari 18 sampai 80 tahun. Tujuan berisi “Serius menikah” atau “Kenalan dulu” | Wajib |
| E17 | Agama sebagai isian pilihan | Profil tetap bisa aktif bila agama dikosongkan. Isinya hanya terlihat di profil jodoh, punya izin sendiri, dan bisa dihapus kapan saja | Wajib |
| E18 | Cek ulang saat pohon berubah | Setelah pohon berubah atau digabung, hubungan semua pasangan yang sudah berkenalan dihitung ulang dalam 5 menit. Bila ternyata saudara dekat, keduanya melihat “Kalian tercatat masih saudara” dan chat pindah ke bagian saudara | Wajib |
| E19 | Cocokkan kakek nenek | Setelah keduanya setuju, sistem membandingkan nama kakek nenek mereka dan hanya menampilkan “Ada yang mirip” atau “Tidak ada yang mirip” | Diinginkan |
| E20 | Halaman Jodoh setelah masuk | Berisi syarat yang sudah dan belum terpenuhi, lalu empat bagian: Calon, Permintaan, Chat, dan Pengaturan. Sebelum semua syarat terpenuhi, daftar calon tidak dikirim server | Wajib |
| E21 | Terima atau tolak permintaan | Menerima membuka chat. Bila ditolak, pengirim tetap melihat “Menunggu jawaban” dan tidak mendapat tanda penolakan | Wajib |
| E22 | Profilku | Pengguna mengubah cerita, tujuan, agama, merokok, dan kesediaan pindah kota, dengan tampilan persis seperti yang dilihat orang lain. Isian kosong tidak ditampilkan | Wajib |
| E23 | Bandingkan dan simpan calon | Tiga kartu tampil sebaris di komputer. Beberapa profil bisa dibuka bersamaan. Calon yang disimpan bisa disaring, dan orangnya tidak diberi tahu | Diinginkan |
| E24 | Kata keluargaku tentang aku | Satu kalimat dari kerabat terverifikasi tampil di profil setelah pemilik profil menyetujuinya | Diinginkan |
| E25 | Foto buram dan rencana bertemu | Foto tetap buram dari server sampai pemiliknya setuju berkenalan. Pengguna bisa mengirim tempat dan tanggal bertemu ke satu kerabat, tanpa isi chat | Wajib |
| E26 | Pemeriksaan foto wajah | Pengguna mengambil foto dengan gaya yang diminta. Moderator mencocokkannya dengan foto profil, lalu foto itu dihapus dalam 7 hari | Nanti |
| E27 | Panggilan video | Bisa dimulai setelah keduanya setuju, tanpa membuka nomor HP | Nanti |

**Yang sengaja tidak dipakai:** geser kiri atau kanan, jumlah orang yang menyukai, bayaran supaya tampil di atas, dan tanda terakhir aktif. Fitur itu mendorong orang menilai cepat dan terus kembali, sedangkan tujuan di sini adalah mengenal satu orang dengan serius.

### F. Saudara jauh dan peta

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| F1 | Peta dunia | Angka per kota mengikuti pembulatan bab 8 | Wajib |
| F2 | Mau ditemukan | Awalnya mati. Hanya yang menyalakan yang muncul saat kota diklik | Wajib |
| F3 | Penjelasan hubungan | Tampil kalimat seperti “Kakek kalian bersaudara” tanpa membuka nama kerabat lain | Wajib |
| F4 | Connect | Kontak dan chat terbuka hanya setelah diterima. Permintaan yang ditolak tidak bisa dikirim ulang selama 90 hari | Wajib |
| F5 | Kota saja | Alamat dan koordinat orang tidak pernah diminta atau dikirim ke layar | Wajib |
| F6 | Rencana perjalanan | Memilih kota dan tanggal menampilkan saudara di sana yang mau ditemukan | Diinginkan |

**Berteman**

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| F7 | Semua orang boleh berteman | Anggota terverifikasi bisa mengirim permintaan berteman ke siapa pun yang bersedia ditemukan, termasuk saudara dekat. Hubungannya diberitahukan, misalnya “Kalian sepupu”. Batas saudara di bab 8 hanya berlaku di jodoh | Wajib |

### G. Halaman marga

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| G1 | Alamat per marga | lin.onfamilytree.com dan nasution.onfamilytree.com membuka marga yang benar, dengan syarat M10 | Wajib |
| G2 | Ejaan yang sama | Lim, Liem, dan Lin dengan karakter 林 mengarah ke satu marga, dan ejaan asli orangnya tetap tersimpan | Wajib |
| G3 | Angka dan sebaran | Terdaftar, terverifikasi, dan sebaran per kota sama dengan data, setelah pembulatan | Wajib |
| G4 | Halaman sejarah marga | Suntingan relawan dan peneliti tersimpan dengan sumber dan riwayat, seperti Wikipedia | Wajib |
| G13 | Cerita leluhur di halaman marga | Siapa pun yang ikut di marga itu bisa menulis cerita, dan sumbernya wajib diisi. Cerita tayang untuk umum setelah satu orang lain yang ikut membacanya dan setuju. Nama lengkap kerabat yang masih hidup ditolak. Cerita yang dilaporkan langsung disembunyikan sampai moderator memeriksanya | Wajib |
| G5 | Ajukan marga baru | Anggota meminta marganya sendiri. Halamannya langsung ada dengan hitungan “1 dari 5”, tanpa menunggu admin. Dari orang ketiga, marga masuk daftar tunggu | Wajib |

**Halaman cerita keluarga**

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| G6 | Panel “Tentang keluarga” | Membuka zhang.onfamilytree.com menampilkan panel cerita di sisi kiri pada desktop dan di bagian atas pada HP. Isinya asal-usul, cerita leluhur, tokoh, dan garis waktu | Wajib |
| G7 | Gambar di cerita | Foto dan gambar lama tampil dengan keterangan dan sumber. Foto orang hidup baru tampil setelah orangnya setuju | Wajib |
| G8 | Hanya untuk marga terverifikasi | Panel terbuka sendiri setelah 5 kerabat dekat dari satu keluarga ikut dari akunnya masing-masing. Yang dihitung: orang tua, anak, paman, bibi, saudara kandung, saudara tiri seayah atau seibu, dan sepupu. Kerabat yang marganya berbeda, misalnya ibu, ikut dihitung | Wajib |

**Halaman cabang dan peneliti**

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| G9 | Halaman cabang keluarga | Di bawah halaman marga ada cabang, misalnya “Keluarga Wenhai, Surabaya”. Hanya anggota terverifikasi dari cabang itu yang bisa menulis ceritanya | Wajib |
| G10 | Cabang yang ternyata terhubung | Setelah dua pohon digabung lewat B10, kedua halaman cabang saling menautkan dan menampilkan leluhur bersamanya. Cerita masing-masing tetap utuh | Wajib |
| G11 | Peran peneliti | Peneliti yang diangkat admin bisa menyunting halaman marga dengan sumber wajib diisi. Ia tidak bisa membuka data orang hidup atau menyunting halaman cabang | Wajib |

**Dua domain**

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| G12 | Domain kedua diarahkan ke domain utama | Membuka onfamilytree.com atau chang.onfamilytree.com langsung membuka halaman yang sama di domain utama, termasuk tautan undangan lama | Wajib |

Contoh alamat di dokumen ini masih memakai onfamilytree.com sampai nama utama final.

### H. Cerita dan ajakan

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| H1 | Cerita tertulis keluarga | Cerita tersimpan di profil dan hanya dilihat kerabat | Diinginkan |
| H2 | Kartu untuk Threads | Gambar siap bagi tidak memuat nama orang lain | Diinginkan |
| H3 | Rekaman suara kakek nenek | Rekaman 10 menit bisa diputar di HP | Nanti |
| H4 | Kalender keluarga | Ulang tahun, Imlek, dan Ceng Beng muncul di tanggal yang benar | Nanti |

**Kalimat promosi per masalah**

| Sasaran | Masalah | Kalimat |
| --- | --- | --- |
| Perempuan dan laki-laki lajang | Kenalan ternyata sudah menikah | “Capek kenalan, ternyata dia sudah menikah? Di sini, status lajangnya dikonfirmasi keluarganya sendiri.” |
| Siapa pun yang takut penipuan cinta | Akun palsu yang akhirnya minta transfer | “Foto bisa dicuri. Pengakuan keluarga lebih susah dipalsukan.” |
| Orang tua | Tidak tahu asal-usul kenalan anaknya | “Anak kenalan online? Setidaknya di sini, keluarganya mengakui dia.” |
| Orang yang mau bepergian | Tidak punya kenalan di kota tujuan | “Ternyata ada sepupu jauhku di Shenzhen. Kakek kami bersaudara.” |

Promosi tidak menjanjikan bebas penipuan. Verifikasi keluarga mempersulit akun palsu, tetapi sekelompok orang masih bisa saling mengakui.

### I. Moderasi

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| I1 | Laporkan orang, pesan, atau data | Tombol lapor dan blokir ada di setiap profil, chat, dan permintaan. Pelapor mendapat nomor laporan, dan identitasnya tidak dibuka ke terlapor | Wajib |
| I2 | Antrean moderator | Laporan ancaman di urutan teratas. Laporan lewat 72 jam ditandai merah | Wajib |
| I3 | Bekukan akun | Akun keluar dari semua perangkat dalam 1 menit. Pemilik bisa banding satu kali | Wajib |
| I4 | Kelola relawan | Admin bisa mengangkat dan mencabut per marga. Pengakuan yang ia buat bisa ditinjau ulang | Wajib |
| I5 | Catatan tindakan petugas | Setiap berkas yang dibuka petugas tercatat dengan alasan dan tidak bisa dihapus | Wajib |

### J. Privasi

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| J1 | Bukti persetujuan | Tersimpan versi teks, waktu, dan tujuan untuk tiap izin. Izin jodoh terpisah dari izin silsilah | Wajib |
| J2 | Unduh data sendiri | File JSON dan GEDCOM tersedia paling lambat 3 x 24 jam setelah identitas dicek | Wajib |
| J3 | Tarik izin dan hapus akun | Akun, email, nama lengkap, dan data lain hilang paling lambat 3 x 24 jam. Bila orang itu belum tersambung ke kerabat lain yang punya akun, namanya hilang seluruhnya. Bila sudah tersambung, nama panggilannya tetap ada mengikuti B26. Hal ini diberitahukan saat mendaftar dan sebelum akun dihapus | Wajib |
| J4 | Sembunyi dari orang tertentu | Bisa dipilih untuk kerabat tertentu atau semua orang. Mereka tidak bisa menemukan akun, kota, atau statusnya, dan tidak mendapat tanda bahwa mereka disembunyikan. Pilihan ini juga ditawarkan di halaman undangan sebelum orang itu menyetujui apa pun | Wajib |
| J5 | Penanganan kebocoran | Simulasi menghasilkan daftar orang terdampak dan draf pemberitahuan dalam 24 jam | Wajib |
| J6 | Hapus nama tanpa akun | Orang yang dicatat orang lain bisa meminta namanya dihapus tanpa membuat akun. Ia mendapat nomor permintaan, dan permintaan selesai paling lambat 3 x 24 jam setelah identitas dicek | Wajib |
| J7 | Hapus sampai riwayat dan cadangan | Setelah data dihapus, namanya tidak ada lagi di riwayat perubahan dan catatan petugas. Saat cadangan lama dipulihkan, daftar hapus dijalankan sebelum aplikasi dibuka. Kebijakan privasi menyebut cadangan hilang setelah 30 hari | Wajib |
| J8 | Catatan pemrosesan data | Setiap jenis data punya tujuan, dasar hukum, lama simpan, dan penerimanya. Kolom baru tanpa catatan ini gagal di pemeriksaan otomatis | Wajib |

### K. Keamanan chat

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| K1 | Enkripsi ujung ke ujung | Isi pesan di server tidak bisa dibaca, termasuk oleh admin. Hanya perangkat kedua orang itu yang bisa membukanya. Layar menjelaskan bahwa perlindungan ini bergantung pada kode situs yang asli | Wajib |
| K2 | Tautan ditahan di chat jodoh | Selama 7 hari pertama sejak saling setuju, pesan berisi tautan tidak bisa dikirim, dan pengirim melihat alasannya | Wajib |
| K3 | Tautan tidak langsung bisa diklik | Setelah 7 hari, dan di chat saudara, tautan tampil tertutup. Membukanya menampilkan nama situs dan peringatan “Hati-hati, jangan asal klik” | Wajib |
| K4 | Peringatan penipuan di HP | Kata seperti kode OTP, transfer, nomor rekening, dan investasi memunculkan peringatan ke penerima. Isi pesan tidak dikirim ke server | Wajib |
| K5 | Laporkan pesan | Pelapor memilih pesan yang ingin dikirim. Moderator hanya melihat pesan pilihan itu | Wajib |
| K6 | Pindah atau hilang HP | Riwayat chat kembali dengan kode pemulihan milik pengguna. Tanpa kode, riwayat hilang dan petugas tidak bisa memulihkannya | Wajib |
| K8 | Periksa lagi di perangkat penerima | Tautan yang dikirim dari aplikasi yang diubah dalam 7 hari pertama tetap tidak tampil di penerima | Wajib |
| K9 | Bukti pesan dan perangkat baru | Laporan dengan pesan yang diubah pelapor bertanda “Belum bisa dipastikan”. Lawan bicara diberi tahu saat perangkat baru dipakai di akun itu | Wajib |

**Bertemu langsung**

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| K7 | Tips aman bertemu | Tampil saat chat jodoh atau saudara pertama kali terbuka, dan bisa dibuka lagi dari menu chat: bertemu di tempat umum, beri tahu orang terdekat, jangan mengirim uang | Wajib |

### L. Sponsor dan iklan

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| L1 | Tempat sponsor | Sponsor tampil di halaman marga, peta, dan beranda dengan tulisan “Sponsor”. Chat, pohon keluarga, verifikasi, dan halaman orang wafat tidak pernah memuat iklan | Nanti |
| L2 | Iklan tanpa data pribadi | Iklan dipilih dari kota dan halaman saja. Pemeriksaan jaringan menunjukkan nama, marga, status nikah, dan aktivitas jodoh tidak terkirim ke pengiklan | Nanti |
| L3 | Persetujuan sponsor | Admin menyetujui setiap sponsor sebelum tampil. Judi, pinjaman online, dan investasi ditolak | Nanti |

### M. Halaman utama dan akses tanpa akun

Acuan tampilan: desain halaman utama.

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| M1 | Galaksi marga satu layar | Halaman dibuka dengan Dunia di tengah dan beberapa marga besar dari berbagai negara. Marga lain ditemukan lewat pencarian dan halaman Marga. Daftar yang tampil diatur admin | Wajib |
| M2 | Marga mekar saat disentuh | Mengarahkan atau menyentuh marga memunculkan nama, anggota, dan garis hubungannya. Klik membuka panel marga, dan pengguna bisa pindah ke marga yang tersambung | Wajib |
| M3 | Pencarian marga | Mengetik ejaan lain atau karakter menemukan marga yang sama. Contoh: “teo”, “zhang”, dan "张" menemukan Zhang. Marga yang belum ada menawarkan pengajuan | Wajib |
| M4 | Artikel budaya dan sejarah | Semua artikel terbuka penuh tanpa akun dan bisa ditemukan mesin pencari. Setiap artikel mencantumkan sumber dan pemeriksanya | Wajib |
| M5 | Batas data publik | Tanpa akun terlihat: jumlah anggota yang dibulatkan, generasi, kota, marga yang tersambung, dan cerita leluhur wafat. Nama orang hidup tidak pernah dikirim server, bukan hanya diburamkan | Wajib |
| M6 | Ganti bahasa di tempat | Bahasa dipilih dari satu menu. Keenam bahasa di A4 mengubah seluruh halaman tanpa memuat ulang, dan pilihan diingat. Bahasa lain bisa ditambah, dan bagian yang belum diterjemahkan tampil dalam bahasa Inggris. Bahasa Arab tersusun dari kanan ke kiri | Wajib |
| M7 | Gerakan jaring | Jaring bergerak pelan terus. Ada tombol berhenti, dan jaring diam bila perangkat meminta gerakan dikurangi | Wajib |

**Alamat per marga**

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| M8 | Alamat awal | Membuka onfamilytree.com langsung menuju world.onfamilytree.com, dengan Dunia di tengah jaring | Wajib |
| M9 | Jaring mulai dari marga | Klik marga Zhang membuka zhang.onfamilytree.com dengan Zhang di tengah. Cabang keluarga mengelilinginya, lalu marga yang tersambung lewat cabang itu, dan tombol kembali ke Dunia | Wajib |
| M10 | Alamat hanya untuk marga terverifikasi | Halaman terbuka otomatis saat orang kelima ikut. Membuka alamat marga yang belum aktif menampilkan M11, bukan halaman kosong | Wajib |
| M11 | Marga belum terverifikasi | Lingkarannya bergaris putus-putus. Klik menampilkan “Belum terverifikasi”, jumlah kerabat dari 5, dan ajakan mengumpulkan 5 kerabat terdekat | Wajib |
| M12 | Undangan siap salin | Teks undangan memuat nama marga dan sisa kerabat yang dibutuhkan. Tombol salin berfungsi di HP dan desktop | Wajib |
| M13 | Ejaan lain diarahkan | chang., teo., dan thio.onfamilytree.com menuju zhang.onfamilytree.com. Bila satu ejaan dipakai beberapa karakter, misalnya Xu untuk 许 dan 徐, muncul halaman pilihan | Wajib |
| M14 | Pencarian di pusat galaksi | Kotak pencarian berada di tengah saat halaman dibuka, lalu pindah ke atas setelah marga dibuka. Bintang yang lewat di belakangnya memudar | Wajib |
| M15 | Cerita fitur yang mengembang | Di komputer, bagian ini menempel di layar dan hanya satu cerita yang terbuka. Menggulir balik menutupnya dan membuka cerita sebelumnya. Di HP, kelima cerita tersusun biasa ke bawah | Wajib |
| M16 | Pratinjau tautan | Tautan yang dibagikan ke WhatsApp dan Threads menampilkan judul dan gambar sesuai halaman, marga, atau tulisannya, tanpa nama orang hidup | Wajib |
| M17 | Alamat tiap halaman | Setiap halaman dan tulisan punya alamat sendiri, dan tombol kembali di browser menuju halaman sebelumnya | Wajib |
| M18 | Laporan donasi | Pemasukan dan pengeluaran per bulan tampil di halaman Dukung kami. Tombol donasi bisa dinyalakan dan dimatikan admin | Diinginkan |
| M19 | Isi bawaan panel marga | Urutannya: angka, cerita singkat, foto dan benda lama, saudara yang diburamkan, perjalanan keluarga, cabang, marga yang tersambung, kota, dan ajakan menulis. Bagian yang belum punya isi tidak tampil. Bagian buram memakai teks pengganti, bukan nama asli | Wajib |
| M20 | Halaman cerita marga | “Baca cerita lengkap” membuka halaman sendiri di alamat marga itu. Isinya hanya menyebut nama leluhur yang sudah wafat dan mencantumkan sumber | Wajib |
| M21 | Halaman tentang proyek | Memuat tujuan proyek dan tautan ke kodenya di GitHub, tanpa menyebut pembuat, keluarga asal, atau kota asal. Bisa dibuka dari bagian bawah setiap halaman | Wajib |
| M22 | Isi situs bisa diubah tanpa kode | Admin bisa menambah, mengubah, mengurutkan, dan menyembunyikan tulisan, marga, kalimat, terjemahan, dan cerita fitur. Kategori muncul sendiri saat ada isinya dan hilang saat kosong. Setiap perubahan tercatat dan bisa dikembalikan | Wajib |
| M23 | Tombol kembali | Semua halaman selain halaman depan punya tombol kembali di kiri atas yang menuju halaman sebelumnya. Bila pengunjung datang langsung dari tautan luar, tombol itu menuju halaman depan | Wajib |
| M24 | Pilihan ikut antar alamat | Memilih bahasa Jepang di world.onfamilytree.com lalu membuka zhang.onfamilytree.com tetap menampilkan bahasa Jepang | Wajib |
| M25 | Sesi hanya di alamat utama | Permintaan ke alamat marga tidak pernah memuat sesi login. Nama seperti admin, api, www, mail, dan masuk ditolak sebagai alamat marga | Wajib |

Alamat marga Tionghoa memakai ejaan Mandarin. Lim, misalnya, menuju lin.onfamilytree.com. Jumlah marga bertambah sendiri setiap kali ada keluarga baru yang mencapai 5 orang.

### N. Paket budaya

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| N1 | Aturan garis keluarga per budaya | Anak Minang mengikuti suku ibu, dan anak Batak mengikuti marga ayah, tanpa mengubah data orang tuanya | Wajib |
| N2 | Kolom per budaya | Paket Tionghoa menambah nama generasi dan kampung asal. Paket Batak menambah tarombo. Budaya lain tidak melihat kolom itu | Diinginkan |
| N3 | Usulan perubahan paket | Siapa pun bisa mengusulkan. Perubahan baru berlaku setelah penjaga paket dari komunitas itu menyetujui | Diinginkan |
| N4 | Cara menamai cabang | Bawaannya nama leluhur dengan kota sebagai keterangan. Relawan tiap marga bisa memilih cara lain, dan perubahannya hanya berlaku untuk marga itu | Wajib |

### O. Dasar teknis

Alasan dan hasil ukurnya ada di tab Tinjauan teknis.

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| O1 | Satu pintu izin akses | Setiap alamat data diuji dengan semua peran di bab 3. Jawaban untuk “tidak ada” dan “disembunyikan” sama persis | Wajib |
| O2 | Akun database publik | Kueri ke tabel orang dari halaman publik ditolak oleh database, walau kodenya salah | Wajib |
| O3 | Tugas terjadwal | Mematikan server di tengah pengiriman 100 email tidak membuat satu orang menerima email ganda atau terlewat | Wajib |
| O4 | Pemulihan data | Data hilang paling banyak 5 menit terakhir, dan aplikasi pulih dalam 4 jam. Dibuktikan lewat latihan sebelum data asli masuk | Wajib |
| O5 | Catatan sistem tanpa data pribadi | Pencarian nama, email, dan kode masuk di catatan sistem tidak menemukan apa pun | Wajib |
| O6 | Pemeriksaan otomatis | Perubahan kode tidak bisa digabung bila uji bab 8, uji akses, pemeriksaan rahasia, atau pemeriksaan celah pustaka gagal | Wajib |
| O7 | Rilis dan mundur | Versi sebelumnya bisa dipasang lagi dalam 10 menit tanpa kehilangan data | Wajib |
| O8 | Pemberitahuan | Tampil di aplikasi dan email. Notifikasi HP ditawarkan setelah situs dipasang di layar utama iPhone, atau langsung di Android | Wajib |
| O9 | Batas permintaan | Kode masuk ke-6 untuk satu email dalam 1 jam tidak dikirim. Pencarian berlebihan dari satu jaringan ditahan | Wajib |

## 7. Alur utama

*Diagram: Silsilah yang diakui keluarga membuka jodoh dan saudara jauh (alur utama · dari daftar sampai jodoh dan saudara jauh)*

Daftar · 18 tahun ke atas\
Isi pohon keluarga · Minimal 3 dari 6 leluhur\
Minta verifikasi · Email ke ibu, paman, sepupu\
Keluarga mengakui · 5 orang, atau dibantu relawan\
Terverifikasi\
Saudara jauh dan peta · Bila mau ditemukan\
Jodoh · Bila 2 kerabat sebut lajang\
Belum terverifikasi · Cari kerabat lain atau banding\
tidak dikenal

### Minta verifikasi ke keluarga

1. Budi Zhang mengisi orang tua dan kakek neneknya. Ibunya bermarga Lim.
2. Budi membuka Verifikasi dan mencari ibunya. Ibunya sudah terverifikasi di marga Lim.
3. Budi memilih “Ini ibu saya” lalu mengirim permintaan.
4. Ibunya menerima email “Budi butuh bantuan verifikasimu”, masuk, lalu memilih “Ya, saya kenal”.
5. Layar Budi menampilkan 1 dari 5. Aplikasi menyarankan paman, bibi, kakak, dan sepupu yang bisa diminta berikutnya.
6. Setelah syarat terpenuhi, Budi terverifikasi.

**Bila ditolak:** Budi melihat “Belum bisa diakui” tanpa nama penolak. Ia bisa meminta kerabat lain, atau banding ke moderator satu kali.

### Berkenalan lewat jodoh

1. Dua kerabat menjawab pertanyaan netral tentang status nikah.
2. Pengguna menyalakan jodoh dan memilih boleh semarga atau tidak.
3. Sistem membuang saudara dekat, yang diblokir, dan yang statusnya kedaluwarsa.
4. Pengguna mengirim permintaan. Chat terbuka bila diterima.
5. Bila salah satu tercatat menikah, profil jodohnya langsung mati. Profil pria bisa dibuka lagi dengan tanda “Sudah menikah” setelah syarat E12 terpenuhi.

### Bertemu saudara jauh

1. Pengguna membuka peta dan memilih Shenzhen.
2. Muncul saudara yang mau ditemukan, dengan penjelasan “Kakek kalian bersaudara”.
3. Pengguna mengirim permintaan connect. Aplikasi menyarankan bertemu di tempat umum.

### Sengketa status

1. Seseorang melaporkan bahwa pemilik profil sudah menikah.
2. Profil jodoh disembunyikan saat itu juga, dan pemiliknya diminta menjelaskan.
3. Moderator memutuskan dalam 72 jam. Laporan palsu berulang membuat pelapor dibatasi.

## 8. Aturan hitungan

Semua angka batas disimpan sebagai pengaturan dengan tanggal berlaku, sehingga bisa diubah tanpa mengubah kode.

### Syarat terverifikasi

Kerabat yang memenuhi syarat adalah kerabat terverifikasi, berusia 18 tahun ke atas, dan segenerasi atau satu generasi di atas pemohon. Marga ayah dan marga ibu sama nilainya.

| Kerabat memenuhi syarat | Pengakuan kerabat | Tambahan relawan |
| --- | --- | --- |
| 5 atau lebih | 5 | 0 |
| 2 sampai 4 | Semuanya | 1 |
| 0 atau 1 | Yang ada | 2 |

Jumlah kerabat dihitung dari yang tercatat di pohon, bukan dari yang mau menjawab. Kerabat yang tidak menjawab 30 hari dikeluarkan dari hitungan.

### Syarat pohon untuk jodoh

Enam kotak dihitung: ayah, ibu, dan empat kakek nenek. Minimal 3 terisi, dan minimal 1 di antaranya kakek atau nenek. Anak dari ibu tunggal tetap bisa memenuhi syarat dari garis ibu.

### Batas saudara

Hitung langkah naik dari tiap orang ke leluhur bersama terdekat, lalu jumlahkan. Anak tiri dan angkat dihitung sama dengan anak kandung.

- Jumlah 5 atau kurang: saudara dekat, disembunyikan di jodoh. Sepupu satu dan anak dari sepupu termasuk di sini.
- Jumlah 6 sampai 12: saudara jauh, boleh tampil di jodoh dengan penjelasan hubungannya. Mulai dari sini kakek mereka yang bersaudara.
- Mertua, menantu, orang tua tiri, dan anak tiri selalu disembunyikan di jodoh.
- Bila ada beberapa jalur, pakai jumlah terkecil.

Batas ini lebih lebar daripada larangan di UU Perkawinan. Hubungan sepersusuan tidak bisa dideteksi, jadi pengguna diingatkan untuk mengeceknya sendiri.

**Kenapa 3 generasi.** Diri sendiri dihitung generasi pertama, orang tua kedua, kakek nenek ketiga. Dua orang yang kakek neneknya sama masih dalam 3 generasi. Hukum Tiongkok melarang pernikahan dalam batas ini. Dari sisi kesehatan, anak dari pasangan sepupu satu punya tambahan risiko kelainan bawaan sekitar 1,7 sampai 2,8 poin persen, dan kesamaan gen mengecil bila hubungannya makin jauh.

Teks di aplikasi: “Kakek kalian bersaudara. Banyak keluarga memakai patokan 3 generasi, dan hubungan kalian sudah di luar batas itu. Aturan agama dan adat bisa berbeda, jadi bicarakan dengan keluarga. Untuk pertanyaan kesehatan, tanyakan ke dokter.”

### Angka di peta

Kota tanpa anggota tidak tampil. Isi 1 sampai 4 ditulis “kurang dari 5”. Selebihnya dibulatkan ke bawah ke kelipatan 5. Total dunia memakai angka yang sudah dibulatkan, supaya kota kecil tidak bisa ditebak dari selisihnya.

### Masa lajang dan pembukaan kota

Konfirmasi lajang berlaku 180 hari. Fitur jodoh di satu kota terbuka saat ada minimal 100 laki-laki dan 100 perempuan lajang yang memenuhi syarat. Profil yang sudah menikah tidak ikut dihitung.

### Contoh yang harus cocok

| Kasus | Masukan | Hasil |
| --- | --- | --- |
| Sepupu satu | 2 + 2 = 4 | Disembunyikan di jodoh |
| Kakek bersaudara | 3 + 3 = 6 | Boleh tampil, dengan penjelasan hubungan |
| Sepupu tingkat tiga | 4 + 4 = 8 | Boleh tampil, dengan penjelasan hubungan |
| Seseorang dengan anak sepupunya | 2 + 3 = 5 | Disembunyikan di jodoh |
| Sangat jauh | 6 + 7 = 13 | Boleh di jodoh, tidak disebut saudara |
| Verifikasi, 12 kerabat | 5 pengakuan | Terverifikasi |
| Verifikasi, 3 kerabat | 3 pengakuan + 1 relawan | Terverifikasi |
| Verifikasi, 1 kerabat | 1 pengakuan + 2 relawan | Terverifikasi |
| Ibu serta kakek nenek dari ibu | 3 kotak | Syarat pohon terpenuhi |
| Ayah dan ibu saja | 2 kotak | Belum terpenuhi |
| Kota berisi 87 orang | 87 | Tampil 85 |
| Kota berisi 1 orang | 1 | Tampil “kurang dari 5” |
| Lajang dikonfirmasi 1 Maret 2027 | + 180 hari | Berlaku sampai 28 Agustus 2027 |
| Kota contoh 140 laki-laki, 96 perempuan | Ambang 100 dan 100 | Belum terbuka |

## 9. Teknologi

| Bagian | Pilihan | Alasan |
| --- | --- | --- |
| Web | Next.js 16 dan TypeScript | Satu kode untuk HP dan desktop, mudah dicari kontributornya |
| Database | PostgreSQL | Versi 18. Dengan sejuta orang buatan, jarak saudara dua orang dihitung dalam 10 milidetik, jadi database khusus belum perlu |
| Server dan file | Satu VPS kecil di pusat data Indonesia, dengan cadangan terus-menerus di tempat terpisah (O4) | Muat di batas Rp1 juta per bulan dan data tersimpan di Indonesia. Dipindah ke server lebih besar bila pengguna bertambah |
| Peta | MapLibre dengan data OpenStreetMap, disimpan sebagai satu file PMTiles di server sendiri | Terbuka, tanpa biaya per tampilan dari penyedia peta besar |
| Email | Amazon SES wilayah Jakarta sebagai usulan | Permintaan verifikasi bergantung pada email yang masuk ke kotak utama |
| Login | Better Auth | Kode email dan Google tersedia, dan data login tetap di database sendiri |
| Tugas terjadwal | pg-boss | Pengingat dan penghapusan otomatis berjalan di PostgreSQL yang sama |
| Isi situs | Payload | Halaman admin, riwayat, dan terjemahan untuk M22 tidak perlu dibuat dari nol |
| Chat terenkripsi | matrix-sdk-crypto-wasm atau OpenMLS | Keduanya sudah diaudit. Dipilih setelah percobaan 2 minggu di iPhone dan Android |

**Kode server tahap awal** sudah dibuat pada 31 Desember 2026: login, pohon, verifikasi, kode keluarga, pernikahan, unduh data, dan hapus akun. Status tiap fungsi ada di `STATUS.md` di dalam paket kode. Kodenya memakai SQL langsung, jadi Drizzle belum diperlukan.

Kode dibuka dengan lisensi AGPL-3.0. Data, kunci rahasia, domain, dan aturan deteksi penipuan tetap tertutup. Kontributor memakai data buatan, tidak pernah data asli. Hitungan bab 8 ditulis terpisah dari tampilan supaya bisa diuji otomatis.

## 10. Data

| Tabel | Isi utama | Aturan |
| --- | --- | --- |
| akun | email, bahasa, peran, tanggal lahir | Satu email satu akun |
| orang | tahun lahir, hidup atau wafat, kota, status izin | Satu akun terhubung ke satu orang |
| nama\_orang | bentuk nama, bahasa, karakter, ejaan | Satu orang bisa punya banyak nama |
| marga, ejaan\_marga | karakter, alamat web, ejaan | Satu ejaan bisa mengarah ke beberapa marga |
| hubungan\_anak | orang tua, anak, jenis hubungan | Tidak boleh berputar |
| pernikahan | dua orang, mulai, berakhir, konfirmasi | Aktif setelah kedua pihak setuju |
| permintaan\_verifikasi | pengirim, penerima, hubungan, status, waktu email | Satu permintaan aktif per pasangan orang |
| pengakuan | pemohon, pengaku, jenis, waktu, dicabut | Satu orang satu pengakuan |
| konfirmasi\_lajang | orang, pengaku, berlaku sampai | Butuh dua yang masih berlaku |
| profil\_jodoh | foto, cerita, pilihan semarga | Terpisah dari data silsilah. Menyimpan tujuan, jawaban poligami, persetujuan istri, dan agama bila diisi |
| koneksi, pesan, blokir | dua orang, jenis, status | Isi pesan tersimpan terenkripsi dan dihapus saat akun dihapus |
| persetujuan | tujuan, versi teks, waktu, ditarik | Tidak bisa ditimpa |
| laporan, jejak\_audit | pelaku, tindakan, alasan, waktu | Tidak bisa dihapus petugas |
| orang\_sama | dua catatan orang, penyetuju, waktu, dibatalkan | Penggabungan B10 dicatat di sini. Data kedua orang tidak dilebur, jadi bisa dipisah lagi |
| daftar\_hapus | nomor data, jenis, waktu | Tanpa nama. Dijalankan lagi setiap cadangan dipulihkan |
| angka\_publik | marga, kota, jumlah yang sudah dibulatkan | Dihitung sekali sehari. Halaman publik hanya membaca tabel ini dan isi situs |
| perangkat, kunci\_publik | akun, perangkat, kunci publik, cadangan kunci terenkripsi | Kunci rahasia dan kode pemulihan tidak pernah dikirim ke server |

Bila email gagal terkirim, sistem mencoba 3 kali, lalu pengirim melihat “Email tidak sampai” dan bisa membagikan tautan. Permintaan tetap ada di aplikasi.

## 11. Tampilan

- Hangat dan modern, terasa seperti aplikasi sosial, bukan arsip. Bahasa santai dan sopan.
- Satu tema latar malam di semua halaman. Titik penuh berarti terverifikasi, lingkaran kosong belum, dan kuning untuk hal penting atau yang bisa diklik. Status selalu disertai kata, tidak hanya bentuk atau warna.
- Kotak kosong di pohon tampil biasa, tanpa tanda tanya atau kata “tidak diketahui”.
- Setiap halaman kosong memberi satu langkah berikutnya, misalnya “Tambah ibu”.
- Huruf minimal 16 px di HP, karena orang tua dan kakek nenek ikut memakai.

## 12. Mutu dan keamanan

- Halaman utama tampil dalam 3 detik di HP menengah dengan jaringan 4G.
- Data dienkripsi saat dikirim dan disimpan. Enkripsi chat memakai pustaka terbuka yang sudah diaudit, tidak dibuat sendiri. Petugas wajib memakai verifikasi dua langkah.
- Penilaian dampak data pribadi selesai sebelum orang di luar keluarga uji mendaftar.
- Perubahan dicadangkan terus-menerus dan disimpan 30 hari, dengan kehilangan paling banyak 5 menit. Pemulihan diuji tiap 3 bulan, termasuk menjalankan daftar hapus (J7).
- Uji keamanan oleh pihak luar dilakukan sebelum jodoh dibuka.
- Foto maksimal 5 MB, dan data lokasi di dalam foto dihapus saat diunggah.

## 13. Urutan kerja

Tahap berikutnya dimulai setelah semua fungsi Wajib di tahap sebelumnya lulus.

1. **Fondasi dan pohon:** A1 sampai A4, A10, B1 sampai B14, B16, B18 sampai B25, J1, N1, O1 sampai O3, O5 sampai O7, O9. Diuji dengan data buatan.
2. **Verifikasi dan privasi:** A6 sampai A9, A11, B17, C1 sampai C16, I1 sampai I5, J2 sampai J8, O4, O8. Diuji bersama keluarga uji.
3. **Marga, peta, dan saudara jauh:** G1 sampai G12, F1 sampai F5, F7, M1 sampai M17, M19 sampai M25, N4, E9, E10, K1 sampai K9. Promosi Threads dimulai di sini, dengan daftar tunggu jodoh (E11).
4. **Status nikah dan jodoh:** D1 sampai D8, E1 sampai E8, E12 sampai E18, E20 sampai E22, E25. Dibuka per kota setelah ambang tercapai.
5. **Tambahan:** A5, E19, E23, E24, F6, H1, H2, M18, N2, N3, lalu fungsi Nanti.

**Diputuskan 31 Desember 2026:**

- Pembukaan dimulai dari 5 marga yang relawannya sudah siap. Marga lain bisa diajukan (G5) dan masuk antrean sampai relawannya ada.
- Bila percobaan enkripsi chat gagal, chat (E9 dan K1 sampai K9) ditunda. Fitur lain tetap berjalan, dan pengguna bertukar kontak setelah saling setuju.
- Dua orang yang sudah berkenalan dan ternyata saudara dekat sama-sama diberi tahu (E18).

Jodoh menjadi alasan orang mendaftar sejak promosi pertama, walau baru dibuka di tahap 4. Waktu tunggu itu dipakai untuk mengisi pohon dan mengumpulkan pengakuan.

## 14. Selesai jika

- Semua fungsi Wajib lulus dan statusnya tercatat di `STATUS.md`.
- Semua contoh di bab 8 cocok lewat uji otomatis.
- Keempat alur di bab 7 berjalan di Android dan iPhone.
- Email verifikasi masuk ke kotak utama Gmail, bukan spam.
- Panduan menjalankan aplikasi dan panduan relawan tersedia.

## 15. Sumber aturan

Bagian ini bukan nasihat hukum. Konsultan hukum perlu memeriksanya sebelum pengguna umum mendaftar. Semua dicek 30 Desember 2026.

| Aturan | Dampak ke aplikasi | Sumber |
| --- | --- | --- |
| PP 33/2026, berlaku 16 Januari 2027 | Anak harus dikenali, dan izin orang tua harus diverifikasi | [Katadata](https://katadata.co.id/finansial/makro/6a9979b7c5745/pp-pelindungan-data-pribadi-berlaku-januari-2027-ini-aturan-baru-data-anak) |
| PP 33/2026, hak pengguna | Permintaan akses, salinan, dan tarik izin dipenuhi dalam 3 x 24 jam. Denda sampai 2% pendapatan tahunan | [SIP Law Firm](https://siplawfirm.id/resources/pp-33-2026-pelindungan-data-pribadi) |
| UU Perkawinan Pasal 8 | Hubungan yang dilarang menikah harus disembunyikan | [Hukumonline](https://www.hukumonline.com/klinik/a/pasal-8-uu-perkawinan-tentang-perkawinan-yang-dilarang-lt66f36a81527b4/) |
| UU Perkawinan Pasal 5 | Poligami perlu izin pengadilan. Persetujuan istri disyaratkan, dengan pengecualian tertentu | [Hukumonline](https://www.hukumonline.com/berita/a/simak-begini-prosedur-poligami-yang-sah-lt60d1e6bc38a3f?page=all) |
| PP 17/2025 tentang pelindungan anak di platform digital | Akun remaja: batas usia, verifikasi usia, dan izin orang tua. Wajib dicek sebelum akun remaja dibuka | Belum terverifikasi |
| Pendaftaran penyelenggara sistem elektronik | Kemungkinan wajib daftar sebelum dibuka untuk umum | Belum terverifikasi |
| Aturan negara lain, misalnya Tiongkok | Berlaku bila ada pengguna di sana, termasuk soal akses situs | Belum terverifikasi |

Dasar penjelasan 3 generasi: [KUH Perdata Tiongkok Pasal 1048](https://www.chinajusticeobserver.com/law/x/civil-code-of-china-part-v-marriage-and-family-20200528/enchn), [cara menghitung generasi](https://blogs.loc.gov/law/2017/08/how-degrees-of-kinship-are-calculated-under-chinese-law/) dari Library of Congress, dan [risiko kesehatan sepupu satu](https://washington.edu/news/2002/04/03/first-cousins-face-lower-risk-of-having-children-with-genetic-conditions-than-is-widely-perceived) dari University of Washington.

## Asumsi dan pertanyaan terbuka

| Pertanyaan | Penjawab | Dampak |
| --- | --- | --- |
| Siapa 10 orang pertama dari keluarga uji yang ikut uji coba? | Pengelola | Tahap 2 tidak bisa mulai |
| Siapa relawan dan moderator pertama, dan apakah dibayar? | Pengelola | Verifikasi dan laporan menumpuk |
| Kapan batas Rp1 juta per bulan boleh dinaikkan? | Pengelola | Pilihan server dan email |
| 5 marga mana yang dibuka pertama, dan siapa relawan di tiap marga? | Pengelola | Jumlah relawan dan data awal |
| Apakah dasar hukum mencatat kerabat yang belum setuju, menolak, atau menghapus akun dengan nama panggilan sudah cukup? | Konsultan hukum | Batas 1 tahun bisa jadi harus dipersingkat, dan nama panggilan bisa jadi harus dihapus bila orangnya meminta |
