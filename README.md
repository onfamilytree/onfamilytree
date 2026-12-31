# OnFamilyTree, server tahap awal

Pohon keluarga yang diakui keluarganya sendiri. Lisensi AGPL-3.0.

Kode ini berisi login, pohon keluarga, verifikasi, kode keluarga, pernikahan, unduh data, dan hapus akun. Beranda, pohon, dan verifikasi sudah mengikuti desain. Halaman lain masih sederhana, dan bahasanya baru Indonesia. Rancangan lengkapnya ada di [docs/PRD.md](docs/PRD.md), dan status tiap fungsi ada di [STATUS.md](STATUS.md).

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
4. Tambah email penguji: `/opt/onfamilytree/scripts/vps.sh izinkan nama@contoh.com`. Selama `EMAIL_UJI` terisi, email lain tidak bisa masuk.

Alamat marga seperti `kim.onfamilytree.com` belum dibuat. Alamat itu butuh sertifikat bintang, yang memerlukan akses ke DNS.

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
| `src/layanan` | Pohon, verifikasi, pernikahan, privasi, dan surat |
| `src/gambar` | Susunan pohon dan jalur ke saudara jauh |
| `app` | Layar |
| `app/api` | Satu pintu masuk untuk semua permintaan |
| `db` | Tabel dan hak akses. Berkas baru dijalankan berurutan |
| `scripts` | Pemasangan database dan pekerja surat |
| `video` | Sumber video penjelasan di halaman depan |
| `docs` | PRD, tinjauan teknis, dan rencana kerja |
| `uji` | Uji aturan dan uji server |

Aturan penting: nama orang hanya boleh keluar lewat fungsi `saring` di `src/layanan/pohon.ts`. Halaman publik memakai akun database `oft_publik`, yang tidak bisa membaca tabel orang.

## Memulihkan cadangan

Setelah cadangan dipulihkan dan sebelum situs dibuka, jalankan `jalankanDaftarHapus` dengan isi tabel `daftar_hapus` terbaru. Tanpa langkah ini, nama yang sudah dihapus bisa muncul lagi.

## Batas yang perlu diketahui

- Surat bisa terkirim dua kali bila server mati tepat setelah penyedia email menerimanya. Nomor suratnya tetap sama, jadi sebagian penyedia membuang yang kedua.
- Kontributor hanya memakai data buatan.
