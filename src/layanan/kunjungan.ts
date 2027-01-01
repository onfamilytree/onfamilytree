import { createHmac, randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { open, type CityResponse, type Reader } from 'maxmind';
import type { Klien } from '../db.ts';
import { tidakAda } from '../galat.ts';
import { alamatSah } from '../aturan/marga.ts';
import type { Pelaku } from './pohon.ts';
/** M29: menghitung pengunjung tanpa menyimpan siapa mereka. Alamat internet hanya dipakai sesaat untuk menebak kota. */
const ROBOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|curl|wget|python/i;
const HALAMAN = new Set(['', 'panduan', 'tulisan', 'tentang', 'saudara-jauh', 'dukung', 'developer', 'privasi', 'jodoh', 'bantuan', 'faq', 'hapus-data']);
const ASAL: [RegExp, string][] = [[/(^|\.)threads\.(net|com)$/, 'Threads'], [/(^|\.)instagram\.com$/, 'Instagram'], [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, 'Facebook'], [/(^|\.)(whatsapp\.com|wa\.me)$/, 'WhatsApp'], [/(^|\.)google\.[a-z.]+$/, 'Google'], [/(^|\.)bing\.com$/, 'Bing'], [/(^|\.)(youtube\.com|youtu\.be)$/, 'YouTube'], [/(^|\.)tiktok\.com$/, 'TikTok'], [/(^|\.)github\.com$/, 'GitHub'], [/(^|\.)(t\.co|x\.com|twitter\.com)$/, 'X'], [/(^|\.)linkedin\.com$/, 'LinkedIn']];
const CAP = new Map(ASAL.map(([, n]) => [n.toLowerCase(), n]));
export type Kunjungan = { jalur: string; asal?: string; dari?: string; bahasa: string; video?: boolean };
/** Nama halaman dari alamatnya. Alamat yang tidak dikenal tidak disalin, karena bisa berisi kode undangan. */
export function namaHalaman(jalur: string, sub?: string): { halaman: string; marga?: string } {
  const [a = '', b = ''] = jalur.split('?')[0].split('/').filter(Boolean), marga = sub ?? (a === 'marga' ? b : undefined);
  if (marga !== undefined) return alamatSah(marga) ? { halaman: 'marga', marga } : { halaman: 'lain' };
  if (a === 'tulisan' && /^[a-z0-9-]{1,80}$/.test(b)) return { halaman: 'tulisan/' + b };
  return { halaman: HALAMAN.has(a) ? a || 'depan' : 'lain' };
}
/** Aplikasi chat biasanya tidak menyebut asalnya, jadi tautan boleh diberi tanda, misalnya /?dari=whatsapp. */
export function namaAsal(asal: string | undefined, dari: string | undefined, ua: string, situs: string): string {
  if (dari && /^[a-z0-9-]{1,30}$/i.test(dari)) return CAP.get(dari.toLowerCase()) ?? dari.toLowerCase();
  let h = ''; try { h = asal ? new URL(asal).hostname.toLowerCase().replace(/^www\./, '') : ''; } catch { /* asal yang rusak dianggap kosong */ }
  if (h && h !== situs && !h.endsWith('.' + situs)) return ASAL.find(([r]) => r.test(h))?.[1] ?? h.slice(0, 80);
  return /Barcelona/.test(ua) ? 'Threads' : /Instagram/.test(ua) ? 'Instagram' : /FBAN|FBAV/.test(ua) ? 'Facebook' : 'langsung';
}
let peta: Promise<Reader<CityResponse>[]> | undefined;
type Tempat = { city?: string; country_code?: string };
export async function tempat(ip: string): Promise<{ negara: string; kota: string }> {
  const d = join(process.cwd(), 'node_modules/@ip-location-db/dbip-city-mmdb/dbip-city-ipv'), v6 = ip.includes(':') && !/^::ffff:/i.test(ip);
  try {
    const t = (await (peta ??= Promise.all([open<CityResponse>(d + '4.mmdb'), open<CityResponse>(d + '6.mmdb')])))[v6 ? 1 : 0].get(ip.replace(/^::ffff:/i, '')) as Tempat | null, negara = t?.country_code ?? '';
    return { negara, kota: negara && t?.city ? negara + '|' + t.city.replace(/\s*\(.*$/, '').replace(/^(Central|North|South|West|East) (?=Jakarta$)/, '').slice(0, 80) : '' };
  } catch { return { negara: '', kota: '' }; } // tanpa data lokasi, kunjungan tetap dihitung
}
// Pengunjung yang sama dikenali hanya di memori, dengan kunci acak yang diganti tiap hari. Situs yang dinyalakan ulang mulai dari kosong.
let hariIni = '', kunci = randomBytes(32), tamu = new Map<string, number>();
const BATAS_LIHAT = 300, BATAS_TAMU = 200_000;
export const hariJakarta = (w = new Date()) => w.toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
export async function catatKunjungan(k: Klien, d: Kunjungan, x: { ip: string; ua: string; situs: string; sub?: string; masuk: boolean }, hari = hariJakarta()) {
  if (!x.ua || ROBOT.test(x.ua)) return;
  if (hari !== hariIni) { hariIni = hari; kunci = randomBytes(32); tamu = new Map(); }
  const sidik = createHmac('sha256', kunci).update(x.ip + '|' + x.ua).digest('base64url'), ke = (tamu.get(sidik) ?? 0) + 1;
  if (ke > BATAS_LIHAT || (ke === 1 && tamu.size >= BATAS_TAMU)) return;
  tamu.set(sidik, ke);
  const isi: [string, string][] = [];
  if (d.video) isi.push(['video', d.bahasa]);
  else { const h = namaHalaman(d.jalur, x.sub); isi.push(['lihat', ''], ['halaman', h.halaman === 'depan' && x.masuk ? 'aplikasi' : h.halaman]); if (h.marga) isi.push(['marga', h.marga]); }
  if (ke === 1) { const t = await tempat(x.ip); isi.push(['orang', ''], ['negara', t.negara], ['kota', t.kota], ['asal', namaAsal(d.asal, d.dari, x.ua, x.situs)], ['alat', /Mobi|Android|iPhone|iPad/i.test(x.ua) ? 'hp' : 'komputer'], ['bahasa', d.bahasa]); }
  isi.sort(([a], [b]) => (a < b ? -1 : 1)); // urutan tetap, supaya dua kunjungan bersamaan tidak saling menunggu
  await k.query('insert into kunjungan (hari, jenis, nilai) select $1, j, n from unnest($2::text[], $3::text[]) u(j, n) on conflict (hari, jenis, nilai) do update set jumlah = kunjungan.jumlah + 1', [hari, isi.map((i) => i[0]), isi.map((i) => i[1])]);
}
export type Angka = { nilai: string; jumlah: number };
export async function ringkasanKunjungan(k: Klien, p: Pelaku, lama: number, hari = hariJakarta()) {
  if (p.peran !== 'admin') throw tidakAda();
  const awal = '$1::date - ($2::int - 1)', a = [hari, lama];
  const harian = (await k.query(`select h::date hari, coalesce(sum(jumlah) filter (where jenis = 'orang'), 0)::int orang, coalesce(sum(jumlah) filter (where jenis = 'lihat'), 0)::int lihat from generate_series((${awal})::timestamp, $1::date::timestamp, '1 day') h left join kunjungan on hari = h::date and jenis in ('orang', 'lihat') group by h order by h`, a)).rows as { hari: string; orang: number; lihat: number }[];
  const r = (await k.query(`select jenis, nilai, sum(jumlah)::int jumlah from kunjungan where hari between ${awal} and $1 and jenis not in ('orang', 'lihat') group by jenis, nilai order by 3 desc, 2`, a)).rows as (Angka & { jenis: string })[];
  const ambil = (j: string) => r.filter((x) => x.jenis === j).slice(0, 10).map(({ nilai, jumlah }) => ({ nilai, jumlah }));
  return {
    harian, sejak: (await k.query('select min(hari) m from kunjungan')).rows[0].m as string | null,
    video: r.filter((x) => x.jenis === 'video').reduce((n, x) => n + x.jumlah, 0),
    akun: (await k.query(`select count(*)::int n from akun where (dibuat at time zone 'Asia/Jakarta')::date between ${awal} and $1`, a)).rows[0].n as number,
    negara: ambil('negara'), kota: ambil('kota'), halaman: ambil('halaman'), marga: ambil('marga'), asal: ambil('asal'), alat: ambil('alat'), bahasa: ambil('bahasa'),
  };
}
