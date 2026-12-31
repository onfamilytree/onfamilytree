# Rencana kerja hasil review

Review 31 Desember 2026 atas semua halaman desain dan semua fungsi di PRD. Halaman publik sudah berjalan di komputer dan HP. Yang paling kurang adalah halaman setelah pengguna masuk: saat review dimulai belum satu pun didesain. Pendaftaran, beranda, pohon, dan verifikasi kini sudah ada.

Ukuran di bawah berasal dari uji desain di layar 1440 dan 390 piksel. Uji dengan orang sungguhan belum dilakukan, jadi butir soal kemudahan pakai masih penilaian desainer.

**Saran urutan:** tahap 1 dan R13 sampai R16 sudah ada di desain. Berikutnya uji dengan 5 orang (R41), lalu R17, R23, dan isi di tahap 3.

## Keputusan yang dibutuhkan

| Kode | Pertanyaan | Saran | Bila ditunda |
| --- | --- | --- | --- |
| P1 | Nama cabang memakai kota atau nama leluhur? | Diputuskan: nama leluhur, dengan kota sebagai keterangan. Tiap marga boleh memakai cara lain (N4) | R1 tidak bisa selesai |
| P2 | Lima orang pembuka alamat marga harus satu keluarga dekat, atau cukup semarga? | Diputuskan: satu keluarga dekat, yaitu satu generasi ke atas atau ke bawah, saudara kandung atau tiri, dan sepupu | Kalimat undangan bisa salah |
| P3 | Apa isi versi pertama? | Diputuskan: graf, tulisan, pohon, dan verifikasi. Jodoh dibuka sebagai daftar tunggu | Pekerjaan melebar dan uji coba mundur |
| P4 | Nama aplikasi? | Ditunda. Nama dipilih sebelum promosi | Domain, donasi, dan kebijakan privasi tertahan |

## Tahap 1. Rapikan halaman publik

Bisa langsung dikerjakan di desain, kecuali R1 dan R9 yang menunggu keputusan.

| Kode | Temuan | Perbaikan | Selesai jika | Prioritas |
| --- | --- | --- | --- | --- |
| R1 | Cabang di graf bernama kota, bertentangan dengan G9 | Pakai nama leluhur, kota jadi keterangan | Semua cabang di graf dan panel memakai nama leluhur | Wajib |
| R2 | Alamat di browser tidak berubah saat pindah halaman, dan tombol kembali keluar dari situs | Beri alamat sendiri untuk tiap halaman dan tiap tulisan | Tautan tulisan terbuka langsung, dan tombol kembali menuju halaman sebelumnya | Wajib |
| R3 | Halaman Masuk menjanjikan tautan lewat email, sedangkan A1 memakai kode email atau Google | Ganti menjadi kode email dan tombol Google | Desain sama dengan A1, termasuk layar kode salah | Wajib |
| R4 | Jumlah per kota tidak cocok dengan total. Contoh Li: 190 terdaftar, tetapi kota hanya memuat 90, 25, dan “kurang dari 5” | Tambah baris “Kota lain” | Pembaca bisa melihat ke mana sisa anggota tersebar tanpa membuka kota kecil | Wajib |
| R5 | Tombol bahasa hanya selebar 32 sampai 38 piksel, tautan bawah setinggi 39, dan logo setinggi 29 | Perbesar area sentuhnya | Semua tombol berukuran minimal 44 x 44 piksel di HP | Wajib |
| R6 | Di HP, menu Developer tersembunyi di luar layar tanpa petunjuk | Pindahkan Developer ke bagian bawah di HP dan beri tanda bahwa menu bisa digeser | Semua menu ditemukan tanpa menebak di layar 360 piksel | Wajib |
| R7 | Saran pencarian tidak bisa dipilih dengan tombol panah | Tambah panah atas, panah bawah, dan Enter | Pencarian selesai tanpa mouse | Wajib |
| R8 | Bahasa kembali ke Indonesia setiap dibuka, padahal M6 meminta pilihan diingat | Simpan pilihan bahasa | Membuka ulang situs memakai bahasa terakhir | Wajib |
| R9 | Angka 5 punya dua arti: lima pengakuan untuk satu orang, dan lima anggota untuk membuka marga | Bedakan kalimatnya di Panduan, panel marga, dan undangan | Lima penguji bisa menjelaskan bedanya setelah membaca | Wajib |
| R10 | Halaman Jodoh menyuruh masuk, tetapi tidak menunjukkan kapan kotanya dibuka | Tampilkan kemajuan kota dan tombol ikut daftar tunggu (E11) | Pengunjung tahu jumlah yang kurang dan bisa mendaftar | Wajib |
| R11 | Daftar 80 marga dan tulisan budaya belum bisa disaring | Tambah saringan suku | Memilih “Batak” hanya menampilkan marga dan tulisan Batak | Diinginkan |
| R12 | Latar gelap di semua halaman bisa melelahkan untuk membaca lama, terutama bagi kakek nenek | Tambah pilihan latar terang dan huruf besar di halaman tulisan | Tulisan tetap terbaca di kedua latar dengan huruf 20 piksel | Diinginkan |

## Tahap 2. Desain halaman setelah masuk

| Kode | Halaman | Yang harus ada | Selesai jika | Prioritas |
| --- | --- | --- | --- | --- |
| R13 | Daftar dan tiga nama pertama | A1, A2, B1, B16, J1 | Pengguna baru mengisi tiga nama dalam paling banyak lima layar | Wajib |
| R14 | Beranda | Langkah berikutnya, permintaan yang menunggu, kemajuan verifikasi | Selalu ada tepat satu langkah yang disarankan | Wajib |
| R15 | Pohon keluarga | B1 sampai B14 dan B17, dengan bentuk titik dan garis yang sama seperti galaksi | Contoh 500 orang masih bisa dibaca dan dicari di HP | Wajib |
| R16 | Verifikasi | C1 sampai C11: cari kerabat, kirim permintaan, jawab dari email, ditolak | Alur Budi di bab 7 bisa dijalankan dari awal sampai akhir | Wajib |
| R17 | Profil dan privasi | J1 sampai J4, D1 sampai D8 | Setiap izin bisa dilihat, diubah, dan dicabut dari satu halaman | Wajib |
| R18 | Peta dan saudara jauh | F1 sampai F5, F7 | Kota berisi 1 orang tampil “kurang dari 5” | Wajib |
| R19 | Jodoh | E1 sampai E17 | Tanda “Sudah menikah” terlihat di pencarian, profil, permintaan, dan chat | Wajib |
| R20 | Chat | E9, E10, K1 sampai K7 | Tautan tertahan, peringatan penipuan, blokir, dan lapor punya layarnya | Wajib |
| R21 | Ruang relawan dan moderator | C3, I1 sampai I5 | Setiap keputusan meminta alasan | Wajib |
| R22 | Akun remaja | A6 sampai A9 | Jodoh, chat, dan peta tidak muncul sama sekali | Wajib |
| R23 | Keadaan kosong, memuat, dan gagal | Semua halaman di atas | Tiap halaman punya ketiga keadaan, dan yang kosong memberi satu langkah berikutnya | Wajib |

## Tahap 3. Isi dan kepercayaan

| Kode | Temuan | Perbaikan | Selesai jika | Prioritas |
| --- | --- | --- | --- | --- |
| R24 | Enam tulisan belum mencantumkan sumber dan pemeriksa, padahal M4 mewajibkannya | Tambah sumber, pemeriksa, dan tanggal periksa | Tulisan tanpa sumber tidak bisa terbit | Wajib |
| R25 | Marga baru belum punya relawan, sehingga orang pertamanya tidak bisa diverifikasi | Bentuk relawan umum (C12) | Orang pertama di marga baru terverifikasi lewat 2 relawan umum | Wajib |
| R26 | Orang yang dicatat tanpa izin belum punya cara resmi untuk menghapus namanya tanpa akun | Formulir hapus nama (J6) | Permintaan mendapat nomor dan selesai paling lambat 3 x 24 jam | Wajib |
| R27 | Situs tidak menjelaskan tujuannya, padahal meminta data keluarga | Tambah halaman tentang proyek: tujuan, kontak, dan tautan kode. Pembuatnya tidak disebut | Pengunjung menemukannya dari setiap halaman | Wajib |
| R28 | Terjemahan Inggris dan Mandarin belum diperiksa penutur asli | Minta satu penutur asli per bahasa | Semua kalimat diperiksa, terutama istilah keluarga | Wajib |
| R29 | Kebijakan privasi dan syarat belum ada, sedangkan PP 33/2026 berlaku 16 Januari 2027 | Tulis draf dan minta konsultan hukum memeriksa | Terbit sebelum orang di luar keluarga uji mendaftar | Wajib |
| R30 | Donasi menjadi sumber dana, tetapi belum punya fungsi di PRD | Tambah M18 setelah aplikasi berjalan | Setiap pemasukan dan pengeluaran tampil per bulan | Diinginkan |

## Tahap 4. Kecepatan, keamanan, dan mutu

| Kode | Temuan | Perbaikan | Selesai jika | Prioritas |
| --- | --- | --- | --- | --- |
| R31 | Galaksi turun ke sekitar 38 gambar per detik saat prosesor diperlambat empat kali | Kurangi debu bintang otomatis di HP lambat, dan berhenti menggambar saat tidak terlihat | Minimal 50 gambar per detik di HP Android menengah yang asli | Wajib |
| R32 | Desain baru diuji dengan 80 marga | Tampilkan paling banyak 120 marga sekaligus, sisanya lewat pencarian dan perbesaran | Data buatan 5.000 marga tetap lancar | Wajib |
| R33 | Nama orang hidup bisa bocor bila server mengirimnya lalu layar hanya menyembunyikan | Uji isi jawaban server untuk setiap halaman publik (M5) | Tidak ada nama orang hidup di jawaban server | Wajib |
| R34 | Daftar marga, kota, dan pencarian bisa disedot robot | Batasi jumlah permintaan per alamat internet | Permintaan berlebihan ditolak dan tercatat | Wajib |
| R35 | Graf tidak bisa dibaca pembaca layar | Jadikan halaman Semua marga sebagai jalur pengganti dan tautkan dari graf | Pengguna pembaca layar bisa membuka marga Li tanpa bantuan | Wajib |
| R36 | Ejaan seperti Ng atau Xu bisa berarti beberapa marga | Buat halaman pilihan (M13) | Membuka ng.onfamilytree.com menampilkan pilihan dengan karakternya | Wajib |
| R37 | Batas saudara dan verifikasi mudah salah hitung | Tulis uji otomatis dari 14 contoh di bab 8 | Semua contoh cocok sebelum fitur jodoh dibangun | Wajib |

## Tahap 5. Pertumbuhan

| Kode | Temuan | Perbaikan | Selesai jika | Prioritas |
| --- | --- | --- | --- | --- |
| R38 | Tautan yang dibagikan ke WhatsApp dan Threads belum punya gambar dan judul | Pratinjau per halaman, marga, dan tulisan (M16) | Tautan marga Li menampilkan karakter 李 dan namanya | Wajib |
| R39 | Undangan masih satu teks untuk semua kerabat | Teks berbeda untuk ibu, paman, dan sepupu | Tiap teks menyebut hubungan dan satu tindakan | Diinginkan |
| R40 | Tujuan 1 dan 2 belum punya cara ukur | Hitung jumlah orang di tiap langkah: daftar, tiga nama, permintaan pertama, terverifikasi. Tanpa menyimpan nama | Angka mingguan tersedia tanpa membuka data pribadi | Wajib |
| R41 | Desain belum dicoba orang di luar tim | Uji dengan 5 orang: 2 lajang, 2 orang tua, 1 kakek atau nenek | Minimal 4 dari 5 menyelesaikan cari marga, baca tulisan, dan mulai pohon tanpa bantuan | Wajib |

## Sudah selesai di review ini

- Bagian “Yang bisa kamu lakukan di sini” disusun ulang menjadi lima cerita yang mengembang satu per satu saat halaman digulir.
- Pohon keluarga masuk ke daftar itu. Sebelumnya fitur inti ini tidak disebut di halaman utama.
- Kalimat “Saudara dekat tidak pernah muncul” diganti, karena aplikasi hanya mengetahui hubungan yang tercatat.
- PRD diperbarui: M1, M2, dan warna status mengikuti desain terbaru, ditambah C12, J6, dan M14 sampai M18.

## Sudah ada di desain, 31 Desember 2026

- **R1 sampai R12:** semua perbaikan halaman publik. R9 masih perlu dicoba ke lima penguji.
- **R13 sampai R16:** pendaftaran lima langkah, beranda, pohon, dan verifikasi. Pohon kini bisa dibuka ke atas dan ke samping sampai saudara jauh (B22 sampai B24). Contoh 500 orang (R15) sudah diuji dengan prosesor diperlambat empat kali: terbuka dalam 0,4 detik dan tidak ada nama yang bertumpuk.
- **R27:** halaman Tentang proyek ini, berisi tujuan tanpa menyebut pembuatnya.
- **Tambahan:** foto profil, enam bahasa penuh, panel marga dengan cerita dan foto, serta halaman cerita lengkap. R19 dan sebagian R20 juga sudah ada: calon, permintaan, chat, tautan tertahan, peringatan penipuan, blokir, dan lapor. R17, R18, R21, dan R22 juga sudah ada: profil dan privasi, peta saudara jauh, ruang relawan dan moderator, serta akun remaja. R24 baru sebagian: semua tulisan punya sumber, tetapi belum punya pemeriksa. R29 baru berupa draf. Yang belum didesain: pilihan pesan yang dilaporkan (K5), serta keadaan memuat dan gagal di tiap halaman (R23).

Semua ini masih desain. Fungsinya baru lulus setelah aplikasi dibangun dan diuji.
