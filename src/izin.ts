import type { Klien } from './db.ts';
import { jaga } from './layanan/batas.ts';
import { rapikan } from './layanan/nikah.ts';
import { sidik } from './layanan/pohon.ts';
/** Masa uji: hanya email di EMAIL_UJI yang boleh masuk. Kosong berarti terbuka untuk semua orang. */
export function bolehMasuk(email: unknown, daftar = process.env.EMAIL_UJI): boolean {
  const isi = (daftar ?? '').toLowerCase().split(/[\s,;]+/).filter(Boolean);
  return isi.length === 0 || (typeof email === 'string' && isi.includes(email.trim().toLowerCase()));
}
/** M30: selain daftar di atas, yang boleh masuk adalah pemilik akun yang sudah ada dan orang yang datang lewat undangan atau ajakan kerabat. */
export async function bolehMendaftar(k: Klien, email: string, tautan: { undangan?: unknown; ajak?: unknown } = {}): Promise<boolean> {
  if (bolehMasuk(email) || (await k.query('select 1 from "user" where lower(email)=$1 union all select 1 from izin_masuk where email=$1', [email])).rowCount) return true;
  const { undangan, ajak } = tautan, teks = (x: unknown): x is string => typeof x === 'string' && x.length > 0 && x.length <= 80; if (!teks(undangan) && !teks(ajak)) return false;
  const dari = (await k.query(teks(undangan) ? 'select u.dari id from undangan u join akun a on a.id=u.dari where u.sidik=$1 and u.dipakai is null and u.kedaluwarsa > now() and a.dibekukan is null' : 'select id from akun where kode=$1 and dibekukan is null and not remaja', [teks(undangan) ? sidik(undangan) : rapikan(ajak as string)])).rows[0]?.id as string | undefined; if (!dari) return false;
  await jaga(k, 'ajakmasuk:' + dari, 30, 1440, 'Tautan ini sudah dipakai banyak orang hari ini. Coba lagi besok.');
  await k.query('insert into izin_masuk (email, dari) values ($1,$2) on conflict do nothing', [email, dari]); return true;
}
