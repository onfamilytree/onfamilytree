// Mengirim surat dan menjalankan tugas harian. Jalankan terpisah dari situs: npm run kerja
import { PgBoss } from 'pg-boss';
import { kolamApp, tutup } from '../src/db.ts';
import { kirimSatu, pengirimSmtp } from '../src/layanan/surat.ts';
import { tugasHarian } from '../src/layanan/privasi.ts';
const boss = new PgBoss({ connectionString: process.env.DATABASE_ADMIN_URL });
boss.on('error', (e) => console.error('tugas gagal:', e.name));
await boss.start(); await boss.createQueue('harian');
await boss.schedule('harian', '17 3 * * *', {}, { tz: 'Asia/Jakarta' });
await boss.work('harian', async () => { const h = await tugasHarian(); console.log('tugas harian selesai, nama dihapus:', h.dihapus); });
const kirim = pengirimSmtp(); let jalan = true;
for (const s of ['SIGINT', 'SIGTERM'] as const) process.on(s, () => { jalan = false; });
console.log('pekerja siap');
while (jalan) if (!(await kirimSatu(kolamApp(), kirim))) await new Promise((r) => setTimeout(r, 1500));
await boss.stop(); await tutup();
