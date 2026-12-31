import type { Klien } from '../db.ts';
import type { Pelaku } from './pohon.ts';
/** Pemberitahuan di aplikasi (O8). `tunggal` mencegah kabar yang sama muncul dua kali. */
export const beri = (k: Klien, akun: string | null | undefined, teks: string, tuju = '', tunggal?: string) => akun ? k.query('insert into notifikasi (akun_id, teks, tuju, tunggal) values ($1,$2,$3,$4) on conflict (tunggal) do nothing', [akun, teks, tuju, tunggal ?? null]) : Promise.resolve();
export const beriOrang = async (k: Klien, orang: string, teks: string, tuju = '', tunggal?: string) => beri(k, (await k.query('select akun_id from orang where id=$1', [orang])).rows[0]?.akun_id, teks, tuju, tunggal);
export const daftarKabar = async (k: Klien, p: Pelaku) => (await k.query('select id, teks, tuju, dibuat, dibaca is null baru from notifikasi where akun_id=$1 order by id desc limit 50', [p.akun])).rows;
export async function bacaKabar(k: Klien, p: Pelaku) { await k.query('update notifikasi set dibaca=now() where akun_id=$1 and dibaca is null', [p.akun]); return { selesai: true }; }
