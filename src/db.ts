import pg from 'pg';
pg.types.setTypeParser(1082, (v) => v); // tanggal tetap teks YYYY-MM-DD
export type Klien = pg.Pool | pg.PoolClient;
const buat = (url: string | undefined, nama: string) => { if (!url) throw new Error(`Isi ${nama} di berkas .env`); const k = new pg.Pool({ connectionString: url, max: 10 }); k.on('error', (e) => console.error('koneksi database putus:', (e as { code?: string }).code ?? e.name)); return k; }; // tanpa ini, database yang dinyalakan ulang ikut mematikan situs
let app: pg.Pool | undefined, publik: pg.Pool | undefined;
export const kolamApp = () => (app ??= buat(process.env.DATABASE_URL, 'DATABASE_URL'));
export const kolamPublik = () => (publik ??= buat(process.env.DATABASE_PUBLIK_URL, 'DATABASE_PUBLIK_URL'));
export async function transaksi<T>(kerja: (k: pg.PoolClient) => Promise<T>): Promise<T> {
  const k = await kolamApp().connect();
  try { await k.query('begin'); const h = await kerja(k); await k.query('commit'); return h; }
  catch (e) { await k.query('rollback'); throw e; }
  finally { k.release(); }
}
export async function tutup() { await app?.end(); await publik?.end(); app = publik = undefined; }
