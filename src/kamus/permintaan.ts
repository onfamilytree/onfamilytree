import { cookies, headers } from 'next/headers';
import { kata, pilihBahasa } from '../bahasa.ts';
import { kamusUntuk } from './muat.ts';
/** Bahasa pengunjung saat halaman disusun di server. */
export async function bahasaPengunjung() {
  const kode = pilihBahasa((await cookies()).get('bahasa')?.value, (await headers()).get('accept-language'), decodeURIComponent((await cookies()).get('zona')?.value ?? '')), kamus = kamusUntuk(kode);
  return { kode, kamus, t: (s: string, ...isi: unknown[]) => kata(kamus, s, ...isi) };
}
