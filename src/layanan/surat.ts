import nodemailer from 'nodemailer';
import { kataServer, type Bahasa } from '../bahasa.ts';
import { kamusUntuk } from '../kamus/muat.ts';
import type { Klien } from '../db.ts';
export type Surat = { ke: string; judul: string; isi: string; tunggal?: string; bahasa?: Bahasa; menit?: number };
/** Surat ditulis ke antrean dulu. `tunggal` mencegah satu orang menerima surat yang sama dua kali (O3). */
/** Surat memakai bahasa akun penerimanya. Orang yang belum punya akun memakai bahasa yang ia pilih di situs. */
export async function tulisSurat(k: Klien, s: Surat) {
  const b = s.bahasa ?? ((await k.query('select a.bahasa from akun a join "user" u on u.id = a.id where lower(u.email) = lower($1)', [s.ke])).rows[0]?.bahasa as Bahasa | undefined) ?? 'id', K = kamusUntuk(b), isi = s.isi.split('\n').map((x) => (x.trim() ? kataServer(K, x) : x)).join('\n');
  await k.query('insert into surat (tunggal, ke, judul, isi, habis) values ($1,$2,$3,$4, now() + make_interval(mins => $5)) on conflict (tunggal) do nothing', [s.tunggal ?? null, s.ke, kataServer(K, s.judul), isi, s.menit ?? null]);
}
export type Pengirim = (s: { id: string; ke: string; judul: string; isi: string }) => Promise<void>;
export const pengirimSmtp = (): Pengirim => {
  const url = process.env.SMTP_URL, dari = process.env.SURAT_DARI;
  if (!url || !dari) return async (s) => { console.log(`[surat contoh, tidak dikirim] nomor ${s.id}`); };
  const kurir = nodemailer.createTransport(url);
  return async (s) => { await kurir.sendMail({ from: dari, to: s.ke, subject: s.judul, text: s.isi, messageId: `<${s.id}@onfamilytree.com>` }); };
};
/** Satu surat per transaksi. Bila server mati di tengah jalan, surat itu tetap di antrean. Yang gagal dicoba lagi setelah 1, 2, 4, 8 menit dan seterusnya, paling banyak 12 kali (sekitar 3 hari). */
export async function kirimSatu(k: import('pg').Pool, kirim: Pengirim): Promise<boolean> {
  const c = await k.connect();
  try {
    await c.query('begin');
    const r = await c.query('select id, ke, judul, isi from surat where terkirim is null and gagal < 12 and coba_lagi <= now() and (habis is null or habis > now()) order by habis nulls last, dibuat limit 1 for update skip locked');
    if (!r.rowCount) { await c.query('commit'); return false; }
    try { await kirim(r.rows[0]); await c.query("update surat set terkirim = now(), isi = '' where id = $1", [r.rows[0].id]); }
    catch (e) { console.error('surat gagal', (e as { code?: string }).code ?? 'lain', (e as { responseCode?: number }).responseCode ?? ''); await c.query('update surat set coba_lagi = now() + make_interval(mins => (2 ^ gagal)::int), gagal = gagal + 1 where id = $1', [r.rows[0].id]); }
    await c.query('commit'); return true;
  } catch (e) { await c.query('rollback'); throw e; } finally { c.release(); }
}
