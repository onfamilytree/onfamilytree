# Tinjauan teknis

Ditinjau 31 Desember 2026. Fitur besar diperiksa dengan 3 pertanyaan, fitur kecil dengan 2. Kode fungsi baru sudah masuk ke tab utama.

**Kesimpulan:** pilihan dasarnya tepat dan tidak perlu diganti. Next.js, TypeScript, dan PostgreSQL cukup untuk versi pertama. Yang kurang ada di sekelilingnya: penghapusan data yang tembus sampai cadangan, celah keluarga palsu, chat terenkripsi di browser, dan alamat per marga. Backend belum dibuat sama sekali. Yang ada sekarang adalah desain interaktif.

**Kerjakan lebih dulu:**

1. Hapus data sampai ke riwayat dan cadangan (J7). Aturan di PRD saling bertentangan: data harus hilang dalam 3 x 24 jam, tetapi cadangan disimpan 30 hari.
2. Batas pengakuan (C14). Lima akun palsu butuh 7 persetujuan relawan. Setelah itu, akun palsu berikutnya tidak butuh relawan lagi.
3. Cek ulang saudara setelah pohon berubah (E18). Dua orang yang sudah berkenalan bisa ternyata bersaudara setelah pohonnya digabung.
4. Akun database terpisah untuk halaman publik (O2), supaya nama orang hidup tidak bisa bocor karena satu kesalahan kode.

## Nilai tiap bagian

| Bagian | Keadaan sekarang | Nilai | Yang perlu diperbaiki |
| --- | --- | --- | --- |
| Tampilan | Desain bisa dicoba, enam bahasa, HP dan komputer | Baik | Desain hanya acuan. Kodenya satu file besar dan tidak dipakai langsung untuk produksi |
| Rancangan backend | Lima baris pilihan teknologi | Kurang | Belum ada login, tugas terjadwal, izin akses, dan pesan langsung |
| Database | PostgreSQL, 13 baris tabel | Baik | Tambah catatan penggabungan, penghapusan, dan versi data |
| Kecepatan pohon | Diuji dengan sejuta orang buatan | Sangat baik | Belum perlu database khusus graf |
| Chat terenkripsi | Tujuan ditulis, pustaka belum dipilih | Risiko tinggi | Buat percobaan kecil sebelum berjanji ke pengguna |
| Privasi | Aturan rinci | Cukup | Bertentangan dengan cadangan dan riwayat perubahan |
| Operasional | Cadangan harian | Kurang | Kerusakan bisa menghilangkan data sampai 24 jam |
| Pengujian | 14 contoh hitungan | Cukup | Belum ada pemeriksaan otomatis setiap kode berubah |

## Pilihan teknologi

Versi dicek 31 Desember 2026 di npm dan situs resmi. Semua pustaka di bawah boleh dipakai bersama AGPL-3.0.

| Kebutuhan | Pilihan | Kenapa | Lisensi |
| --- | --- | --- | --- |
| Web | Next.js 16.5 dan React 19 | Halaman budaya dan marga dibuat di server, jadi terbaca mesin pencari. Dukungan keamanan sampai Oktober 2027 | MIT |
| Bahasa kode | TypeScript | Kesalahan jenis data ketahuan sebelum dijalankan | Apache-2.0 |
| Database | PostgreSQL 18 | Didukung sampai November 2030. Versi 19 baru terbit November 2026, jadi tunggu beberapa perbaikan dulu | PostgreSQL |
| Akses database | Drizzle 0.45 | Dekat dengan SQL, cocok untuk penelusuran silsilah. Belum versi 1.0, jadi versinya dikunci | Apache-2.0 |
| Login | Better Auth 1.7 | Kode email, Google, dan passkey tersedia. Data login tetap di database sendiri. Auth.js kini hanya menerima perbaikan keamanan | MIT |
| Tugas terjadwal | pg-boss 12 | Pengingat, hapus hari ke-366, dan masa 180 hari berjalan di PostgreSQL yang sama, tanpa server tambahan | MIT |
| Pesan langsung | Server-Sent Events dan LISTEN/NOTIFY PostgreSQL | Cukup untuk satu server dan target 2 detik | Bawaan |
| Isi situs | Payload 3.97 | Memberi halaman admin, draf, riwayat, dan terjemahan untuk M22. Perlu Next.js 16.4.5 ke atas | MIT |
| Terjemahan antarmuka | next-intl 4 | Kalimat dengan nama dan jumlah tersusun benar di tiap bahasa, termasuk Arab | MIT |
| Galaksi marga | Canvas 2D buatan sendiri, seperti di desain | Paling banyak 34 marga tampil sekaligus, jadi belum perlu WebGL | Kode sendiri |
| Pohon keluarga | HTML dan SVG buatan sendiri | Satu orang di tengah dengan kerabat terdekatnya. Bisa dibaca pembaca layar. Pustaka family-chart terakhir berubah Oktober 2025 | Kode sendiri |
| Peta | MapLibre 6 dengan satu file PMTiles di server sendiri | Server gambar peta OpenStreetMap tidak cocok untuk layanan komersial atau penerima donasi, karena aksesnya bisa dicabut | BSD-3-Clause |
| Foto | sharp | Foto dikecilkan, dan data lokasinya hilang saat disimpan ulang | Apache-2.0 |
| Chat terenkripsi | Calon 1: matrix-sdk-crypto-wasm. Calon 2: OpenMLS | Keduanya sudah diaudit pihak luar. Calon 1 punya cadangan kunci dan verifikasi perangkat | Apache-2.0, dan MIT untuk OpenMLS |
| Pemeriksaan data masuk | Zod 4 | Satu aturan dipakai di formulir dan di server | MIT |
| Pengujian | Vitest, fast-check, Playwright | fast-check mencoba ribuan pohon acak untuk aturan saudara | MIT dan Apache-2.0 |

**Bentuk aplikasi:** satu aplikasi dengan modul terpisah, bukan banyak layanan kecil. Aturan bab 8 berada di satu paket tanpa akses database, supaya mudah diuji dan diperiksa kontributor.

**Lisensi:** aturan deteksi penipuan yang tertutup disimpan sebagai data dan pengaturan, bukan kode. AGPL mewajibkan kode yang berjalan di server dibuka ke pengguna. Untuk perjanjian kontributor, tanyakan konsultan hukum.

## Hasil ukur database

PostgreSQL 16 dengan 1.000.000 orang buatan, 1.942.858 garis orang tua ke anak, dan 12 generasi. Komputernya 2 inti dan 8 GB. Dicoba dengan 300 pasangan acak.

| Pekerjaan | Waktu tengah | 95% selesai di bawah |
| --- | --- | --- |
| Mencari semua leluhur sampai 12 generasi | 4,5 milidetik | 4,8 milidetik |
| Menghitung jarak saudara dua orang | 9,3 milidetik | 9,8 milidetik |
| Mencari semua saudara dekat satu orang | 0,4 milidetik | 0,5 milidetik |
| Mencari 50 calon jodoh sekota tanpa saudara dekat | 0,3 milidetik | 0,4 milidetik |

Ukuran databasenya 240 MB. Uji ini dijalankan satu per satu dan belum memuat nama, foto, izin akses, atau ribuan pengguna bersamaan. Jadi angkanya membuktikan pilihan database, bukan kecepatan aplikasi jadi. Target 8 miliar orang adalah tujuan jangka panjang dan akan butuh rancangan ulang.

## Fitur besar, tiga pertanyaan

### Akun

| Pertanyaan | Temuan | Perbaikan |
| --- | --- | --- |
| Bisakah orang membanjiri email orang lain dengan kode masuk? | Bisa. A1 hanya membatasi kode salah, bukan jumlah kiriman | O9: batas kiriman per alamat email dan per jaringan |
| Bagaimana kalau emailnya hilang? | Belum ada jalan masuk lain | A11: ganti email dengan bantuan dua kerabat terverifikasi atau moderator |
| Bagaimana kerabat mengenali foto dan namanya? | Foto belum punya fungsi sendiri | A10: foto profil, diingatkan sebelum permintaan pertama |

### Pohon keluarga

| Pertanyaan | Temuan | Perbaikan |
| --- | --- | --- |
| Bisakah semua kerabat dilihat dan ditambah? | Saudara, saudara seayah atau seibu, dan anak dari kerabat belum tertulis di PRD | B18 dan B19, sudah ada di desain |
| Siapa yang boleh mengubah kakek yang sama? | Belum diatur. Dua cabang bisa saling menimpa | B21: kerabat terdekat mengubah, yang lain mengusulkan |
| Apa yang terjadi bila dua orang menyimpan bersamaan? | Yang terakhir menghapus isian yang pertama | B20: versi lama ditolak, kedua isian ditampilkan |

B10 menjanjikan penggabungan bisa dibatalkan. Karena itu, data dua orang tidak dilebur. Sistem hanya mencatat bahwa keduanya orang yang sama.

### Verifikasi

| Pertanyaan | Temuan | Perbaikan |
| --- | --- | --- |
| Bisakah satu keluarga palsu saling mengakui? | Bisa. Orang ke-1 sampai ke-5 butuh 2, 2, 1, 1, dan 1 relawan. Orang ke-6 tidak butuh relawan | C14: jeda 7 hari sebelum boleh mengakui, dan 10 pengakuan per 30 hari |
| Cukupkah relawannya? | Setiap keluarga baru butuh 7 persetujuan relawan. Untuk 100 keluarga berarti 700 | C12 perlu target jumlah relawan sebelum promosi. Lihat keputusan T1 |
| Bisakah tombol di email terpencet sendiri? | Bisa. Pemindai keamanan email dapat membuka tautan sebelum orangnya | C15: tautan hanya membuka halaman. Jawaban dikirim lewat tombol di situs |

### Status nikah dan jodoh

| Pertanyaan | Temuan | Perbaikan |
| --- | --- | --- |
| Bagaimana kalau ternyata bersaudara setelah berkenalan? | Belum diatur. E5 hanya bekerja di pencarian | E18: hubungan dihitung ulang setiap pohon berubah |
| Bagaimana kalau garis ibunya kosong? | Sepupu dari garis itu tidak terdeteksi. Hanya 3 dari 6 kotak yang wajib | E19: keduanya bisa membandingkan nama kakek nenek secara tertutup |
| Bisakah orang menebak siapa yang mengaktifkan jodoh? | Bisa lewat pesan galat atau lama respons yang berbeda | Jawaban server dibuat sama untuk “tidak aktif”, “disembunyikan”, dan “tidak ada”. Masuk ke uji O1 |

### Chat

| Pertanyaan | Temuan | Perbaikan |
| --- | --- | --- |
| Benarkah admin tidak bisa membaca? | Isi di server tidak bisa dibaca. Tetapi kode chat datang dari server yang sama, jadi server yang dibobol bisa mengirim kode jahat | Kalimat K1 dibuat jujur, dan kode chat diterbitkan terbuka supaya bisa dicocokkan |
| Apakah kuncinya aman di iPhone? | Safari bisa menghapus data situs yang 7 hari tidak dipakai. Aturan ini tidak berlaku bila situs dipasang di layar utama | K6 wajib dibuat sebelum pesan pertama, dan pengguna diajak memasang aplikasi |
| Bisakah tautan tetap lolos? | Bisa. Server tidak membaca isi, jadi pengirim dengan aplikasi yang diubah dapat melewati K2 | K8: pemeriksaan diulang di perangkat penerima |

K5 juga perlu bukti bahwa pesan yang dilaporkan asli. Bila bukti itu tidak ada, moderator melihat tanda “Belum bisa dipastikan” (K9).

### Halaman marga dan galaksi

| Pertanyaan | Temuan | Perbaikan |
| --- | --- | --- |
| Apa yang hilang saat pindah dari world ke zhang? | Itu dua alamat berbeda, jadi pilihan bahasa tidak ikut. Desain belum memperlihatkan masalah ini | M24: bahasa disimpan untuk semua alamat |
| Bisakah satu halaman marga mencuri sesi login? | Bisa, bila sesi dibagikan ke semua alamat | M25: sesi hanya di alamat utama. Nama seperti admin, api, dan masuk tidak bisa jadi marga |
| Bisakah nama orang hidup bocor? | Bisa, bila satu kueri salah | O2: akun database publik tidak punya akses ke tabel orang |

### Privasi

| Pertanyaan | Temuan | Perbaikan |
| --- | --- | --- |
| Apakah data yang dihapus benar-benar hilang? | Tidak. Nama masih ada di riwayat B14 dan cadangan 30 hari | J7: daftar hapus dijalankan lagi setiap cadangan dipulihkan |
| Siapkah untuk PP 33/2026? | Belum ada catatan kegiatan pemrosesan. Aturan berlaku 16 Januari 2027 | J8, ditambah penilaian dampak yang sudah ada di bab 12 |
| Bisakah pengguna pindah membawa datanya? | J2 belum menyebut format | J2 diperluas: JSON dan GEDCOM |

## Fitur kecil, dua pertanyaan

| Fitur | Pertanyaan 1 | Pertanyaan 2 | Perbaikan |
| --- | --- | --- | --- |
| Bahasa | Lengkap? Enam bahasa sudah lengkap di desain | Benar? Belum diperiksa penutur asli | R28 berlaku untuk lima bahasa selain Indonesia |
| Pencarian marga | Tahan salah ketik? Belum | Bisa memakai karakter? Ya | Tambah pencarian kemiripan pg\_trgm |
| Peta | Dari mana gambarnya? Belum ditentukan | Angka bisa dipakai menebak orang? Bisa, bila berubah setiap saat | File PMTiles sendiri, dan angka diperbarui sekali sehari |
| Foto | Aman? Lokasi dihapus | File palsu? Belum diperiksa | Periksa isi file, simpan ulang, dan pakai tautan sementara |
| Undangan | Bisa diteruskan ke orang lain? Bisa | Kapan habis? Belum diatur | Sekali pakai dan berlaku satu tahun, sama dengan masa tunggu B4. Pengundang membagikan tautan yang sama, supaya penolakan tidak bisa ditebak |
| Pemberitahuan | Sampai di iPhone? Hanya bila situs dipasang di layar utama | Kalau tidak dipasang? | O8: daftar di aplikasi, lalu email, lalu push |
| Orang ganda | Menyaring terlalu longgar? Dua kecocokan bisa kebetulan | Membocorkan orang hidup? Bisa lewat sarannya | Cari di marga dan daerah yang dekat dulu. Orang hidup yang belum setuju tidak disebut |
| Moderasi | Siapa memeriksa petugas? I5 mencatat | Catatannya memuat nama? Bisa | Catatan hanya memuat nomor, bukan nama |
| Isi situs | Bisa diubah tanpa kode? M22 | Terjemahan tertinggal terlihat? Belum | Admin melihat tanda “terjemahan lama” bila teks aslinya berubah |
| Donasi dan sponsor | Bisa menerima uang sekarang? Belum dibuat | Iklan melacak orang? L2 melarang | Tanpa skrip iklan dari luar |
| Paket budaya | Bisa merusak aplikasi? Bisa, bila berupa kode | Siapa memeriksa? Penjaga paket | Paket berupa data yang diperiksa Zod, bukan kode |
| GEDCOM | Bisa keluar? Kini lewat J2 | Bisa masuk? Nanti | Impor menampilkan pratinjau dan meminta izin orang hidup |

## Biaya per bulan

| Kebutuhan | Perkiraan | Catatan |
| --- | --- | --- |
| Server utama, 4 inti dan 8 GB | Rp539.000 | Harga normal NEO Lite MM 8.4. Harga promo saat dicek Rp409.000 |
| Server uji, 2 inti dan 2 GB | Rp109.000 | NEO Lite SS 2.2 |
| Snapshot 60 GB | Rp90.000 | Rp1.500 per GB |
| Email 20.000 pesan | 2 dolar AS | Amazon SES, 0,10 dolar per 1.000 pesan. Tersedia di Jakarta |
| Cadangan di penyedia lain dan domain | Belum dicek | onfamilytree.com sudah dibeli. Catat harga perpanjangannya |

Server dan snapshot berjumlah Rp738.000 dengan harga normal. Sisa anggaran Rp262.000 dipakai untuk email, cadangan di tempat lain, dan domain. Pajak, moderator, konsultan hukum, dan uji keamanan pihak luar belum termasuk.

## Setelah domain aktif

1. Nyalakan verifikasi dua langkah di akun tempat domain dibeli, kunci transfer, dan perpanjangan otomatis.
2. Pasang sertifikat untuk onfamilytree.com dan semua alamat marga di bawahnya.
3. Pasang SPF, DKIM, dan DMARC sebelum email pertama dikirim, supaya permintaan verifikasi tidak masuk spam.
4. Dicek 31 Desember 2026: domain aktif sampai 31 Desember 2027, kunci transfer dan perlindungan privasi menyala, dan SPF serta DMARC menolak semua email. Perpanjangan otomatis masih mati, dan alamatnya belum mengarah ke server.

## Urutan pengerjaan teknis

1. **Kerangka:** O1, O2, O5, O6, O7, dan paket aturan bab 8 beserta ujinya. Selesai jika 14 contoh lulus otomatis.
2. **Login dan pohon:** A1 sampai A4, A10, B1 sampai B14, B18 sampai B24, O3, O9.
3. **Verifikasi dan privasi:** C1 sampai C15, J2 sampai J8, O4, O8. Uji pemulihan cadangan sebelum data asli masuk.
4. **Percobaan chat, paling lama 2 minggu:** dua HP dan satu komputer saling mengirim, lalu satu HP diganti. Bila riwayat tidak kembali di iPhone dan Android, chat ditunda dan pengguna bertukar kontak setelah saling setuju.
5. **Halaman publik, peta, lalu jodoh:** sesuai tahap 3 dan 4 di bab 13.

## Butuh keputusan

| Kode | Pertanyaan | Saran | Bila ditunda |
| --- | --- | --- | --- |
| T1 | Siapa yang memverifikasi keluarga pertama di marga baru? | Diputuskan 31 Desember 2026: mulai dari 5 marga yang relawannya sudah siap, lalu bertambah | Tinggal memilih 5 marganya dan nama relawannya |
| T2 | Apakah batas 10 pengakuan per 30 hari cocok untuk keluarga besar? | Ya, dan moderator bisa menaikkannya untuk satu orang | C14 dipakai dengan angka usulan |
| T3 | Bila enkripsi chat gagal di percobaan, chat ditunda atau dibuat tanpa enkripsi ujung ke ujung? | Diputuskan 31 Desember 2026: ditunda. Chat tidak pernah dibuka tanpa enkripsi ujung ke ujung | Selama ditunda, pengguna bertukar kontak setelah saling setuju |
| T4 | Bila dua orang yang sudah berkenalan ternyata saudara dekat, apakah keduanya diberi tahu? | Diputuskan 31 Desember 2026: ya, dengan kalimat netral “Kalian tercatat masih saudara” | Selesai, sudah masuk E18 |

## Sumber

- [Next.js 16, versi dan masa dukungan](https://tecadmin.net/software/nextjs/16/)
- [PostgreSQL, masa dukungan](https://www.postgresql.org/support/versioning/)
- [Better Auth dan Auth.js](https://www.lycore.com/blog/better-auth-vs-authjs/)
- [Audit vodozemac oleh Least Authority](https://leastauthority.com/blog/audit-of-matrix-vodozemac/) dan [tanggapan Matrix atas laporan Februari 2026](https://matrix.org/blog/2026/02/analysis-of-reported-issues-in-vodozemac/). Pelapor dan Matrix berbeda pendapat soal beratnya temuan itu
- [Audit OpenMLS oleh SRLabs](https://hackernews-dynamic.seasondane.workers.dev/news/48307020), dibaca dari ringkasan, bukan laporan aslinya
- [Aturan pemakaian gambar peta OpenStreetMap](https://operations.osmfoundation.org/policies/tiles/)
- [Web di iPhone tahun 2026](https://synthetixis.com/writing/pwa-ios-2026)
- [Pemindaian tautan email oleh Microsoft](https://learn.microsoft.com/en-us/defender-office-365/safe-links-about)
- [PP 33/2026 untuk pembuat aplikasi](https://www.ahmadfadilah.com/blog/pp-33-2026-uu-pdp-untuk-programmer/) dan [SIP Law Firm](https://siplawfirm.id/resources/pp-33-2026-pelindungan-data-pribadi). Teks resminya perlu diperiksa konsultan hukum
- [Harga NEO Lite](https://www.biznetgio.com/product/neo-lite), [harga snapshot](https://www.biznetgio.com/en/pricelist), dan [harga Amazon SES](https://aws.amazon.com/ses/pricing/)
