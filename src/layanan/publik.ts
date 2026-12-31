import type { Klien } from '../db.ts';
import { kolamApp } from '../db.ts';
import { Galat } from '../galat.ts';
import type { Bahasa } from '../bahasa.ts';
import { catat, jaga } from './batas.ts';
import type { Pelaku } from './pohon.ts';
const petugas = (p: Pelaku) => { if (p.peran !== 'moderator' && p.peran !== 'admin') throw new Galat(403, 'PERAN', 'Halaman ini hanya untuk petugas.'); };
const jatah = async (jenis: string, asal: string) => { const k = kolamApp(); await jaga(k, jenis + ':' + asal, 5, 60, 'Terlalu banyak kiriman. Coba lagi dalam satu jam.'); await catat(k, jenis + ':' + asal); };
export async function ikutTunggu(d: { kota: string; email: string }, asal: string) { await jatah('tunggu', asal); await kolamApp().query('insert into daftar_tunggu (email, kota) values (lower($1), $2) on conflict (email) do update set kota = excluded.kota', [d.email, d.kota]); return { tercatat: true }; }
export async function kirimPesan(d: { perihal: string; email: string; isi: string }, asal: string) { await jatah('pesan', asal); await kolamApp().query('insert into pesan_masuk (perihal, email, isi) values ($1, $2, $3)', [d.perihal, d.email, d.isi]); return { tercatat: true }; }
export async function daftarPesan(k: Klien, p: Pelaku) { petugas(p); return { pesan: (await k.query('select id, perihal, email, isi, dibuat from pesan_masuk where selesai is null order by dibuat limit 100')).rows, tunggu: (await k.query('select kota, count(*)::int n from daftar_tunggu group by kota order by n desc, kota limit 100')).rows }; }
export async function selesaikanPesan(k: Klien, p: Pelaku, id: string) { petugas(p); await k.query('delete from pesan_masuk where id = $1', [id]); return { selesai: true }; }
export async function aturBahasa(k: Klien, p: Pelaku, b: Bahasa) { await k.query('update akun set bahasa = $2 where id = $1', [p.akun, b]); return { bahasa: b }; }
