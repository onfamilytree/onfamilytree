# PRD OnFamilyTree

Versi 1.4, 1 Januari 2027. Nama orang di dokumen ini hanya contoh.

OnFamilyTree adalah tempat keluarga mencatat silsilahnya bersama, dan isinya diakui oleh keluarganya sendiri. Setiap marga bisa punya alamat sendiri, misalnya nasution.onfamilytree.com.

| Hal | Isi |
| --- | --- |
| Bentuk | Web yang nyaman di HP dan bisa dipasang di layar utama |
| Bahasa | Indonesia lebih dulu, lalu Inggris, Mandarin, Jerman, Jepang, dan Arab |
| Pemakai pertama | Satu keluarga uji, lalu 5 marga pertama |
| Kode | Terbuka, lisensi AGPL-3.0, di github.com/onfamilytree/onfamilytree |
| Biaya | Paling banyak Rp1 juta per bulan sampai ada keputusan lain |
| Keadaan | Terbuka untuk umum sejak 1 Januari 2027. Pohon, undangan, pengakuan, halaman marga, cerita leluhur, saudara jauh, chat, notifikasi HP, dan enam bahasa sudah dibuat. Jodoh dan akun remaja juga sudah dinyalakan |

## Keputusan yang berlaku

| Hal | Keputusan | Risiko yang dijaga |
| --- | --- | --- |
| Pusat situs | Silsilah keluarga. Saudara jauh dan jodoh adalah manfaat lanjutan dari pohon yang sama | Orang mengira ini aplikasi kencan |
| Halaman marga | Terbuka otomatis setelah 5 orang dari satu keluarga dekat ikut. Dari orang ketiga masuk daftar tunggu (G5, G8, G14) | Satu orang membuka marga dengan keluarga karangan |
| Kerabat yang menolak atau menghapus akun | Tetap ada di pohon dengan nama panggilan, hanya terlihat keluarga dekat, dan tidak bisa dihubungi (B26). Yang belum tersambung ke keluarga hilang seluruhnya (J3) | Aturan data pribadi. Perlu diperiksa konsultan hukum |
| Cerita leluhur | Terbuka untuk umum setelah satu anggota lain setuju (G13) | Cerita palsu dan nama orang hidup ikut terbit |
| Usia | Akun penuh untuk 18 tahun ke atas. Usia 13 sampai 17 memakai akun khusus silsilah dengan izin orang tua. Di bawah 13 hanya dicatat orang tuanya | Aturan data anak |
| Jodoh | Laki-laki dengan perempuan. Saudara dekat disembunyikan, dan yang semarga hanya tampil bila keduanya mau. Pria menikah hanya dengan syarat E12 sampai E15 | Pencari lajang merasa tertipu |
| Janji promosi | “Status lajangnya dikonfirmasi keluarganya sendiri.” Kata “pasti lajang” tidak dipakai | Satu kebohongan merusak kepercayaan |
| Contoh nama | Sebagian besar dari Indonesia, dengan suku yang beragam. Galaksi marga memuat seluruh dunia | Situs terasa hanya untuk satu suku |
| Chat | Terenkripsi. Bila percobaan enkripsinya gagal, chat ditunda dan fitur lain tetap berjalan | Isi pesan terbaca pihak lain |

## 1. Masalah

- **Generasi muda:** banyak yang tidak tahu nama kakek buyutnya, padahal baru tiga generasi.
- **Keluarga besar:** catatan silsilah tersebar di buku, kertas, dan ingatan orang tua. Anak-anaknya merantau, dan yang hafal tinggal sedikit.
- **Marga dan suku:** tidak ada satu tempat bersama untuk melihat siapa saja anggotanya dan bagaimana marga itu tersambung ke marga lain.
- **Orang yang bepergian:** punya saudara jauh di kota lain, misalnya Makassar, tetapi tidak tahu orangnya.
- **Orang lajang:** di aplikasi kencan, siapa saja bisa mengaku belum menikah, dan tidak ada cara mengecek apakah kenalan baru masih saudara.

## 2. Tujuan

**Tujuan akhir:** satu pohon keluarga yang menghubungkan semua orang di dunia. Semua data berada di satu pohon. Halaman marga hanya cara menampilkannya.

Angka di bawah adalah target awal, belum berdasarkan data pengguna. Waktunya dihitung sejak pendaftaran umum dibuka.

1. Minimal 60% pendaftar mengisi tiga nama pertama dalam 7 hari.
2. Lima halaman marga terbuka dalam 90 hari.
3. Setengah dari anggota terverifikasi selesai diverifikasi dalam 7 hari atau kurang sejak permintaan pertamanya.
4. Minimal 30% pendaftar baru datang dari tautan yang dibagikan anggota atau temannya.
5. Setelah saudara jauh dibuka, minimal 20% anggota terverifikasi terhubung dengan satu saudara yang sebelumnya tidak dikenal dalam 90 hari.
6. Setelah jodoh dibuka, laporan “ternyata sudah menikah” yang terbukti di bawah 0,5% dari profil aktif.

## 3. Pengguna dan hak akses

Hak akses diperiksa di server. Menyembunyikan tombol saja tidak cukup.

| Tindakan | Tamu | Anggota | Terverifikasi | Relawan | Moderator |
| --- | --- | --- | --- | --- | --- |
| Lihat halaman marga dan cerita yang tayang | Ya | Ya | Ya | Ya | Ya |
| Kirim ajakan marga | Ya | Ya | Ya | Ya | Ya |
| Isi pohon keluarga sendiri | Tidak | Ya | Ya | Ya, sebagai anggota | Ya, sebagai anggota |
| Lihat nama lengkap orang hidup | Tidak | Kerabat yang sudah setuju | Kerabat yang sudah setuju | Berkas yang ditugaskan | Berkas yang dilaporkan |
| Lihat nama panggilan kerabat yang menolak | Tidak | Keluarga dekatnya | Keluarga dekatnya | Tidak | Berkas yang dilaporkan |
| Ikut membuka halaman marga | Tidak | Marga sendiri, atau marga kerabat dekatnya | Sama | Sama | Sama |
| Menulis dan menyetujui cerita | Tidak | Marga yang diikuti | Marga yang diikuti | Marga yang diikuti | Semua, untuk memeriksa laporan |
| Mengakui anggota lain | Tidak | Tidak | Kerabat yang memenuhi syarat | Bukan keluarga intinya | Tidak |
| Pakai jodoh, chat, dan saudara jauh | Tidak | Tidak | Ya, bila syaratnya terpenuhi | Ya, sebagai anggota | Tidak |
| Bekukan akun | Tidak | Tidak | Tidak | Tidak | Ya |

Admin mengangkat relawan, moderator, dan peneliti, serta mengatur isi situs. Admin tidak bisa membaca chat. Petugas hanya bisa membuka berkas dengan alasan yang tercatat.

## 4. Cakupan

**Dibuka lebih dulu:** silsilah, undangan, pengakuan keluarga, halaman marga, cerita leluhur, ajakan, tulisan budaya, moderasi, dan kendali privasi.

**Menyusul:** enam bahasa, akun remaja, galaksi, peta, saudara jauh, chat, status lajang, dan jodoh.

**Tidak dibuat di versi ini:**

- Aplikasi App Store dan Play Store: web lebih cepat diuji dan diubah.
- Tes DNA dan pembayaran: menambah risiko dan biaya sebelum manfaat utama terbukti.
- Pemeriksaan izin poligami dari pengadilan: aplikasi hanya mengingatkan bahwa izin itu diperlukan.
- Lokasi langsung: kota saja sudah cukup dan jauh lebih aman.

## 5. Halaman

Menu setelah masuk: Beranda, Pohon, Marga, Profil. Saudara dan Jodoh ditambahkan saat fiturnya dibuka.

| Halaman | Isi | Tindakan utama |
| --- | --- | --- |
| Halaman depan | Penjelasan, cara kerja, pencarian marga, contoh marga per suku, dan privasi | Mulai dari tiga nama |
| Halaman marga | Hitungan dari 5 sebelum terbuka. Setelah terbuka: angka, cerita leluhur, kota, dan marga yang tersambung | Ikut, atau kirim ajakan |
| Cerita leluhur | Satu cerita dengan sumbernya, di alamat marga itu | Bagikan |
| Beranda | Langkah berikutnya, kemajuan pengakuan, permintaan yang menunggu | Lanjutkan langkah |
| Pohon | Keluarga besar yang bisa dibuka per generasi, pencarian nama, dan jalur ke saudara jauh | Tambah atau undang keluarga |
| Marga (setelah masuk) | Marga sendiri dan marga kerabat dekat, ajakan, dan cerita | Minta halaman margaku |
| Verifikasi | Siapa yang sudah mengakui dan siapa yang bisa diminta | Kirim permintaan |
| Profil | Kode keluarga, pernikahan, unduh data, dan hapus akun | Atur data |
| Tulisan budaya | Artikel tentang marga dan suku, terbuka tanpa akun | Baca |
| Saudara | Peta dan daftar saudara yang mau ditemukan | Kirim permintaan |
| Jodoh | Syarat, calon, permintaan, dan pengaturan, atau daftar tunggu kota | Kirim permintaan kenal |
| Chat | Percakapan yang sudah saling setuju | Kirim, blokir, laporkan |
| Ruang relawan dan moderator | Antrean verifikasi, laporan, dan cerita yang ditahan | Putuskan dengan alasan |

## 6. Fungsi

Hanya fungsi Wajib yang menjadi syarat selesai. Kode yang tidak ada di daftar sudah digabung ke fungsi lain dan tidak dipakai lagi. Keadaan tiap fungsi dicatat di `STATUS.md`.

### A. Akun

A6 sampai A9 khusus akun remaja.

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| A1 | Daftar dan masuk lewat email atau Google | Kode email berlaku 10 menit. Kode salah 5 kali mengunci percobaan 15 menit | Wajib |
| A2 | Batas usia | Akun penuh menolak usia di bawah 18 tahun. Usia 13 sampai 17 diarahkan ke akun remaja, dan di bawah 13 ditolak. Tahun lahir ikut dikonfirmasi keluarga saat verifikasi | Wajib |
| A3 | Hak akses per peran | Membuka alamat atau data milik peran lain menghasilkan “Tidak punya akses” | Wajib |
| A4 | Pilih bahasa | Semua kalimat berubah ke Indonesia, Inggris, Mandarin, Jerman, Jepang, atau Arab tanpa teks yang tertinggal. Bahasa Arab tersusun dari kanan ke kiri | Wajib |
| A5 | Verifikasi nomor HP sebelum jodoh | Satu nomor hanya bisa dipakai satu akun | Diinginkan |
| A6 | Izin orang tua | Anak masuk dengan emailnya sendiri dan menulis kode keluarga orang tuanya. Sebelum disetujui, yang tersimpan hanya nama panggilan, tanggal lahir, dan jenis kelaminnya, dan semuanya dihapus bila 30 hari tidak dijawab. Akun aktif setelah orang tua yang terverifikasi menyetujui dari akunnya. Orang tua bisa menutup akun itu kapan saja | Wajib |
| A7 | Isi akun remaja | Bisa melihat pohon dan cerita keluarganya serta menulis cerita kakek nenek, yang tampil setelah disetujui orang tua. Jodoh, chat, connect, peta, dan sponsor tidak tersedia, termasuk bila alamatnya dibuka langsung | Wajib |
| A8 | Remaja tidak bisa ditemukan | Akun remaja tidak muncul di pencarian, peta, atau jumlah kota, dan tidak bisa mengakui orang lain | Wajib |
| A9 | Pindah ke akun penuh | Saat berusia 18 tahun, pemilik akun memberi persetujuan baru atas namanya sendiri. Jodoh dan peta tetap mati sampai ia menyalakannya | Wajib |
| A10 | Foto profil | Foto boleh dilewati saat mendaftar. Bila masih kosong, pengingat tampil sebelum permintaan verifikasi pertama. File yang bukan gambar atau lebih dari 5 MB ditolak dengan alasan | Wajib |
| A11 | Pulihkan akun saat email hilang | Email diganti setelah 2 kerabat terverifikasi atau 1 moderator mengonfirmasi. Email lama diberi tahu, dan perubahan berlaku setelah 72 jam | Wajib |

### B. Silsilah

B26 berlaku untuk orang yang menolak undangan, tidak menjawab, atau menghapus akunnya.

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| B1 | Tambah orang tua, pasangan, dan anak | Orang baru langsung tersambung di pohon dengan hubungan yang benar | Wajib |
| B2 | Nama dalam beberapa bentuk | Selain nama lengkap dan gelar, satu orang bisa punya sampai 8 nama lain: panggilan, Mandarin, adat, baptis, nama lama, atau aksara lain. Mencari salah satunya menemukan orang yang sama | Wajib |
| B3 | Undang kerabat hidup | Kerabat menerima tautan dan bisa setuju atau menolak tanpa membuat akun | Wajib |
| B4 | Kerabat belum menjawab | Sejak undangan dikirim, nama lengkapnya tidak tampil ke siapa pun, termasuk pengundang. Keluarga dekat melihat nama panggilannya, dan kerabat lain melihat “Belum ditampilkan”. Tampilannya sama saat menunggu, menolak, atau lewat waktu. Undangan diingatkan pada hari ke-30, 180, dan 330. Hari ke-366, atau saat ia menolak, nama lengkap, tahun lahir, marga, dan kotanya terhapus | Wajib |
| B5 | Catat kerabat yang sudah wafat | Nama tampil di pohon, dan kerabat terverifikasi lain bisa mengajukan koreksi | Wajib |
| B6 | Catat anak di bawah umur | Anak itu tampil di silsilah untuk semua kerabat yang pohonnya tersambung. Keluarga dekat melihat nama depannya saja, tanpa tahun lahir dan foto. Kerabat jauh melihat “Belum ditampilkan”. Isi lengkapnya hanya untuk orang tua dan pencatatnya. Anak itu tidak pernah muncul di jodoh, pencarian, peta, dan halaman publik | Wajib |
| B7 | Anak kandung, tiri, dan angkat | Ketiganya tampil sama. Jenis hubungan hanya terlihat oleh orang itu dan orang tuanya. Untuk orang wafat, pencatatnya juga melihatnya | Wajib |
| B8 | Satu orang tua saja | Pohon tersimpan tanpa peringatan dan tanpa tanda khusus | Wajib |
| B9 | Deteksi orang ganda | Dua orang dengan minimal 2 kecocokan dari tahun lahir, nama pasangan, dan nama anak memunculkan saran “Mungkin orang yang sama”, walau namanya beda bahasa. Sistem tidak pernah menggabungkan sendiri | Wajib |
| B10 | Gabung dua pohon | Hanya terjadi setelah dua anggota terverifikasi dari tiap cabang setuju. Semua nama tetap tersimpan. Bisa dipisahkan lagi kapan saja tanpa data yang hilang | Wajib |
| B11 | Tampilan pohon | Pohon 500 orang terbuka dalam 3 detik di HP menengah dengan jaringan 4G | Wajib |
| B12 | Nomor generasi | Nomor generasi tidak tampil di pohon, karena tiap keluarga bisa mulai menghitung dari leluhur yang berbeda. Saat satu orang dipilih, tampil “Generasi ke-25 menurut catatan”. Nomornya dihitung dari nomor yang tertulis di batu nisan atau buku, ke keturunannya, ke garis ayah di atasnya, dan ke cabang saudaranya. Tanpa catatan, tidak ada nomor. Saudara kandung tampil dari kiri ke kanan menurut tahun lahir | Wajib |
| B13 | Tolak data mustahil | Anak lahir sebelum orang tua, atau orang menjadi leluhur dirinya sendiri, tidak bisa disimpan | Wajib |
| B14 | Riwayat perubahan | Setiap perubahan mencatat siapa, kapan, isi lama dan baru, dan bisa dikembalikan | Wajib |
| B15 | Impor file silsilah GEDCOM | File contoh 200 orang masuk tanpa hubungan yang hilang | Nanti |
| B16 | Data yang diisi | Wajib: nama, jenis kelamin, orang tua, dan hidup atau wafat. Tahun lahir disarankan. Pilihan: tanggal lahir, kota, pasangan, foto, cerita, serta tahun wafat dan makam. NIK, alamat lengkap, dan nomor HP publik tidak punya kolom | Wajib |
| B17 | Profil kenangan | Setelah 3 kerabat terverifikasi mengonfirmasi wafat, akun keluar dari jodoh dan peta, chat ditutup, dan cerita tetap ada. Pemilik akun yang masih hidup bisa membatalkan dengan masuk. Pengurus profil bisa ditunjuk lebih dulu | Wajib |
| B18 | Lihat keluarga siapa pun di pohon | Satu orang berada di tengah dengan orang tua, kakek nenek, saudara, pasangan, dan anaknya. Memilih “Lihat keluarga Hendra” memindahkan Hendra ke tengah dan menampilkan semua anak serta saudaranya, sesuai izin B4 | Wajib |
| B19 | Tambah saudara | Saudara kandung, seayah, dan seibu bisa ditambahkan. Saudara seayah hanya tersambung ke ayah | Wajib |
| B20 | Dua orang mengubah bersamaan | Simpanan yang memakai versi lama ditolak. Layar menampilkan kedua isian, dan tidak ada isian yang hilang | Wajib |
| B21 | Siapa boleh mengubah | Orang hidup yang punya akun hanya diubah oleh dirinya. Orang wafat diubah oleh anak, pasangan, saudara, atau cucunya yang terverifikasi. Kerabat lain hanya bisa mengusulkan | Wajib |
| B22 | Pohon keluarga besar | “Naik satu generasi” membuka leluhur berikutnya beserta semua keturunannya, tanpa batas jumlah generasi. Tidak ada nama yang bertumpuk. Pohon bisa digeser, diperbesar, dan ditutup lagi per generasi | Wajib |
| B23 | Jalur ke saudara jauh | Memilih seseorang menyalakan garis dari pengguna ke leluhur bersama lalu ke orang itu, dengan sebutan dan jumlah langkahnya. Contoh: “Kakek kalian bersaudara. Jaraknya 6 langkah”. Orang yang belum setuju tampil dengan nama panggilan untuk keluarga dekatnya, dan “Belum ditampilkan” untuk yang lain | Wajib |
| B24 | Cari nama di pohon | Memilih hasil membuka generasi yang diperlukan dan memusatkan pohon ke orang itu. Nama orang yang belum setuju tidak muncul di hasil | Wajib |
| B25 | Kode keluarga | Setiap akun punya satu kode 8 huruf dan angka yang tidak pernah sama, misalnya 4H7K-9Q2M. Kode dipakai untuk menunjuk pasangan atau kerabat yang tepat. Sebelum memilih, pengguna melihat nama, tahun lahir, kota, dan orang tuanya. Percobaan ke-21 dalam satu jam ditolak | Wajib |
| B27 | Cara baca Latin | Nama beraksara Mandarin tampil dengan cara bacanya di bawahnya, misalnya 文福 dengan “Wen Fu”. Keluarga bisa menggantinya dengan ejaan sendiri, misalnya ejaan Hakka. Mengetik “wen fu” atau “wenfu” menemukan orangnya | Wajib |
| B28 | Nama yang mirip | Dua orang dengan nama atau bunyi yang sama tetap dua orang. Mencari 陈 menemukan 陳 dan sebaliknya. Hasil pencarian menampilkan hubungan, tahun lahir, dan nama ayahnya. Penggabungan hanya disarankan bila minimal dua hal cocok: tahun lahir, pasangan, atau anak, dan baru terjadi setelah keluarga setuju (B10) | Wajib |
| B29 | Pohon per generasi | Pohon terbuka sebagai satu baris per generasi: leluhur langsung di kiri, saudaranya di kanan. Keturunan saudara dilipat dengan jumlah orangnya, misalnya +26, dan terbuka saat ditekan. Mencari nama membuka semua lipatan sampai orangnya terlihat. Garis ibu bisa dibuka dari baris ayah. Tidak ada gulir ke samping di HP. Bagan bergaris tetap tersedia, selebar layar, dan pilihan terakhir diingat | Wajib |
| B30 | Panel orang | Di layar lebar, data orang yang dipilih dan isian tambah kerabat ada di panel samping tanpa menutupi pohon. Di HP panelnya di bawah. Anak dan saudara bisa diisi beruntun dengan “Simpan dan tambah lagi” | Wajib |
| B31 | Empat cara melihat pohon | Tombol di atas pohon: Per generasi, Bagan, Mendatar, dan Langit. Mendatar menyusun generasi ke kanan dan saudara ke bawah. Langit menaruh leluhur di tengah dan keturunannya melingkar, garis langsung pengguna berwarna kuning. Keduanya menampilkan semua keturunan satu leluhur, lengkap dengan pasangannya, dan bisa naik satu generasi setiap kali. Menekan nama di keempat tampilan membuka panel yang sama, mencari nama menggulir ke orangnya, dan pilihan terakhir diingat | Wajib |
| B32 | Nyaman di HP | Di layar 320 sampai 430 piksel tidak ada halaman yang bergeser ke samping. Menu bawah berisi empat halaman utama berikon dan Menu untuk sisanya. Semua tombol di panel nama terlihat tanpa menggeser. Mencubit bagan hanya memperbesar bagannya. Isian berhuruf 16 piksel supaya HP tidak memperbesar halaman sendiri | Wajib |
| B26 | Kerabat yang menolak atau menghapus akun tetap ada di pohon | Yang tampil hanya nama panggilan, hubungan, dan “belum terverifikasi”. Yang melihatnya hanya orang tua, kakek nenek, anak, cucu, saudara, paman, bibi, keponakan, sepupu, dan pasangan. Ia bisa memilih nama panggilannya saat menolak atau menghapus akun. Namanya tidak muncul di pencarian, peta, jodoh, halaman marga, dan unduhan, dan tidak ada yang bisa menghubunginya atau mendapat kabar tentangnya lewat aplikasi. Anak di bawah 18 tahun tidak bisa diundang | Wajib |

### C. Verifikasi

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| C1 | Syarat pengakuan | Status berubah menjadi terverifikasi tepat saat aturan bab 8 terpenuhi | Wajib |
| C2 | Siapa yang boleh mengakui | Hanya kerabat terverifikasi yang segenerasi atau satu generasi di atas. Yang lain ditolak dengan alasan | Wajib |
| C3 | Relawan sebagai pengganti | Relawan hanya mengisi kekurangan sesuai bab 8, dan ditolak bila orang itu keluarga intinya | Wajib |
| C4 | Cari kerabat yang sudah terdaftar | Pencarian mencakup keluarga ayah dan keluarga ibu, kerabat terdekat di urutan atas. Contoh: Budi Nasution dengan ibu bermarga Lubis menemukan ibunya di marga Lubis | Wajib |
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
| C17 | Ajakan kerabat lewat tautan | Pengguna memilih hubungannya (ayah, ibu, anak, atau saudara kandung), lalu menyalin ajakan atau mengirimnya lewat WhatsApp. Penerima yang belum punya akun mendaftar dulu. Yang sudah punya akun langsung melihat tombol Terima. Setelah itu pengajak memastikan orangnya di Beranda, dan barulah kedua pohon tersambung. Tautan yang jatuh ke orang lain tidak membuka pohon siapa pun | Wajib |
| C18 | Ajak dan sambungkan sepupu | Pengajak memilih kakek, nenek, atau buyut yang sama, atau “Belum tahu, sambungkan nanti”. Sepupunya memilih orang tua atau kakek neneknya yang bersaudara dengan pihak pengajak. Pengajak memastikan, dan bisa menunjuk kalau orang itu sudah tercatat di pohonnya supaya tidak ganda. Sesudah itu kedua pohon menyatu di leluhur yang sama. Sepupu yang belum tahu leluhurnya tetap tercatat dan bisa disambungkan kapan saja. Orang yang punya akun sendiri tidak dipindahkan oleh orang lain | Wajib |

### D. Status nikah

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| D1 | Catat menikah | Pasangan dipilih lewat kode keluarga (B25), bukan nama. Status resmi setelah ia mengonfirmasi dari akunnya sendiri. Pasangan tanpa akun menerima tautan undangan | Wajib |
| D2 | Konfirmasi lajang | Butuh 2 kerabat terverifikasi. Pertanyaannya netral, tanpa menyebut jodoh | Wajib |
| D3 | Masa berlaku lajang | Hari ke-181 profil jodoh berhenti sampai dikonfirmasi ulang | Wajib |
| D4 | Cerai dengan dua konfirmasi | Status berubah setelah kedua pihak mengonfirmasi | Wajib |
| D5 | Cerai saat satu pihak tidak menjawab | Setelah 30 hari tanpa jawaban, peminta bisa bertanya ke kerabat dekat yang terverifikasi dari kedua pihak. Dua jawaban “sudah berakhir” mengubah status, dan satu jawaban “belum” menghentikan permintaannya. Tidak ada akta yang diminta atau disimpan | Wajib |
| D6 | Pasangan wafat | Status berubah setelah kerabat dekat mengonfirmasi. Tidak ada akta yang diminta atau disimpan | Wajib |
| D7 | Laporan “dia sudah menikah” | Profil jodoh langsung disembunyikan sampai moderator memutuskan | Wajib |
| D8 | Lebih dari satu pernikahan aktif | Bisa dicatat setelah semua pasangan mengonfirmasi. Jodoh hanya terbuka lewat syarat E12 | Wajib |

### E. Jodoh

E12 sampai E15 khusus pria yang sudah menikah. Yang sengaja tidak dipakai: geser kiri atau kanan, jumlah orang yang menyukai, bayaran supaya tampil di atas, dan tanda terakhir aktif.

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| E1 | Syarat masuk | Hanya terbuka bila terverifikasi, syarat pohon bab 8 terpenuhi, dan lajang terkonfirmasi atau memenuhi E12 | Wajib |
| E2 | Nyalakan dan matikan | Awalnya mati. Setelah dimatikan, profil hilang dari pencarian dalam 1 menit | Wajib |
| E3 | Terlihat sesama pencari saja | Orang yang tidak mengaktifkan jodoh, termasuk keluarga, tidak bisa melihat siapa yang aktif | Wajib |
| E4 | Isi profil terbatas | Tampil nama panggilan, umur, kota, marga, foto, dan cerita singkat. Pohon dan tanggal lahir lengkap tidak tampil | Wajib |
| E5 | Sembunyikan yang masih saudara | Saudara dekat menurut bab 8 tidak pernah saling tampil, dan alasannya tidak disebut | Wajib |
| E6 | Pilihan semarga | Awalnya mati. Dua orang semarga saling tampil hanya bila keduanya menyalakan, dan batas saudara di bab 8 tetap berlaku. Semarga ditentukan dari hurufnya (G16). Bila hurufnya belum diketahui, orangnya tampil dengan tulisan “Mungkin semarga” | Wajib |
| E7 | Keterangan pengecekan | Saudara jauh menampilkan hubungannya dan tombol “Kenapa ini penting?” berisi penjelasan 3 generasi. Selain itu tampil “Tidak ditemukan hubungan keluarga dari data yang tercatat”, tanpa menyebut bagian yang kosong | Wajib |
| E8 | Permintaan kenal | Chat baru terbuka setelah dua pihak setuju. Batas 10 permintaan per hari | Wajib |
| E9 | Chat teks | Pesan sampai dalam 2 detik. Saat koneksi putus, pesan menunggu lalu terkirim sekali | Wajib |
| E10 | Blokir | Keduanya langsung tidak saling terlihat di jodoh, peta, pencarian, dan chat | Wajib |
| E11 | Daftar tunggu kota | Sebelum ambang bab 8 tercapai, pengguna melihat kemajuan kotanya, bukan halaman kosong | Wajib |
| E12 | Syarat poligami | Terbuka hanya bila pria menjawab “Ya” pada “Apakah agama Anda mengizinkan poligami?” dan semua istrinya mengonfirmasi. Nama agama tidak ditanyakan. Layar mengingatkan bahwa menikah lagi perlu izin pengadilan | Wajib |
| E13 | Konfirmasi istri | Istri menjawab dari akunnya sendiri yang terverifikasi. Persetujuan berlaku 180 hari dan bisa dicabut kapan saja, lalu profil hilang dalam 1 menit. Suami hanya melihat “Syarat belum terpenuhi” | Wajib |
| E14 | Tanda “Sudah menikah” | Tampil di hasil pencarian, profil, permintaan kenal, dan bagian atas chat. Pemilik profil tidak bisa menyembunyikannya | Wajib |
| E15 | Pilihan pencari | Profil yang sudah menikah hanya tampil ke orang yang menyalakan “Bersedia melihat yang sudah menikah”. Awalnya mati | Wajib |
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

### F. Saudara jauh dan peta

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| F1 | Peta dunia | Angka per kota mengikuti pembulatan bab 8 | Wajib |
| F2 | Mau ditemukan | Awalnya mati. Hanya yang menyalakan yang muncul saat kota diklik | Wajib |
| F3 | Penjelasan hubungan | Tampil kalimat seperti “Kakek kalian bersaudara” tanpa membuka nama kerabat lain | Wajib |
| F4 | Connect | Kontak dan chat terbuka hanya setelah diterima. Permintaan yang ditolak tidak bisa dikirim ulang selama 90 hari | Wajib |
| F5 | Kota saja | Alamat dan koordinat orang tidak pernah diminta atau dikirim ke layar | Wajib |
| F6 | Rencana perjalanan | Memilih kota dan tanggal menampilkan saudara di sana yang mau ditemukan | Diinginkan |
| F7 | Semua orang boleh berteman | Anggota terverifikasi bisa mengirim permintaan berteman ke siapa pun yang bersedia ditemukan, termasuk saudara dekat. Hubungannya diberitahukan, misalnya “Kalian sepupu”. Batas saudara di bab 8 hanya berlaku di jodoh | Wajib |

### G. Marga

Halaman marga dan ajakan lewat teman adalah cara utama situs ini menyebar.

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| G1 | Alamat per marga | nasution.onfamilytree.com dan wowor.onfamilytree.com membuka marga yang benar dengan HTTPS. Marga yang belum diminta tetap punya halaman di onfamilytree.com/marga/ | Wajib |
| G2 | Ejaan yang berhubungan | Setiap ejaan memakai alamatnya sendiri, misalnya lim. dan liem.onfamilytree.com. Bila keduanya marga yang sama, kedua halaman saling menautkan. Ejaan asli orangnya tidak pernah diganti | Wajib |
| G3 | Angka dan sebaran | Jumlah terdaftar, terverifikasi, dan sebaran per kota sama dengan data setelah pembulatan bab 8. Dihitung ulang saat ada yang ikut dan setiap malam | Wajib |
| G4 | Sejarah marga | Penjelasan umum tentang marga, dengan sumber dan riwayat suntingan. Ditulis relawan atau peneliti (G11) | Diinginkan |
| G5 | Minta halaman marga | Anggota meminta marganya sendiri, tanpa menunggu admin. Halamannya langsung menghitung 1 dari 5. Orang yang marganya berbeda bisa ikut setelah kerabat dekatnya yang bermarga itu ikut lebih dulu | Wajib |
| G6 | Isi halaman marga | Urutannya: angka, cerita leluhur, foto lama, kota, cabang, marga yang tersambung, dan ajakan. Bagian yang belum punya isi tidak tampil, kecuali ajakan menulis cerita | Wajib |
| G7 | Foto di cerita | Foto lama tampil dengan keterangan dan sumber. Foto orang hidup baru tampil setelah orangnya setuju | Wajib |
| G8 | Terbuka otomatis di orang kelima | Halaman terbuka saat 5 orang dari satu keluarga dekat ikut dari akunnya masing-masing (bab 8). Semua yang ikut menerima email. Orang dari keluarga lain tidak menambah hitungan | Wajib |
| G9 | Halaman cabang keluarga | Di bawah halaman marga ada cabang, misalnya “Keluarga Hasan, Padang Sidempuan”. Hanya anggota terverifikasi dari cabang itu yang bisa menulis ceritanya | Diinginkan |
| G10 | Cabang yang ternyata terhubung | Setelah dua pohon digabung lewat B10, kedua halaman cabang saling menautkan dan menampilkan leluhur bersamanya. Cerita masing-masing tetap utuh | Diinginkan |
| G11 | Peran peneliti | Peneliti yang diangkat admin bisa menyunting sejarah marga dengan sumber wajib diisi. Ia tidak bisa membuka data orang hidup atau mengubah cerita keluarga | Diinginkan |
| G13 | Cerita leluhur | Siapa pun yang ikut di marga itu bisa menulis cerita, dan sumbernya wajib diisi. Cerita tayang untuk umum setelah halaman marga terbuka dan satu orang lain yang ikut menyetujuinya. Nama lengkap kerabat hidup di pohon penulis ditolak. Cerita yang dilaporkan langsung disembunyikan sampai moderator memeriksanya | Wajib |
| G14 | Daftar tunggu | Dari orang ketiga, halaman marga menampilkan “Masuk daftar tunggu” dan jumlah yang masih kurang dari satu keluarga | Wajib |
| G16 | Huruf marga | Saat mengetik ejaan marga Tionghoa, misalnya Wu, muncul pilihan 吳, 伍, 武, 鄔, 巫, dan “Belum tahu”, masing-masing dengan ejaan lain yang sering dipakai. 张 dan 張 dianggap satu marga, dan tulisan asli keluarganya tetap. Huruf sederhana yang bisa berasal dari dua huruf, misalnya 钟, ditanyakan dan tidak ditebak. Marga yang hanya ditulis Mandarin tetap mendapat alamat Latin | Wajib |
| G15 | Ajak teman yang semarga | Setiap halaman marga punya teks ajakan berisi nama marga, sisa orang yang dibutuhkan, dan tautannya. Bisa disalin atau dikirim lewat WhatsApp oleh siapa pun, termasuk yang marganya berbeda dan belum punya akun | Wajib |
| G17 | Titik temu keluarga semarga | Anggota memilih menampilkan keluarganya di bawah marganya, dengan nama leluhur teratas yang sudah wafat, jumlah generasi, kampung asal, kota, dan huruf generasi. Keluarga lain hanya terbuka untuk keluarga yang juga ikut. Yang belum ikut hanya melihat jumlahnya. Nama orang hidup tidak pernah dikirim server. Keluarga dikelompokkan menurut huruf marga (G16), jadi 張 dan 章 tidak bercampur. Garis putus-putus berarti semarga saja: tidak dihitung kerabat, tidak bisa saling mengakui, dan tidak melihat pohon satu sama lain. Siapa pun di keluarga itu bisa menghentikannya. Akun remaja tidak punya bagian ini | Wajib |
| G18 | Petunjuk satu leluhur | Muncul “Mungkin satu leluhur” kalau ada nama orang wafat yang sama, atau kampung asal dan huruf generasi sama-sama cocok. Alasannya selalu ditulis. Nama Han dibandingkan tanpa huruf marga, dalam tulisan sederhana maupun tradisional. Nama satu kata hanya dihitung kalau tahunnya juga cocok, dan beda tahun lebih dari 5 membatalkan. Huruf generasi perlu tiga huruf berurutan. Penghubung keluarga lain dikabari saat petunjuknya kuat | Wajib |
| G19 | Sambung lewat leluhur yang sama | Kedua keluarga bisa mengobrol setelah ajakan diterima. Salah satu menunjuk leluhur yang sama, lalu pohon menyatu setelah disetujui seperti B10, dan bisa dipisahkan lagi. Usulan yang dijawab “Bukan” tidak bisa dikirim lagi selama 90 hari. Situs tidak pernah menyatukan pohon sendiri | Wajib |

### H. Cerita dan ajakan lain

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| H1 | Cerita khusus keluarga | Cerita tersimpan di profil dan hanya dilihat kerabat. Berbeda dari G13 yang terbuka untuk umum | Diinginkan |
| H2 | Kartu untuk Threads | Gambar siap bagi tidak memuat nama orang lain | Diinginkan |
| H3 | Rekaman suara kakek nenek | Rekaman 10 menit bisa diputar di HP | Nanti |
| H4 | Kalender keluarga | Ulang tahun, hari peringatan, dan hari besar pilihan keluarga itu muncul di tanggal yang benar | Nanti |
| H5 | Medali generasi | Keluarga mendapat medali saat garis leluhurnya mencapai 3, 5, 7, 10, 15, dan 20 generasi menurut hitungan bab 8. Di atas 20, medalinya bertambah setiap 5 generasi. Beranda menampilkan medali tertinggi dan berapa generasi lagi ke medali berikutnya | Nanti |
| H6 | Membenarkan leluhur | Kerabat terverifikasi melihat tombol “Benar, ini leluhur kita” di profil leluhur yang wafat. Pencatatnya tidak bisa membenarkan catatannya sendiri. Tanpa pembenaran, leluhur itu tetap ada di pohon tetapi tidak dihitung untuk medali | Nanti |
| H7 | Medali mengikuti data | Bila satu leluhur di garis itu dihapus atau pembenarannya dicabut, hitungan dan medalinya turun pada pembukaan halaman berikutnya | Nanti |
| H8 | Membagikan medali | Gambar siap bagi hanya memuat nama marga dan jumlah generasi, misalnya “Keluarga Nasution, 7 generasi tercatat”. Tidak ada nama orang | Nanti |
| H9 | Tanpa peringkat | Medali hanya terlihat anggota pohon itu, kecuali dibagikan sendiri (H8). Tidak ada halaman yang mengurutkan keluarga atau marga menurut jumlah generasi | Nanti |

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
| J4 | Sembunyi dari orang tertentu | Bisa dipilih untuk kerabat tertentu atau semua orang. Mereka tidak bisa menemukan akun, kota, atau statusnya, tidak bisa menghubunginya, dan tidak mendapat tanda bahwa mereka disembunyikan. Pilihan ini juga ditawarkan di halaman undangan | Wajib |
| J5 | Penanganan kebocoran | Simulasi menghasilkan daftar orang terdampak dan draf pemberitahuan dalam 24 jam | Wajib |
| J6 | Minta dihapus tanpa akun | Orang yang dicatat orang lain bisa meminta datanya dihapus tanpa membuat akun. Ia mendapat nomor permintaan, dan permintaan selesai paling lambat 3 x 24 jam setelah identitas dicek. Nama panggilannya mengikuti B26 | Wajib |
| J7 | Hapus sampai riwayat dan cadangan | Setelah data dihapus, namanya tidak ada lagi di riwayat perubahan dan catatan petugas. Saat cadangan lama dipulihkan, daftar hapus dijalankan sebelum aplikasi dibuka. Kebijakan privasi menyebut cadangan hilang setelah 30 hari | Wajib |
| J8 | Catatan pemrosesan data | Setiap jenis data punya tujuan, dasar hukum, lama simpan, dan penerimanya. Kolom baru tanpa catatan ini gagal di pemeriksaan otomatis | Wajib |

### K. Keamanan chat

Berlaku untuk chat jodoh dan chat saudara.

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| K1 | Enkripsi ujung ke ujung | Isi pesan di server tidak bisa dibaca, termasuk oleh admin. Hanya perangkat kedua orang itu yang bisa membukanya. Layar menjelaskan bahwa perlindungan ini bergantung pada kode situs yang asli | Wajib |
| K2 | Tautan ditahan di chat jodoh | Selama 7 hari pertama sejak saling setuju, pesan berisi tautan tidak bisa dikirim, dan pengirim melihat alasannya | Wajib |
| K3 | Tautan tidak langsung bisa diklik | Setelah 7 hari, dan di chat saudara, tautan tampil tertutup. Membukanya menampilkan nama situs dan peringatan “Hati-hati, jangan asal klik” | Wajib |
| K4 | Peringatan penipuan di HP | Kata seperti kode OTP, transfer, nomor rekening, dan investasi memunculkan peringatan ke penerima. Isi pesan tidak dikirim ke server | Wajib |
| K5 | Laporkan pesan | Pelapor memilih pesan yang ingin dikirim. Moderator hanya melihat pesan pilihan itu | Wajib |
| K6 | Pindah atau hilang HP | Riwayat chat kembali dengan kode pemulihan milik pengguna. Tanpa kode, riwayat hilang dan petugas tidak bisa memulihkannya | Wajib |
| K7 | Tips aman bertemu | Tampil saat chat jodoh atau saudara pertama kali terbuka, dan bisa dibuka lagi dari menu chat: bertemu di tempat umum, beri tahu orang terdekat, jangan mengirim uang | Wajib |
| K8 | Periksa lagi di perangkat penerima | Tautan yang dikirim dari aplikasi yang diubah dalam 7 hari pertama tetap tidak tampil di penerima | Wajib |
| K9 | Bukti pesan dan perangkat baru | Laporan dengan pesan yang diubah pelapor bertanda “Belum bisa dipastikan”. Lawan bicara diberi tahu saat perangkat baru dipakai di akun itu | Wajib |

### L. Sponsor dan iklan

Belum dikerjakan sampai fungsi Wajib selesai.

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| L1 | Tempat sponsor | Sponsor tampil di halaman marga, peta, dan beranda dengan tulisan “Sponsor”. Chat, pohon keluarga, verifikasi, dan halaman orang wafat tidak pernah memuat iklan | Nanti |
| L2 | Iklan tanpa data pribadi | Iklan dipilih dari kota dan halaman saja. Pemeriksaan jaringan menunjukkan nama, marga, status nikah, dan aktivitas jodoh tidak terkirim ke pengiklan | Nanti |
| L3 | Persetujuan sponsor | Admin menyetujui setiap sponsor sebelum tampil. Judi, pinjaman online, dan investasi ditolak | Nanti |

### M. Halaman publik

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| M1 | Galaksi marga | Marga dari seluruh dunia tampil sebagai titik yang bisa digeser dan dipilih, dengan Dunia di tengah. Daftar yang tampil diatur admin | Wajib |
| M3 | Cari marga | Mengetik marga membuka halamannya, juga bila belum ada yang meminta. Ejaan yang berhubungan (G2) ikut ditawarkan | Wajib |
| M4 | Artikel budaya dan sejarah | Semua artikel terbuka penuh tanpa akun dan bisa ditemukan mesin pencari. Setiap artikel mencantumkan sumber dan pemeriksanya | Wajib |
| M5 | Batas data publik | Tanpa akun terlihat: jumlah anggota yang dibulatkan, generasi, kota, marga yang tersambung, dan cerita leluhur wafat. Nama orang hidup tidak pernah dikirim server, bukan hanya diburamkan | Wajib |
| M6 | Ganti bahasa di tempat | Bahasa dipilih dari satu menu. Keenam bahasa di A4 mengubah seluruh halaman tanpa memuat ulang, dan pilihan diingat. Bahasa lain bisa ditambah, dan bagian yang belum diterjemahkan tampil dalam bahasa Inggris. Bahasa Arab tersusun dari kanan ke kiri | Wajib |
| M7 | Gerakan jaring | Jaring bergerak pelan terus. Ada tombol berhenti, dan jaring diam bila perangkat meminta gerakan dikurangi | Wajib |
| M8 | Halaman depan | onfamilytree.com menjelaskan cara kerja, alamat marga, dan privasi tanpa perlu akun. Orang yang sudah masuk langsung menuju berandanya, dan menekan logo membuka halaman depan lagi | Wajib |
| M9 | Jaring mulai dari marga | Di alamat marga, jaring dimulai dari marga itu. Cabang keluarga mengelilinginya, lalu marga yang tersambung lewat pernikahan | Wajib |
| M10 | Alamat marga tidak pernah kosong | Membuka marga yang belum terbuka menampilkan hitungan dari 5, cara ikut, dan ajakan (G15), bukan halaman galat | Wajib |
| M13 | Satu ejaan untuk beberapa marga | Alamatnya tetap satu, misalnya wu.onfamilytree.com. Halamannya menyebut semua marga yang memakai ejaan itu. Setelah terbuka dan anggotanya lebih dari satu marga, pengunjung memilih hurufnya untuk melihat angka dan cerita marga itu saja | Wajib |
| M14 | Pencarian di pusat galaksi | Kotak pencarian berada di tengah saat galaksi dibuka, lalu pindah ke atas setelah satu marga dipilih | Diinginkan |
| M16 | Pratinjau tautan | Tautan yang dibagikan ke WhatsApp dan Threads menampilkan judul sesuai halaman, marga, atau ceritanya, tanpa nama orang hidup | Wajib |
| M17 | Alamat tiap halaman | Setiap halaman dan tulisan punya alamat sendiri, dan tombol kembali di browser menuju halaman sebelumnya | Wajib |
| M18 | Laporan donasi | Pemasukan dan pengeluaran per bulan tampil di halaman Dukung kami. Tombol donasi bisa dinyalakan dan dimatikan admin | Diinginkan |
| M21 | Halaman tentang proyek | Memuat tujuan proyek dan tautan ke kodenya di GitHub, tanpa menyebut pembuat, keluarga asal, atau kota asal. Bisa dibuka dari bagian bawah setiap halaman | Wajib |
| M22 | Isi situs bisa diubah tanpa kode | Admin bisa menambah, mengubah, mengurutkan, dan menyembunyikan tulisan, marga, kalimat, terjemahan, dan cerita fitur. Kategori muncul sendiri saat ada isinya dan hilang saat kosong. Setiap perubahan tercatat dan bisa dikembalikan | Wajib |
| M23 | Tombol kembali | Semua halaman selain halaman depan punya tombol kembali di kiri atas yang menuju halaman sebelumnya. Bila pengunjung datang langsung dari tautan luar, tombol itu menuju halaman depan | Wajib |
| M24 | Pilihan bahasa ikut antar alamat | Memilih bahasa Jepang di onfamilytree.com lalu membuka nasution.onfamilytree.com tetap menampilkan bahasa Jepang | Wajib |
| M25 | Sesi hanya di alamat utama | Permintaan ke alamat marga tidak pernah memuat sesi login. Nama seperti admin, api, www, mail, dan masuk ditolak sebagai alamat marga | Wajib |
| M26 | Contoh marga dari Indonesia | Halaman depan menampilkan contoh marga dari berbagai suku. Sebagian besar dari Indonesia, dan Tionghoa mendapat porsi yang wajar. Daftarnya diperiksa orang dari tiap suku sebelum pendaftaran umum | Wajib |
| M28 | Jumlah kerabat | Halaman depan menampilkan jumlah kerabat tercatat dan terverifikasi setelah ada 100 yang tercatat, dibulatkan ke bawah ke kelipatan 5 | Wajib |
| M29 | Hitungan pengunjung | Halaman petugas milik admin menampilkan pengunjung dan halaman dibuka per hari untuk 7, 30, atau 90 hari, lalu negara, kota, asal kunjungan, halaman, marga, perangkat, dan bahasa, serta jumlah video diputar dan akun baru. Satu orang dihitung sekali per hari. Alamat internet tidak disimpan, tidak ada kuki, dan tidak ada data yang dikirim ke pihak lain. Kunjungan admin dan robot tidak dihitung. Peran lain tidak bisa membukanya. Tautan dengan tanda `/?dari=whatsapp` tercatat sebagai WhatsApp | Diinginkan |
| M30 | Masuk lewat undangan saat pendaftaran ditutup | Saat admin menutup pendaftaran, orang yang membuka tautan undangan atau ajakan yang sah dari pemilik akun bisa mendaftar dengan email apa pun. Tanpa tautan, emailnya harus didaftarkan dulu. Satu akun bisa membawa paling banyak 30 orang per hari. Tautan dari akun yang dibekukan tidak berlaku | Wajib |
| M31 | Pertanyaan umum | Halaman /faq menjawab cara terverifikasi, akun, pohon, marga, privasi, dan jodoh, dengan gambar. Bagian verifikasi dan siapa yang bisa melihat nama langsung terbuka. Gambarnya ikut berganti bahasa dan terbaca pembaca layar. Angka di dalamnya sama dengan bab 8. Ditautkan dari bagian bawah setiap halaman, Bantuan, dan halaman Verifikasi | Wajib |
| M27 | Video penjelasan | Satu video sekitar 2 menit di halaman depan, dengan suara dan teks sesuai bahasa yang dipilih. Baru dipasang setelah pemilik proyek menyetujuinya. Fitur yang belum ada disebut masih dikerjakan | Wajib |

### N. Paket budaya

| Kode | Fungsi | Lulus jika | Prioritas |
| --- | --- | --- | --- |
| N1 | Aturan garis keluarga per budaya | Anak Minang mengikuti suku ibu, dan anak Batak mengikuti marga ayah, tanpa mengubah data orang tuanya | Wajib |
| N2 | Kolom per budaya | Paket Batak menambah tarombo. Paket Minangkabau menambah suku dan nagari. Paket Tionghoa menambah nama generasi dan kampung asal. Budaya lain tidak melihat kolom itu | Diinginkan |
| N3 | Usulan perubahan paket | Siapa pun bisa mengusulkan. Perubahan baru berlaku setelah penjaga paket dari komunitas itu menyetujui | Diinginkan |
| N4 | Cara menamai cabang | Bawaannya nama leluhur dengan kota sebagai keterangan. Relawan tiap marga bisa memilih cara lain, dan perubahannya hanya berlaku untuk marga itu | Wajib |

### O. Dasar teknis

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

Mencatat keluarga menghasilkan pohon. Dari pohon itu halaman marga terbuka dan anggota terverifikasi. Saudara jauh dan jodoh menyusul dari pohon yang sama.

### Mencatat keluarga

1. Budi Nasution mendaftar, lalu menulis nama ayah dan ibunya. Ibunya bermarga Lubis.
2. Budi menambah kakek, nenek, paman, dan sepupu. Yang belum diketahui dibiarkan kosong.
3. Budi mengundang ibunya lewat tautan. Sejak itu nama lengkap ibunya tidak tampil sampai ibunya setuju.
4. Ibunya membuka tautan, mendaftar, dan tersambung di pohon yang sama.

**Bila ibunya menolak:** nama lengkap dan datanya dihapus. Keluarga dekat tetap melihat nama panggilannya dengan tanda “belum terverifikasi”.

### Membuka halaman marga

1. Budi meminta halaman marga Nasution. Halamannya langsung menghitung 1 dari 5.
2. Ayah, ibu, dan kakaknya ikut dari akun masing-masing. Hitungannya menjadi 4 dari 5, dan marga itu sudah masuk daftar tunggu.
3. Maria Wowor, teman Budi, mengirim ajakan ke Rahmat Nasution. Rahmat ikut, tetapi hitungan keluarga Budi tetap 4 karena mereka bukan keluarga dekat.
4. Sepupu Budi ikut. Halamannya terbuka, dan semua yang ikut menerima email.

### Menerbitkan cerita leluhur

1. Budi menulis cerita kakek buyutnya dan mengisi sumbernya, “Cerita nenek”.
2. Kerabatnya yang ikut di marga itu menerima email, membaca, lalu menyetujui.
3. Cerita tayang di nasution.onfamilytree.com dan bisa dibagikan.

**Bila dilaporkan:** cerita langsung disembunyikan sampai moderator memeriksanya.

### Meminta pengakuan keluarga

1. Budi memilih kerabat yang sudah terverifikasi, lalu mengirim permintaan.
2. Kerabatnya menerima email “Budi butuh bantuan verifikasimu”, masuk, melihat siapa Budi, lalu menjawab.
3. Layar Budi menampilkan jumlah yang sudah mengakui. Setelah syarat bab 8 terpenuhi, Budi terverifikasi.

**Bila tidak dikenal:** Budi tidak melihat siapa yang menolak. Ia bisa meminta kerabat lain, atau banding ke moderator satu kali.

### Bertemu saudara jauh

1. Pengguna membuka peta dan memilih Makassar.
2. Muncul saudara yang mau ditemukan, dengan penjelasan “Kakek kalian bersaudara”.
3. Pengguna mengirim permintaan. Aplikasi menyarankan bertemu di tempat umum.

### Berkenalan lewat jodoh

1. Dua kerabat menjawab pertanyaan netral tentang status nikah.
2. Pengguna menyalakan jodoh dan memilih boleh semarga atau tidak.
3. Sistem membuang saudara dekat, yang diblokir, dan yang statusnya kedaluwarsa.
4. Pengguna mengirim permintaan. Chat terbuka bila diterima.

**Bila dilaporkan sudah menikah:** profilnya disembunyikan saat itu juga. Moderator memutuskan dalam 72 jam.

## 8. Aturan hitungan

Semua angka batas disimpan di satu tempat dalam kode, dengan ujinya, supaya mudah diperiksa dan diubah.

### Pembuka halaman marga

Ambil satu orang yang ikut, lalu hitung kerabat dekatnya yang juga ikut, ditambah dirinya. Ulangi untuk semua orang yang ikut, dan pakai jumlah terbesar. Halaman terbuka saat jumlahnya 5.

- **Kerabat dekat di hitungan ini:** orang tua, anak, saudara kandung atau tiri, paman, bibi, keponakan, dan sepupu.
- Minimal satu di antaranya bermarga itu. Marga yang lain boleh berbeda, misalnya ibu.
- Setiap orang ikut dari akunnya sendiri. Satu akun dihitung satu kali.
- Halaman yang sudah terbuka tetap terbuka walau ada yang keluar.

### Siapa yang melihat nama panggilan

Orang tua, kakek nenek, anak, cucu, saudara, paman, bibi, keponakan, sepupu, dan pasangan. Kerabat lain melihat “Belum ditampilkan”. Orang di luar pohon tidak melihat apa pun.

### Syarat terverifikasi

Kerabat yang memenuhi syarat adalah kerabat terverifikasi, berusia 18 tahun ke atas, dan segenerasi atau satu generasi di atas pemohon. Keluarga ayah dan keluarga ibu sama nilainya.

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

**Patokan 3 generasi.** Diri sendiri dihitung generasi pertama, orang tua kedua, kakek nenek ketiga. Dua orang yang kakek neneknya sama masih dalam 3 generasi. Anak dari pasangan sepupu satu punya tambahan risiko kelainan bawaan sekitar 1,7 sampai 2,8 poin persen, dan kesamaan gen mengecil bila hubungannya makin jauh.

Teks di aplikasi: “Kakek kalian bersaudara. Banyak keluarga memakai patokan 3 generasi, dan hubungan kalian sudah di luar batas itu. Aturan agama dan adat bisa berbeda, jadi bicarakan dengan keluarga. Untuk pertanyaan kesehatan, tanyakan ke dokter.”

### Angka di halaman marga dan peta

Kota tanpa anggota tidak tampil. Aturan ini juga berlaku untuk jumlah terdaftar dan terverifikasi. Isi 1 sampai 4 ditulis “kurang dari 5”. Selebihnya dibulatkan ke bawah ke kelipatan 5. Total dunia memakai angka yang sudah dibulatkan, supaya kota kecil tidak bisa ditebak dari selisihnya.

### Membandingkan marga

Hasilnya satu dari tiga: sama, mungkin, atau beda.

- Kedua hurufnya diketahui: sama bila hurufnya sama setelah disamakan ke tulisan lama, dan beda bila tidak. Ejaan Latinnya tidak ikut dihitung, jadi Zhang 張 dan Thio 張 adalah marga yang sama.
- Salah satu atau kedua hurufnya belum diketahui: mungkin, bila ejaannya bisa milik huruf yang sama. Bila ejaan itu hanya dipakai satu huruf dan ejaan keduanya sama, misalnya Lim dan Lim, hasilnya sama.
- Huruf sederhana yang punya dua asal: mungkin, sampai orangnya memilih.
- Marga selain Tionghoa: sama bila ejaannya sama.

Halaman marga terbuka dari ejaannya, jadi 5 orang di wu.onfamilytree.com membuka halaman untuk semua marga Wu.

### Masa lajang dan pembukaan kota

Konfirmasi lajang berlaku 180 hari. Fitur jodoh di satu kota terbuka saat ada minimal 100 laki-laki dan 100 perempuan lajang yang memenuhi syarat. Profil yang sudah menikah tidak ikut dihitung.

### Medali generasi

Ambil satu anggota terverifikasi sebagai generasi pertama, lalu naik lewat orang tuanya, generasi demi generasi. Garisnya boleh lewat ayah atau ibu, jadi berlaku untuk budaya garis ayah maupun garis ibu. Hitungan keluarga adalah garis terpanjang yang tidak putus di pohonnya.

- Satu generasi dihitung bila namanya terisi dan kebenarannya sudah diakui: orang hidup dengan akun terverifikasi, atau orang wafat yang dibenarkan satu kerabat terverifikasi selain pencatatnya (H6).
- Mulai generasi ke-8, sumbernya juga wajib diisi, misalnya buku silsilah atau batu nisan, karena tidak ada lagi kerabat yang mengenal orangnya.
- Hitungan berhenti di generasi pertama yang belum memenuhi syarat. Leluhur di atasnya tidak ikut dihitung.
- Hubungan tiri tidak dihitung. Anak angkat dihitung.
- Angka “generasi ke-” yang ditulis sendiri di profil tidak memberi medali.

Medali dimulai dari 3 karena tiga nama pertama, yaitu diri sendiri, ayah, dan ibu, sudah dua generasi.

### Contoh yang harus cocok

| Kasus | Masukan | Hasil |
| --- | --- | --- |
| Ayah, ibu, anak, kakak, dan adik ikut | 5 kerabat dekat | Halaman marga terbuka |
| Empat dari satu keluarga dan satu orang lain | 4, seluruhnya 5 orang | Belum terbuka, tertulis 4 dari 5 |
| Tiga orang dari tiga keluarga | 1, seluruhnya 3 orang | Daftar tunggu, tertulis 1 dari 5 |
| Ibu melihat anaknya yang menolak | Orang tua | Nama panggilan |
| Cucu dari adik kakek melihat orang yang sama | Bukan keluarga dekat | “Belum ditampilkan” |
| Hapus akun, belum ada kerabat lain yang punya akun | Belum tersambung | Nama hilang seluruhnya |
| Hapus akun, ibunya punya akun | Tersambung | Nama panggilan tetap ada |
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
| Zhang 张 dan Thio 張 | Huruf yang sama | Semarga |
| Wu 吳 dan Wu 伍 | Huruf berbeda | Bukan semarga |
| Wu dan Wu 伍 | Satu huruf belum diketahui | “Mungkin semarga” |
| Lim dan Lim, tanpa huruf | Ejaan milik satu huruf | Semarga |
| Nasution dan Nasution | Ejaan yang sama | Semarga |
| Diri sendiri, ayah, dan kakek, semuanya diakui | 3 generasi | Medali 3 generasi |
| Lima generasi tercatat, tetapi kakeknya belum dibenarkan | Berhenti di ayah, 2 generasi | Belum ada medali |
| Sembilan generasi diakui, generasi ke-8 tanpa sumber | 7 generasi | Medali 7 generasi |
| Dua belas generasi diakui dengan sumber | 12 generasi | Medali 10 generasi, kurang 3 ke medali berikutnya |
| Menulis “generasi ke-26”, tetapi baru 4 generasi diakui | 4 generasi | Medali 3 generasi |

## 9. Teknologi

| Bagian | Pilihan | Alasan |
| --- | --- | --- |
| Web | Next.js 16 dan TypeScript | Satu kode untuk HP dan komputer, mudah dicari kontributornya |
| Database | PostgreSQL 18, SQL langsung | Dengan sejuta orang buatan, jarak saudara dua orang dihitung dalam 10 milidetik |
| Server | Satu VPS kecil di Indonesia, dengan Docker | Muat di batas biaya dan data tersimpan di Indonesia |
| Alamat dan HTTPS | Caddy. Sertifikat marga dipasang saat alamatnya pertama kali dibuka | Penerbit sertifikat membatasi 50 alamat baru per minggu, jadi aplikasi mengizinkan paling banyak 45 |
| Email | Kotak surat di penyedia domain lebih dulu. Pindah ke layanan email massal bila jumlahnya bertambah | Biaya awal kecil |
| Login | Better Auth | Kode email dan Google tersedia, dan data login tetap di database sendiri |
| Tugas terjadwal | pg-boss | Pengingat dan penghapusan berjalan di database yang sama |
| Peta | MapLibre dengan data OpenStreetMap | Terbuka, tanpa biaya per tampilan |
| Chat terenkripsi | matrix-sdk-crypto-wasm atau OpenMLS | Dipilih setelah percobaan 2 minggu di iPhone dan Android |

Data, kunci rahasia, dan aturan deteksi penipuan tetap tertutup. Kontributor memakai data buatan. Aturan bab 8 ditulis terpisah dari tampilan supaya bisa diuji otomatis. Alasan dan hasil ukurnya ada di Tinjauan teknis.

## 10. Data

| Tabel | Isi utama | Aturan |
| --- | --- | --- |
| akun | tanggal lahir, bahasa, peran, kode keluarga | Satu email satu akun |
| orang | nama, nama panggilan, tahun lahir, hidup atau wafat, marga, kota, izin | Satu akun terhubung ke satu orang |
| hubungan_anak | orang tua, anak, jenis hubungan | Tidak boleh berputar |
| pernikahan, permintaan_nikah | dua orang, tanggal, status | Aktif setelah kedua pihak setuju |
| undangan | orang, pengundang, masa berlaku | Hanya sidik tautannya yang disimpan |
| permintaan, pengakuan | pemohon, penerima, jawaban, waktu | Satu orang satu pengakuan |
| marga, marga_ikut | alamat, nama, siapa yang ikut, kapan terbuka | Satu orang dihitung sekali per marga |
| cerita | marga, penulis, isi, sumber, penyetuju, waktu tayang | Penyetuju bukan penulisnya. Ikut terhapus saat penulis menghapus akun |
| marga_publik, marga_kota, marga_sambung, cerita_tayang | angka yang sudah dibulatkan dan cerita yang tayang | Halaman publik hanya bisa membaca bagian ini |
| persetujuan | tujuan, versi teks, waktu, ditarik | Tidak bisa ditimpa |
| riwayat | perubahan data, isi lama dan baru | Dikosongkan saat orangnya dihapus |
| jejak_petugas, daftar_hapus | tindakan petugas, nomor data yang dihapus | Tidak bisa dihapus petugas. Daftar hapus dijalankan setiap cadangan dipulihkan |
| surat | antrean email | Isi dikosongkan setelah terkirim |

Tabel untuk nama dalam beberapa bentuk, status lajang, profil jodoh, chat, laporan, dan penggabungan pohon dibuat bersama fiturnya.

Bila email gagal terkirim, sistem mencoba lagi dengan jeda yang makin panjang selama sekitar 3 hari. Permintaannya tetap ada di aplikasi, dan pengirim bisa membagikan tautannya sendiri.

## 11. Tampilan

- Hangat dan modern, tidak terasa seperti arsip. Bahasanya santai dan sopan.
- Satu tema latar malam. Titik penuh berarti sudah, lingkaran kosong berarti belum, dan kuning untuk hal penting atau yang bisa diklik. Status selalu disertai kata.
- Kotak kosong di pohon tampil sebagai ajakan, misalnya “Tambah ibu”, tanpa tanda tanya.
- Setiap halaman kosong memberi satu langkah berikutnya.
- Huruf isi minimal 16 px di HP, dan tombol minimal 44 px, karena kakek nenek ikut memakai.
- Situs tidak menyebut siapa pembuatnya. Yang ditulis hanya tujuannya.

## 12. Mutu dan keamanan

- Halaman depan tampil dalam 3 detik di HP menengah dengan jaringan 4G.
- Data dienkripsi saat dikirim dan disimpan. Petugas wajib memakai verifikasi dua langkah.
- Penilaian dampak data pribadi selesai sebelum orang di luar keluarga uji mendaftar.
- Perubahan dicadangkan terus-menerus dan disimpan 30 hari. Pemulihan diuji tiap 3 bulan.
- Uji keamanan oleh pihak luar dilakukan sebelum jodoh dibuka.
- Foto maksimal 5 MB, dan data lokasi di dalamnya dihapus saat diunggah.

## 13. Urutan kerja

Tahap berikutnya dimulai setelah semua fungsi Wajib di tahap sebelumnya lulus.

1. **Pohon dan marga:** A1 sampai A3, B1, B3, B4, B6, B13, B14, B18 sampai B26, C1 sampai C3, C5, C6, C9 sampai C12, C14, C15, D1, G1, G3, G5, G6, G8, G13 sampai G15, J1 sampai J3, J7, M3, M5, M8, M10, M16, M25, M26, O1 sampai O3, O5, O6, O9. Sebagian besar sudah berjalan di onfamilytree.com untuk masa uji. Yang belum tercatat di `STATUS.md`. Tahap ini selesai setelah satu keluarga uji memakainya dari awal sampai halaman marganya terbuka.
2. **Siap dibuka untuk umum:** A10, A11, B5, B7 sampai B9, B11, B12, B16, B17, C4, C7, C8, C13, C16, G7, I1 sampai I5, J4 sampai J6, J8, M4, M17, M21 sampai M23, M27, N1, O4, O7, O8. Pendaftaran umum baru dibuka setelah semua ini lulus, kebijakan privasi diperiksa konsultan hukum, dan pemulihan cadangan sudah dicoba.
3. **Seluruh dunia:** A4, A6 sampai A9, B2, B10, E9, E10, F1 sampai F5, F7, G2, K1 sampai K9, M1, M6, M7, M9, M24, N4. Enam bahasa, akun remaja, galaksi, peta, saudara jauh, dan chat.
4. **Status nikah dan jodoh:** D2 sampai D8, E1 sampai E8, E11 sampai E18, E20 sampai E22, E25. Dibuka per kota setelah ambang di bab 8 tercapai. Sebelum itu tersedia sebagai daftar tunggu.
5. **Tambahan:** semua fungsi Diinginkan, lalu fungsi Nanti.

## 14. Selesai jika

- Semua fungsi Wajib lulus dan keadaannya tercatat di `STATUS.md`.
- Semua contoh di bab 8 cocok lewat uji otomatis.
- Semua alur di bab 7 berjalan di Android dan iPhone.
- Email masuk ke kotak utama Gmail, bukan spam.
- Panduan menjalankan aplikasi dan panduan relawan tersedia.

## 15. Sumber aturan

Bagian ini bukan nasihat hukum. Konsultan hukum perlu memeriksanya sebelum pendaftaran umum dibuka. Yang punya tautan dicek 30 Desember 2026.

| Aturan | Dampak ke aplikasi | Sumber |
| --- | --- | --- |
| PP 33/2026, berlaku 16 Januari 2027 | Anak harus dikenali, dan izin orang tua harus diverifikasi | [Katadata](https://katadata.co.id/finansial/makro/6a9979b7c5745/pp-pelindungan-data-pribadi-berlaku-januari-2027-ini-aturan-baru-data-anak) |
| PP 33/2026, hak pengguna | Permintaan akses, salinan, dan tarik izin dipenuhi dalam 3 x 24 jam. Nama panggilan di B26 perlu diuji terhadap hak hapus ini. Denda sampai 2% pendapatan tahunan | [SIP Law Firm](https://siplawfirm.id/resources/pp-33-2026-pelindungan-data-pribadi) |
| UU Perkawinan Pasal 8 | Hubungan yang dilarang menikah harus disembunyikan | [Hukumonline](https://www.hukumonline.com/klinik/a/pasal-8-uu-perkawinan-tentang-perkawinan-yang-dilarang-lt66f36a81527b4/) |
| UU Perkawinan Pasal 5 | Poligami perlu izin pengadilan. Persetujuan istri disyaratkan, dengan pengecualian tertentu | [Hukumonline](https://www.hukumonline.com/berita/a/simak-begini-prosedur-poligami-yang-sah-lt60d1e6bc38a3f?page=all) |
| PP 17/2025 dan Peraturan Menteri Komdigi 9/2026 tentang pelindungan anak di platform digital | Di bawah 16 tahun hanya layanan berisiko rendah dengan izin orang tua, dan usia 16 sampai 17 juga perlu izin orang tua. Centang umur saja tidak cukup. Akun remaja tetap mati sampai penilaian risiko mandiri selesai | [Bisnis](https://teknologi.bisnis.com/read/20260505/84/1971467/pse-simak-ini-ketentuan-verifikasi-pengguna-anak-di-pp-tunas), [Smartlegal](https://smartlegal.id/legal-check-up/2026/04/17/pp-tunas-komdigi-sah-platform-anda-wajib-menyesuaikan/) |
| Pendaftaran penyelenggara sistem elektronik | Kemungkinan wajib daftar sebelum dibuka untuk umum | Belum terverifikasi |
| Aturan data pribadi negara lain | Berlaku bila ada pengguna di sana | Belum terverifikasi |

Dasar patokan 3 generasi: [cara menghitung generasi](https://blogs.loc.gov/law/2017/08/how-degrees-of-kinship-are-calculated-under-chinese-law/) dari Library of Congress dan [risiko kesehatan sepupu satu](https://washington.edu/news/2002/04/03/first-cousins-face-lower-risk-of-having-children-with-genetic-conditions-than-is-widely-perceived) dari University of Washington.

## Pertanyaan terbuka

| Pertanyaan | Penjawab | Dampak |
| --- | --- | --- |
| Siapa saja keluarga uji pertama? | Pengelola | Tahap 1 tidak bisa dinyatakan selesai |
| 5 marga mana yang diajak pertama, dan siapa yang memulai di tiap marga? | Pengelola | Tujuan 2 tidak bisa dikejar |
| Siapa relawan dan moderator pertama? | Pengelola | Orang pertama di setiap keluarga tidak bisa terverifikasi, dan laporan tidak ada yang memeriksa |
| Bolehkah nama panggilan orang yang menolak atau menghapus akun tetap disimpan? | Konsultan hukum | Bila tidak, B26 dan J3 kembali menjadi kotak tanpa nama |
| Apakah daftar huruf dan ejaan marga Tionghoa sudah benar, termasuk ejaan Hokkien, Hakka, dan Kanton? | Orang yang paham marga Tionghoa | Ejaan yang keliru menawarkan huruf yang salah |
| Bolehkah kerabat yang belum menjawab dicatat sampai 1 tahun? | Konsultan hukum | Batasnya bisa jadi harus dipersingkat |
| Apakah contoh marga per suku di halaman depan sudah benar? | Orang dari tiap suku | Salah kelompok bisa menyinggung |
| Apakah satu pembenaran cukup untuk leluhur wafat, dan apakah batas medalinya sudah pas? | Keluarga uji | Terlalu longgar mengundang leluhur karangan, terlalu ketat membuat orang berhenti mencatat |
