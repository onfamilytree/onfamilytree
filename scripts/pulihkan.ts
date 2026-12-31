// Dijalankan setelah pg_restore dan sebelum aplikasi dibuka: menghapus lagi data orang yang sudah minta dihapus (J7).
//   node --experimental-strip-types scripts/pulihkan.ts daftar-hapus.csv
import { readFileSync } from 'node:fs';
import { tutup } from '../src/db.ts';
import { jalankanDaftarHapus } from '../src/layanan/privasi.ts';
const isi = readFileSync(process.argv[2], 'utf8').split('\n').filter(Boolean).map((b) => { const [jenis, nomor] = b.split(','); return { jenis, nomor }; });
console.log('dijalankan untuk', await jalankanDaftarHapus(isi), 'nomor'); await tutup();
