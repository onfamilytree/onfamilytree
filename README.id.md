# OnFamilyTree

[English](README.md) | Bahasa Indonesia

Pohon keluarga yang diakui keluarganya sendiri. Situsnya di [onfamilytree.com](https://onfamilytree.com), lisensinya AGPL-3.0.

Yang sudah ada: pohon keluarga, undangan, pengakuan oleh kerabat, halaman tiap marga, cerita dan foto leluhur, pencarian saudara jauh, perkenalan dengan pemeriksaan hubungan dan status, chat terenkripsi, akun remaja dengan izin orang tua, notifikasi HP, dan enam bahasa. Semua orang bisa mendaftar.

Rancangan lengkapnya ada di [docs/PRD.md](docs/PRD.md), dan status tiap fungsi ada di [STATUS.md](STATUS.md). Cara ikut membantu ada di [CONTRIBUTING.md](CONTRIBUTING.md).

## Menjalankan di komputer atau VPS

Butuh Docker.

```sh
cp .env.example .env     # isi rahasia dan kata sandi, cara membuatnya tertulis di berkas itu
docker compose up -d --build db pasang situs pekerja
```

Buka http://localhost:3000. Selama `SMTP_URL` kosong, surat tidak dikirim. Untuk mencoba tanpa email, baca kodenya dari database:

```sh
docker compose exec db psql -U postgres oft -c "select ke, isi from surat order by dibuat desc limit 1"
```

Isi surat dihapus setelah diproses. Matikan dulu pekerja (`docker compose stop pekerja`) supaya kodenya masih terlihat.

## Memasang di onfamilytree.com

1. Siapkan VPS Ubuntu yang sudah berisi Docker, lalu arahkan DNS `onfamilytree.com` ke alamatnya.
2. Jalankan sebagai root di VPS: `curl -fsSL https://raw.githubusercontent.com/onfamilytree/onfamilytree/main/scripts/vps.sh | bash`. Perintah yang sama dipakai untuk memperbarui.
3. Sambungkan kotak surat Hostinger: `/opt/onfamilytree/scripts/vps.sh email halo@onfamilytree.com`. Untuk penyedia lain, isi `SMTP_URL` dan `SURAT_DARI` di `/opt/onfamilytree/.env`. Pasang SPF, DKIM, dan DMARC sesuai petunjuk penyedia email.
4. Kalau mau, sambungkan masuk lewat Google: `/opt/onfamilytree/scripts/vps.sh google`. Alamat kembalinya `https://onfamilytree.com/api/auth/callback/google`.
5. Server baru dimulai dengan pendaftaran tertutup. Tambah email penguji dengan `/opt/onfamilytree/scripts/vps.sh izinkan nama@contoh.com`, atau buka untuk semua orang dengan `/opt/onfamilytree/scripts/vps.sh buka`.
6. Kalau mau, pasang rilis secara otomatis: `/opt/onfamilytree/scripts/vps.sh otomatis`. Server memeriksa cabang `rilis` setiap 5 menit. Cabang `main` tidak pernah dipasang sendiri, dan rilis yang gagal dikembalikan ke versi sebelumnya.

## Alamat marga

Setiap marga punya halaman di `onfamilytree.com/marga/nasution` dan alamat `nasution.onfamilytree.com`. Untuk alamat pendeknya, arahkan DNS `*` ke VPS yang sama.

- Orang pertama yang meminta marganya memunculkan halaman dengan hitungan 1 dari 5. Orang ketiga membuatnya masuk daftar tunggu. Halaman terbuka sendiri setelah 5 orang dari satu keluarga dekat ikut dari akunnya masing-masing.
- Caddy memasang sertifikat saat alamat pertama kali dibuka. Penerbit sertifikat membatasi 50 alamat baru per minggu, jadi aplikasi hanya mengizinkan marga yang sudah diminta dan contoh di `src/aturan/marga.ts`, paling banyak 45 per minggu. Marga lain tetap bisa dibuka lewat `/marga/`.
- Halaman publik hanya memuat angka yang dibulatkan. Tidak ada nama orang.

**Jangan membuka pendaftaran umum dulu.** Kebijakan privasi belum diperiksa konsultan hukum, dan cadangan terus-menerus (O4) belum dipasang.

## Uji

```sh
npm ci
npm test        # menyalakan PostgreSQL sementara, atau pakai DATABASE_UJI_URL
npm run types && npm run build
```

## Susunan

| Folder | Isi |
| --- | --- |
| `src/aturan` | Aturan bab 8 PRD, tanpa akses database |
| `src/layanan` | Pohon, verifikasi, pernikahan, marga, privasi, dan surat |
| `src/gambar` | Susunan pohon dan jalur ke saudara jauh |
| `app` | Layar |
| `app/api` | Satu pintu masuk untuk semua permintaan |
| `db` | Tabel dan hak akses. Berkas baru dijalankan berurutan |
| `scripts` | Pemasangan database dan pekerja surat |
| `video` | Sumber draf video penjelasan, belum dipasang di situs |
| `docs` | PRD, tinjauan teknis, dan rencana kerja |
| `uji` | Uji aturan dan uji server |

Aturan penting: nama orang hanya boleh keluar lewat fungsi `saring` di `src/layanan/pohon.ts`. Halaman publik memakai akun database `oft_publik`, yang tidak bisa membaca tabel orang.

## Memulihkan cadangan

Setelah cadangan dipulihkan dan sebelum situs dibuka, jalankan `jalankanDaftarHapus` dengan isi tabel `daftar_hapus` terbaru. Tanpa langkah ini, nama yang sudah dihapus bisa muncul lagi.

## Batas yang perlu diketahui

- Surat bisa terkirim dua kali bila server mati tepat setelah penyedia email menerimanya. Nomor suratnya tetap sama, jadi sebagian penyedia membuang yang kedua.
- Kontributor hanya memakai data buatan.
