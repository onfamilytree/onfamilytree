# Contributing

[Bahasa Indonesia](#ikut-membantu) is below.

## What helps most right now

| If you are | You could |
| --- | --- |
| A native speaker of English, Mandarin, German, Japanese, or Arabic | Correct sentences in `src/kamus/kamus.json`. They have not been checked by native speakers yet |
| From a family with its own kinship rules | Describe them in an issue: who passes on the surname, what relatives are called, which marriages are not allowed |
| A surname historian | Add related spellings to `EJAAN` in `src/aturan/marga.ts`, or write an article with sources |
| A developer | Family branches (G9), GEDCOM import (B15), or off-server backups (O4). See [STATUS.md](STATUS.md) |
| A security researcher | Review the encrypted chat in `src/chat`. Report problems as described in [SECURITY.md](SECURITY.md) |

## Before you send a change

1. Open an issue before starting a large change.
2. Use made-up data. Never put a real person's name, photo, or family tree in code, issues, or screenshots.
3. Add a test for every rule you change. Run `npm run types`, `npm test`, and `npm run build`.
4. Names may leave the server only through `saring` in `src/layanan/pohon.ts`.

You can write issues and pull requests in English or Indonesian. Contributions are licensed under AGPL-3.0, like the project.

# Ikut membantu

## Yang paling membantu sekarang

| Kalau kamu | Kamu bisa |
| --- | --- |
| Penutur asli Inggris, Mandarin, Jerman, Jepang, atau Arab | Membetulkan kalimat di `src/kamus/kamus.json`. Belum ada penutur asli yang memeriksanya |
| Berasal dari keluarga dengan aturan sendiri | Menjelaskannya di issue: marga turun dari siapa, sebutan kerabat, dan pernikahan yang dilarang |
| Peneliti marga | Menambah ejaan yang berhubungan di `EJAAN`, berkas `src/aturan/marga.ts`, atau menulis artikel dengan sumber |
| Programmer | Cabang keluarga (G9), impor GEDCOM (B15), atau cadangan di luar server (O4). Lihat [STATUS.md](STATUS.md) |
| Peneliti keamanan | Memeriksa chat terenkripsi di `src/chat`. Cara melapornya ada di [SECURITY.md](SECURITY.md) |

## Sebelum mengirim perubahan

1. Buka issue sebelum mengerjakan perubahan besar.
2. Pakai data buatan. Jangan pernah memasukkan nama, foto, atau silsilah orang sungguhan ke kode, issue, atau tangkapan layar.
3. Tambahkan uji untuk setiap perubahan aturan. Jalankan `npm run types`, `npm test`, dan `npm run build`.
4. Nama orang hanya boleh keluar dari server lewat fungsi `saring` di `src/layanan/pohon.ts`.

Issue dan pull request boleh berbahasa Indonesia atau Inggris. Kontribusimu dilisensikan dengan AGPL-3.0, sama seperti proyek ini.
