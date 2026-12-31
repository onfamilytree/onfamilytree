import type { Klien } from '../db.ts';
import { transaksi } from '../db.ts';
import { Galat, tidakAda } from '../galat.ts';
import { alamatSah, slugMarga } from '../aturan/marga.ts';
import type { Pelaku } from './pohon.ts';
export type Tulisan = { slug: string; judul: string; kategori: string; ringkas: string; isi: string; sumber: string; pemeriksa: string; urut: number; tayang: boolean };
const admin = (p: Pelaku) => { if (p.peran !== 'admin') throw tidakAda(); };
const KOLOM = { tulisan: ['slug', 'judul', 'kategori', 'ringkas', 'isi', 'sumber', 'pemeriksa', 'urut', 'tayang'], marga_contoh: ['slug', 'nama', 'asal', 'besar', 'tampil'] } as const;
type Tabel = keyof typeof KOLOM;
export const daftarIsi = async (k: Klien, p: Pelaku) => { admin(p); return { tulisan: (await k.query('select slug, judul, kategori, ringkas, isi, sumber, pemeriksa, urut, tayang from tulisan order by kategori, urut, judul')).rows, marga: (await k.query('select slug, nama, asal, besar, tampil from marga_contoh order by nama')).rows, riwayat: (await k.query('select id, tabel, kunci, lama is null baru, waktu from riwayat_isi order by id desc limit 40')).rows }; };
async function simpan(k: import('pg').PoolClient, p: Pelaku, t: Tabel, d: Record<string, unknown> | null, kunci: string) {
  const lama = (await k.query(`select ${KOLOM[t].join(', ')} from ${t} where slug=$1 for update`, [kunci])).rows[0] ?? null, K = KOLOM[t];
  await k.query('insert into riwayat_isi (tabel, kunci, lama, akun_id) values ($1,$2,$3,$4)', [t, kunci, lama, p.akun]);
  if (!d) await k.query(`delete from ${t} where slug=$1`, [kunci]);
  else await k.query(`insert into ${t} (${K.join(', ')}) values (${K.map((_, i) => '$' + (i + 1)).join(', ')}) on conflict (slug) do update set ${K.slice(1).map((x) => `${x}=excluded.${x}`).join(', ')}${t === 'tulisan' ? ', diubah=now()' : ''}`, K.map((x) => d[x]));
}
export async function simpanTulisan(p: Pelaku, d: Omit<Tulisan, 'slug'> & { slug?: string }) { admin(p); const slug = d.slug || slugMarga(d.judul).slice(0, 80).replace(/-+$/, ''); if (!/^[a-z0-9][a-z0-9-]{1,78}[a-z0-9]$/.test(slug)) throw new Galat(422, 'JUDUL', 'Tulis judul dengan huruf Latin.'); return transaksi(async (k) => { if (!d.slug && (await k.query('select 1 from tulisan where slug=$1', [slug])).rowCount) throw new Galat(409, 'SUDAH_ADA', 'Sudah ada tulisan dengan judul ini.'); await simpan(k, p, 'tulisan', { ...d, slug }, slug); return { slug }; }); }
export async function simpanMargaContoh(p: Pelaku, d: { nama: string; asal: string; besar: number; tampil: boolean }) { admin(p); const slug = slugMarga(d.nama); if (!alamatSah(slug)) throw new Galat(422, 'MARGA', 'Tulis marga dengan huruf Latin, misalnya Nasution atau Lim.'); return transaksi(async (k) => { await simpan(k, p, 'marga_contoh', { ...d, slug }, slug); return { slug }; }); }
/** M22: setiap perubahan bisa dikembalikan, termasuk isi yang baru dibuat. */
export async function kembalikanIsi(p: Pelaku, nomor: number) { admin(p); return transaksi(async (k) => { const r = (await k.query('select tabel, kunci, lama from riwayat_isi where id=$1', [nomor])).rows[0]; if (!r) throw tidakAda(); await simpan(k, p, r.tabel, r.lama, r.kunci); return { tercatat: true }; }); }
export const tulisanTayang = async (k: Klien) => (await k.query('select slug, judul, kategori, ringkas from tulisan_tayang order by kategori, urut, judul')).rows as Pick<Tulisan, 'slug' | 'judul' | 'kategori' | 'ringkas'>[];
export const satuTulisan = async (k: Klien, slug: string) => (await k.query('select * from tulisan_tayang where slug=$1', [slug])).rows[0] as (Tulisan & { diubah: Date }) | undefined;
export const margaContoh = async (k: Klien) => (await k.query('select slug, nama, asal, besar, tampil from marga_contoh')).rows as { slug: string; nama: string; asal: string; besar: number; tampil: boolean }[];
