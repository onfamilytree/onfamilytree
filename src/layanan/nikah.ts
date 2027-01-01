import { randomInt } from 'node:crypto';
import type { Klien } from '../db.ts';
import { transaksi } from '../db.ts';
import { Galat, tidakAda } from '../galat.ts';
import type { Pelaku } from './pohon.ts';
import { jaga } from './batas.ts';
import { saksiCerai } from './jodoh.ts';
import { beriOrang } from './kabar.ts';
const HURUF = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; // tanpa 0, 1, I, L, O supaya tidak salah baca
export const kodeBaru = () => Array.from({ length: 8 }, () => HURUF[randomInt(HURUF.length)]).join('');
export const rapikan = (k: string) => k.toUpperCase().replace(/[^A-Z0-9]/g, '');
export const tulis = (k: string) => k.slice(0, 4) + '-' + k.slice(4);

async function pemilik(k: Klien, kode: string, pencari: string) {
  const r = await k.query("select o.id, o.nama, o.lahir_tahun, o.kota, a.kode, array(select x.nama from hubungan_anak h join orang x on x.id=h.ortu where h.anak=o.id and x.nama is not null and (x.wafat or x.izin='setuju') order by x.jk) ortu from akun a join orang o on o.akun_id=a.id where a.kode=$1 and a.dibekukan is null and not a.remaja and not o.wafat and not tersembunyi(o.id, $2)", [rapikan(kode), pencari]);
  if (!r.rowCount) throw new Galat(404, 'KODE', 'Kode ini tidak ditemukan. Periksa lagi hurufnya.');
  return r.rows[0];
}
/** Pencarian kode dibatasi 20 kali per jam supaya kode tidak bisa ditebak satu per satu. */
export async function cariKode(p: Pelaku, kode: string) {
  const k = (await import('../db.ts')).kolamApp();
  await jaga(k, 'cari:' + p.akun, 20, 60, 'Terlalu banyak percobaan. Coba lagi dalam satu jam.');
  const o = await pemilik(k, kode, p.orang); return { nama: o.nama, lahirTahun: o.lahir_tahun, kota: o.kota, orangTua: o.ortu, kode: tulis(o.kode) };
}
const menikah = async (k: Klien, id: string) => !!(await k.query("select 1 from pernikahan where status='aktif' and (a=$1 or b=$1)", [id])).rowCount;
const pria = async (k: Klien, id: string) => !!(await k.query("select 1 from orang where id=$1 and jk='L'", [id])).rowCount;
export async function mintaNikah(p: Pelaku, kode: string, tanggal?: string) {
  await cariKode(p, kode);
  return transaksi(async (k) => {
    const o = await pemilik(k, kode, p.orang);
    if (o.id === p.orang) throw new Galat(422, 'DIRI_SENDIRI', 'Ini kodemu sendiri. Masukkan kode pasanganmu.');
    if ((await k.query("select 1 from pernikahan where status='aktif' and $1 in (a, b) and $2 in (a, b)", [p.orang, o.id])).rowCount || ((await menikah(k, p.orang)) && !(await pria(k, p.orang)))) throw new Galat(409, 'SUDAH_MENIKAH', 'Kamu sudah tercatat menikah.');
    const r = await k.query('insert into permintaan_nikah (dari, ke, tanggal) values ($1,$2,$3) on conflict do nothing returning id', [p.orang, o.id, tanggal ?? null]);
    if (!r.rowCount) throw new Galat(409, 'MENUNGGU', 'Permintaan ini masih menunggu jawaban.');
    await beriOrang(k, o.id, 'Ada yang mencatatmu sebagai pasangannya.', 'profil', 'nikah:' + r.rows[0].id);
    return { id: r.rows[0].id };
  });
}
export const daftarNikah = async (k: Klien, p: Pelaku) => ({
  masuk: (await k.query("select m.id, m.tanggal, o.nama, o.lahir_tahun, o.kota, exists (select 1 from pernikahan n where n.status='aktif' and o.id in (n.a, n.b)) menikah from permintaan_nikah m join orang o on o.id=m.dari where m.ke=$1 and m.status='menunggu' and m.setuju_ke is null", [p.orang])).rows,
  aktif: (await k.query("select n.id, o.nama, n.tanggal, (select c.oleh=$1 from minta_cerai c where c.pernikahan=n.id) cerai from pernikahan n join orang o on o.id = case when n.a=$1 then n.b else n.a end where n.status='aktif' and (n.a=$1 or n.b=$1)", [p.orang])).rows,
  boleh: !(await menikah(k, p.orang)) || (await pria(k, p.orang)),
  tunggu: (await k.query("select m.id, o.nama, o.jk='L' menikah from permintaan_nikah m join orang o on o.id=case when m.dari=$1 then m.ke else m.dari end where $1 in (m.dari, m.ke) and m.status='menunggu' and m.setuju_ke is not null", [p.orang])).rows,
  izin: (await k.query("select n.id, o.nama, i.jawaban and i.dijawab > now() - interval '180 days' ya from izin_istri i join pernikahan n on n.id=i.pernikahan join jodoh_poligami g on g.orang in (n.a, n.b) and g.orang<>$1 join orang o on o.id=g.orang where $1 in (n.a, n.b) and n.status<>'berakhir'", [p.orang])).rows,
  saksi: await saksiCerai(k, p) });
/** D8: pasangan baru menjawab lebih dulu, baru semua istri yang tercatat ditanya. Jadi namanya tidak disebut sebelum ia setuju. */
async function lanjutkan(k: Klien, id: string) {
  const m = (await k.query("select m.dari, m.ke, m.tanggal from permintaan_nikah m where m.id=$1 and m.status='menunggu' and m.setuju_ke is not null for update", [id])).rows[0]; if (!m) return;
  for (const x of [m.dari, m.ke].sort()) await k.query('select 1 from orang where id=$1 for update', [x]);
  const lain = (await k.query("select o.id, x.jk from orang x join pernikahan n on n.status='aktif' and x.id in (n.a, n.b) join orang o on o.id=case when n.a=x.id then n.b else n.a end and not o.wafat where x.id in ($1,$2) and o.id not in ($1,$2)", [m.dari, m.ke])).rows as { id: string; jk: string | null }[];
  if (lain.length && (lain.some((x) => x.jk !== 'L') || (await pria(k, m.dari)) === (await pria(k, m.ke)))) throw new Galat(409, 'PERLU_PASANGAN', 'Salah satu dari kalian sudah tercatat menikah, jadi pernikahan ini belum bisa dicatat.');
  for (const x of lain) if ((await k.query('insert into setuju_nikah (permintaan, istri) values ($1,$2) on conflict do nothing', [id, x.id])).rowCount) await beriOrang(k, x.id, 'Ada pertanyaan pribadi yang hanya bisa kamu jawab.', 'beranda');
  const setuju = new Set((await k.query('select istri from setuju_nikah where permintaan=$1 and jawaban', [id])).rows.map((r) => r.istri)); if (!lain.every((x) => setuju.has(x.id))) return;
  await k.query("insert into pernikahan (a, b, status, tanggal) values (least($1::uuid,$2::uuid), greatest($1::uuid,$2::uuid), 'aktif', $3) on conflict (a, b) do update set status='aktif', tanggal=excluded.tanggal", [m.dari, m.ke, m.tanggal]); await k.query("update permintaan_nikah set status='ya', dijawab=now() where id=$1", [id]);
  if (lain.length) for (const o of [m.dari, m.ke]) await beriOrang(k, o, 'Pernikahanmu sudah tercatat.', 'profil');
}
export async function jawabIstri(p: Pelaku, id: string, ya: boolean) {
  return transaksi(async (k) => { const s = (await k.query("update setuju_nikah s set jawaban=$3, dijawab=now() from permintaan_nikah m where s.id=$1 and s.istri=$2 and s.jawaban is null and m.id=s.permintaan and m.status='menunggu' returning m.id, m.dari, m.ke", [id, p.orang, ya])).rows[0]; if (!s) throw tidakAda();
    if (ya) await lanjutkan(k, s.id); else { await k.query("update permintaan_nikah set status='tidak', dijawab=now() where id=$1", [s.id]); for (const o of [s.dari, s.ke]) await beriOrang(k, o, 'Pernikahan ini belum bisa dicatat karena belum semua pihak setuju.', 'profil'); } return { tercatat: true }; });
}
/** D1: resmi setelah pihak lain menjawab dari akunnya sendiri. */
export async function jawabNikah(p: Pelaku, id: string, ya: boolean) {
  return transaksi(async (k) => {
    const m = (await k.query("select dari, tanggal from permintaan_nikah where id=$1 and ke=$2 and status='menunggu' and setuju_ke is null for update", [id, p.orang])).rows[0];
    if (!m) throw tidakAda();
    if (ya) { await k.query('update permintaan_nikah set setuju_ke=now() where id=$1', [id]); await lanjutkan(k, id); }
    else await k.query("update permintaan_nikah set status='tidak', dijawab=now() where id=$1", [id]);
    return { tercatat: true };
  });
}
