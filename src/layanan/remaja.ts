import type { Klien } from '../db.ts';
import { kolamApp, transaksi } from '../db.ts';
import { jenisAkun } from '../aturan/index.ts';
import { Galat, tidakAda } from '../galat.ts';
import { jaga } from './batas.ts';
import { fiturNyala } from './jodoh.ts';
import { beri, beriOrang } from './kabar.ts';
import { kodeBaru, rapikan } from './nikah.ts';
import type { Pelaku } from './pohon.ts';
import { hapusAkun } from './privasi.ts';
/** A7: selain ini, semua alamat menolak akun remaja, termasuk yang ditambahkan nanti. */
export const BOLEH_REMAJA = new Set(['GET aku', 'GET pohon', 'GET orang/:', 'GET foto/:', 'GET cerita', 'POST cerita', 'DELETE cerita/:', 'GET kabar', 'POST kabar', 'GET izin', 'GET data', 'POST bahasa', 'GET dorong', 'POST dorong', 'POST lapor', 'DELETE akun', 'GET remajaku', 'POST dewasa']);
const hariIni = () => new Date().toISOString().slice(0, 10);
const DEWASA = "a.lahir <= current_date - interval '18 years'";
/** A6: anak masuk dengan emailnya sendiri, lalu menulis kode keluarga orang tuanya. */
export async function mintaRemaja(akun: string, d: { nama: string; lahir: string; jk: 'L' | 'P'; kode: string }) {
  await jaga(kolamApp(), 'remaja:' + akun, 10, 1440, 'Terlalu banyak percobaan. Coba lagi besok.'); // di luar transaksi, supaya percobaan yang gagal tetap terhitung
  return transaksi(async (k) => {
    if (!(await fiturNyala(k, 'remaja'))) throw new Galat(404, 'REMAJA_TUTUP', 'Akun remaja belum dibuka.');
    if (jenisAkun(d.lahir, hariIni()) !== 'remaja') throw new Galat(422, 'USIA', 'Akun remaja untuk usia 13 sampai 17 tahun.');
    if ((await k.query('select 1 from akun where id=$1', [akun])).rowCount) throw new Galat(409, 'SUDAH_ADA', 'Akun ini sudah punya profil.');
    const o = (await k.query(`select o.id from akun a join orang o on o.akun_id=a.id where a.kode=$1 and a.dibekukan is null and not o.wafat and o.terverifikasi_pada is not null and ${DEWASA}`, [rapikan(d.kode)])).rows[0];
    if (!o) throw new Galat(404, 'KODE', 'Kode ini tidak ditemukan, atau orang tuamu belum terverifikasi. Tanyakan lagi ke orang tuamu.');
    await k.query('insert into minta_remaja (akun, nama, lahir, jk, ortu) values ($1,$2,$3,$4,$5) on conflict (akun) do update set nama=excluded.nama, lahir=excluded.lahir, jk=excluded.jk, ortu=excluded.ortu, dibuat=now()', [akun, d.nama, d.lahir, d.jk, o.id]);
    await beriOrang(k, o.id, 'Anakmu ingin membuat akun remaja.', 'beranda', `remaja:${akun}:${o.id}`); return { menunggu: true };
  });
}
export const keadaanRemaja = async (k: Klien, akun: string) => ({ buka: await fiturNyala(k, 'remaja'), menunggu: !!(await k.query('select 1 from minta_remaja where akun=$1', [akun])).rowCount });
export async function batalRemaja(k: Klien, akun: string) { await k.query('delete from minta_remaja where akun=$1', [akun]); return { terhapus: true }; }
/** Yang dilihat orang tua di Beranda dan Profil. */
export const anakku = async (k: Klien, p: Pelaku) => ({
  minta: (await k.query('select akun, nama, extract(year from lahir)::int tahun from minta_remaja where ortu=$1 order by dibuat', [p.orang])).rows,
  pilihan: (await k.query('select o.id, o.nama from hubungan_anak h join orang o on o.id=h.anak where h.ortu=$1 and o.akun_id is null and not o.wafat and o.nama is not null order by o.nama', [p.orang])).rows,
  akun: (await k.query('select o.id, o.nama from akun a join orang o on o.akun_id=a.id where a.wali=$1 and a.remaja order by o.nama', [p.orang])).rows });
export async function putuskanRemaja(p: Pelaku, akun: string, d: { setuju: boolean; orang?: string; versiTeks: string }) {
  return transaksi(async (k) => {
    const m = (await k.query('delete from minta_remaja where akun=$1 and ortu=$2 returning *, lahir::text lahir_teks', [akun, p.orang])).rows[0]; if (!m) throw tidakAda();
    if (!d.setuju) return { tercatat: true };
    if (!(await fiturNyala(k, 'remaja')) || !(await k.query('select 1 from orang where id=$1 and terverifikasi_pada is not null', [p.orang])).rowCount) throw new Galat(403, 'BELUM_TERVERIFIKASI', 'Kamu perlu terverifikasi dulu.');
    for (let i = 0; ; i++) { if ((await k.query('insert into akun (id, lahir, kode, wali, remaja) values ($1,$2,$3,$4,true) on conflict (kode) do nothing', [akun, m.lahir_teks, kodeBaru(), p.orang])).rowCount) break; if (i > 9) throw new Error('KODE_PENUH'); }
    await k.query("insert into persetujuan (akun_id, tujuan, versi_teks) values ($1,'remaja_oleh_orang_tua',$2)", [akun, d.versiTeks]);
    let id = d.orang;
    if (id) { if (!(await k.query("update orang o set akun_id=$1, nama=coalesce(nama,$3), jk=coalesce(jk,$4), lahir_tahun=$5, izin='setuju', versi=versi+1 where id=$2 and akun_id is null and not wafat and exists (select 1 from hubungan_anak h where h.anak=o.id and h.ortu=$6)", [akun, id, m.nama, m.jk, +m.lahir_teks.slice(0, 4), p.orang])).rowCount) throw tidakAda(); }
    else { id = (await k.query("insert into orang (akun_id, nama, jk, lahir_tahun, izin, dibuat_oleh) values ($1,$2,$3,$4,'setuju',$5) returning id", [akun, m.nama, m.jk, +m.lahir_teks.slice(0, 4), p.akun])).rows[0].id; await k.query('insert into hubungan_anak (ortu, anak) values ($1,$2)', [p.orang, id]); }
    await beri(k, akun, 'Orang tuamu menyetujui akunmu.', 'beranda'); return { orang: id };
  });
}
/** Orang tua bisa menutup akun anaknya kapan saja. Catatan anaknya di pohon tetap milik orang tuanya. */
export async function tutupRemaja(p: Pelaku, orang: string) {
  const a = await transaksi(async (k) => { const r = (await k.query('select a.id, a.peran, o.nama, o.lahir_tahun from akun a join orang o on o.akun_id=a.id where o.id=$1 and a.wali=$2 and a.remaja', [orang, p.orang])).rows[0]; if (!r) throw tidakAda(); return r; });
  await hapusAkun({ akun: a.id, orang, peran: a.peran, remaja: true });
  await transaksi((k) => k.query("update orang set nama=$2, lahir_tahun=$3, panggilan=null, izin='belum', dibuat_oleh=$4, versi=versi+1 where id=$1 and akun_id is null", [orang, a.nama, a.lahir_tahun, p.akun])); return { terhapus: true };
}
/** Marga yang ceritanya boleh ditulis anak ini, mengikuti orang tuanya, dan apakah ia sudah boleh pindah ke akun penuh. */
export const remajaku = async (k: Klien, p: Pelaku) => ({ dewasa: !!(await k.query(`select 1 from akun a where a.id=$1 and ${DEWASA}`, [p.akun])).rowCount, marga: (await k.query('select m.slug, m.nama from akun a join marga_ikut i on i.orang=a.wali join marga m on m.slug=i.slug where a.id=$1 order by m.nama', [p.akun])).rows });
/** A9: di usia 18, persetujuannya diberikan sendiri. */
export async function jadiDewasa(p: Pelaku, versiTeks: string) {
  return transaksi(async (k) => { if (!(await k.query(`update akun a set remaja=false, wali=null where a.id=$1 and a.remaja and ${DEWASA}`, [p.akun])).rowCount) throw new Galat(422, 'USIA', 'Akun penuh terbuka saat kamu berusia 18 tahun.'); await k.query("insert into persetujuan (akun_id, tujuan, versi_teks) values ($1,'silsilah',$2)", [p.akun, versiTeks]); return { tercatat: true }; });
}
