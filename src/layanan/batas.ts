import type { Klien } from '../db.ts';
import { Galat } from '../galat.ts';
import { createHash } from 'node:crypto';
/** Email dan nomor akun tidak ditulis apa adanya, hanya sidiknya. */
const samar = (k: string) => k.split(':')[0] + ':' + createHash('sha256').update((process.env.BETTER_AUTH_SECRET ?? '') + k).digest('base64url');
export async function hitung(k: Klien, kunci: string, menit: number): Promise<number> {
  return (await k.query("select count(*)::int n from batas where kunci = $1 and waktu > now() - make_interval(mins => $2)", [samar(kunci), menit])).rows[0].n;
}
export const catat = (k: Klien, kunci: string) => k.query('insert into batas (kunci) values ($1)', [samar(kunci)]);
export async function jaga(k: Klien, kunci: string, maks: number, menit: number, pesan: string) {
  if ((await hitung(k, kunci, menit)) >= maks) throw new Galat(429, 'TERLALU_SERING', pesan);
  await catat(k, kunci);
}
