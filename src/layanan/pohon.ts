import type { Klien } from '../db.ts';
import { transaksi } from '../db.ts';
import { Galat, tidakAda } from '../galat.ts';
import { jenisAkun } from '../aturan/index.ts';
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { jaga } from './batas.ts';
import { tulisSurat } from './surat.ts';
import { kodeBaru } from './nikah.ts';
import { latinOrang } from '../latin.ts';

export type Pelaku = { akun: string; orang: string; peran: string; remaja?: boolean };
export type Baris = { id: string; akun_id: string | null; nama: string | null; jk: 'L' | 'P' | null; lahir_tahun: number | null; wafat: boolean; marga: string | null; kota: string | null; izin: string; dibuat_oleh: string | null; versi: number; terverifikasi_pada: Date | null; panggilan: string | null; gelar: string | null; nama_lain: string | null; aksara: string | null; wafat_tahun: number | null; makam: string | null; kisah: string | null; generasi_ke: number | null; budaya: string; pengurus: string | null; tutup?: boolean; foto?: string | null };
export type Simpul = { id: string; nama: string | null; panggilan: string | null; tersembunyi: boolean; jk: string | null; wafat: boolean; lahirTahun: number | null; terverifikasi: boolean; versi: number; aku: boolean; gelar?: string | null; namaLain?: string | null; aksara?: string | null; latin?: string | null; generasiKe?: number | null; punyaAkun?: boolean; foto?: string | null };
const KOLOM = 'id, akun_id, nama, jk, lahir_tahun, wafat, marga, kota, izin, dibuat_oleh, versi, terverifikasi_pada, panggilan, gelar, nama_lain, aksara, wafat_tahun, makam, kisah, generasi_ke, budaya, pengurus';
export const hariIni = () => new Date().toISOString().slice(0, 10);
export const sidik = (t: string) => createHash('sha256').update(t).digest('hex');

export async function pelaku(k: Klien, akun: string): Promise<Pelaku> {
  const r = await k.query('select a.id akun, a.peran, a.dibekukan, a.remaja, o.id orang from akun a join orang o on o.akun_id = a.id where a.id = $1', [akun]);
  if (!r.rowCount) throw new Galat(409, 'BELUM_LENGKAP', 'Isi nama dan tanggal lahirmu dulu.');
  if (r.rows[0].dibekukan) throw new Galat(403, 'DIBEKUKAN', 'Akun ini dibekukan. Kamu bisa mengajukan banding satu kali.');
  return { akun, orang: r.rows[0].orang, peran: r.rows[0].peran, remaja: r.rows[0].remaja };
}
const anakDiBawahUmur = (o: Baris) => !o.wafat && o.lahir_tahun !== null && new Date().getUTCFullYear() - o.lahir_tahun < 18;

/** Satu-satunya tempat yang memutuskan nama siapa yang boleh keluar dari server. B6: anak di bawah 18 tahun tetap ada di silsilah, keluarga dekatnya melihat nama depan, dan isi lengkapnya hanya untuk orang tua dan pencatatnya. */
export function saring(o: Baris, p: Pelaku, ortu: string[], dekat = false): Simpul {
  const aku = o.id === p.orang, anak = anakDiBawahUmur(o);
  const boleh = !o.tutup && (aku || o.wafat || (o.izin === 'setuju' && !anak) || (o.izin === 'belum' && o.dibuat_oleh === p.akun) || (anak && ortu.includes(p.orang)));
  // B4: menunggu, menolak, dan lewat waktu harus tampak persis sama, termasuk nomor versinya
  const sembunyi = !boleh && (o.nama !== null || o.panggilan !== null || ['diundang', 'tolak', 'lewat'].includes(o.izin));
  return { id: o.id, nama: boleh ? o.nama : null, panggilan: sembunyi && dekat ? o.panggilan ?? o.nama?.trim().split(/\s+/)[0].slice(0, 40) ?? null : null, tersembunyi: sembunyi, jk: boleh || sembunyi ? o.jk : null, wafat: o.wafat, lahirTahun: boleh ? o.lahir_tahun : null, terverifikasi: boleh && !!o.terverifikasi_pada, versi: sembunyi ? 0 : o.versi, aku, ...(boleh ? { gelar: o.gelar, namaLain: o.nama_lain, aksara: o.aksara, latin: latinOrang(o.nama, o.nama_lain), generasiKe: o.generasi_ke, punyaAkun: !!o.akun_id, foto: o.foto ?? null } : {}) };
}
export async function ambil(k: Klien, p: Pelaku, id: string, kunci = false): Promise<Baris> {
  const r = await k.query(`select ${KOLOM}, tersembunyi(id, $2) tutup, (select f.id from foto f where f.orang=orang.id) foto from orang where id = $1 and id in (select terjangkau($2)) ${kunci ? 'for update' : ''}`, [id, p.orang]);
  if (!r.rowCount) throw tidakAda();
  return r.rows[0];
}
export const ortuDari = async (k: Klien, id: string) => (await k.query('select o.id, o.jk from hubungan_anak h join orang o on o.id = h.ortu where h.anak = $1', [id])).rows as { id: string; jk: string | null }[];
const catatRiwayat = (k: Klien, orang: string, akun: string, tindakan: string, lama: unknown, baru: unknown) => k.query('insert into riwayat (orang_id, akun_id, tindakan, lama, baru) values ($1,$2,$3,$4,$5)', [orang, akun, tindakan, lama, baru]);

export async function daftar(akun: string, d: { nama: string; lahir: string; jk: 'L' | 'P'; marga?: string; kota?: string; namaLain?: string | null; undangan?: string; versiTeks: string }) {
  const j = jenisAkun(d.lahir, hariIni());
  if (d.lahir > hariIni()) throw new Galat(422, 'TANGGAL', 'Tanggal ini belum terjadi.');
  if (j === 'ditolak') throw new Galat(422, 'USIA', 'Aplikasi ini untuk usia 13 tahun ke atas.');
  if (j === 'remaja') throw new Galat(422, 'REMAJA', 'Usia 13 sampai 17 tahun memakai akun remaja.');
  return transaksi(async (k) => {
    if ((await k.query('select 1 from akun where id = $1', [akun])).rowCount) throw new Galat(409, 'SUDAH_ADA', 'Akun ini sudah punya profil.');
    for (let i = 0; ; i++) { const r = await k.query('insert into akun (id, lahir, kode) values ($1,$2,$3) on conflict (kode) do nothing', [akun, d.lahir, kodeBaru()]); if (r.rowCount) break; if (i > 9) throw new Error('KODE_PENUH'); }
    await k.query("insert into persetujuan (akun_id, tujuan, versi_teks) values ($1,'silsilah',$2)", [akun, d.versiTeks]);
    const isi = [akun, d.nama, d.jk, +d.lahir.slice(0, 4), d.marga ?? null, d.kota ?? null, d.namaLain ?? null];
    if (d.undangan) {
      const u = await k.query('update undangan u set dipakai = now() from orang o where u.sidik = $1 and u.dipakai is null and u.kedaluwarsa > now() and o.id = u.orang_id and o.akun_id is null returning u.orang_id', [sidik(d.undangan)]);
      if (!u.rowCount) throw new Galat(410, 'UNDANGAN', 'Undangan ini sudah dipakai atau kedaluwarsa. Minta undangan baru.');
      await k.query("update orang set akun_id=$1, nama=$2, jk=$3, lahir_tahun=$4, marga=coalesce($5,marga), kota=$6, nama_lain=coalesce($7,nama_lain), izin='setuju', panggilan=null, versi=versi+1 where id=$8", [...isi, u.rows[0].orang_id]);
      return { orang: u.rows[0].orang_id as string };
    }
    const r = await k.query("insert into orang (akun_id, nama, jk, lahir_tahun, marga, kota, nama_lain, izin, dibuat_oleh) values ($1,$2,$3,$4,$5,$6,$7,'setuju',$1) returning id", isi);
    return { orang: r.rows[0].id as string };
  });
}

export type Baru = { relasi: 'ayah' | 'ibu' | 'anak' | 'saudara' | 'pasangan'; terhadap: string; nama: string; jk?: 'L' | 'P'; lahirTahun?: number; wafat?: boolean; marga?: string; lewat?: 'kandung' | 'seayah' | 'seibu'; pasangan?: string; jenis?: 'kandung' | 'tiri' | 'angkat' };
export async function tambah(p: Pelaku, d: Baru) {
  return transaksi(async (k) => {
    await ambil(k, p, d.terhadap, true);
    const buat = async (nama: string | null, jk: string | null) => (await k.query('insert into orang (nama, jk, lahir_tahun, wafat, marga, dibuat_oleh) values ($1,$2,$3,$4,$5,$6) returning id', [nama, jk, nama ? d.lahirTahun ?? null : null, nama ? !!d.wafat : false, nama ? d.marga ?? null : null, p.akun])).rows[0].id as string;
    const garis = (ortu: string, anak: string, jenis = d.jenis ?? 'kandung') => k.query('insert into hubungan_anak (ortu, anak, jenis) values ($1,$2,$3)', [ortu, anak, jenis]);
    const nikah = (a: string, b: string) => k.query('insert into pernikahan (a, b) values (least($1::uuid,$2::uuid), greatest($1::uuid,$2::uuid)) on conflict do nothing', [a, b]);
    const ortu = await ortuDari(k, d.terhadap);
    let id: string;
    if (d.relasi === 'ayah' || d.relasi === 'ibu') {
      const jk = d.relasi === 'ayah' ? 'L' : 'P', ada = ortu.find((o) => o.jk === jk);
      if (ada) {
        const kosong = await k.query('update orang set nama=$1, lahir_tahun=$2, wafat=$3, marga=$4, versi=versi+1, dibuat_oleh=$5 where id=$6 and nama is null and akun_id is null and izin = $7 returning id', [d.nama, d.lahirTahun ?? null, !!d.wafat, d.marga ?? null, p.akun, ada.id, 'belum']);
        if (!kosong.rowCount) throw new Galat(409, 'SUDAH_ADA', d.relasi === 'ayah' ? 'Ayahnya sudah tercatat.' : 'Ibunya sudah tercatat.');
        id = ada.id;
      } else { id = await buat(d.nama, jk); await garis(id, d.terhadap); if (ortu[0]) await nikah(id, ortu[0].id); }
    } else if (d.relasi === 'anak') {
      if (!d.marga) d = { ...d, marga: await margaAnak(k, [d.terhadap, ...(d.pasangan ? [d.pasangan] : [])]) };
      id = await buat(d.nama, d.jk ?? null); await garis(d.terhadap, id);
      if (d.pasangan) { await ambil(k, p, d.pasangan); await garis(d.pasangan, id, d.jenis === 'tiri' ? 'kandung' : d.jenis); await nikah(d.terhadap, d.pasangan); }
    } else if (d.relasi === 'saudara') {
      const semua = !['seayah', 'seibu'].includes(d.lewat ?? '') && ortu.length > 0, perlu = semua ? [] : d.lewat === 'seayah' ? ['L'] : d.lewat === 'seibu' ? ['P'] : ['L', 'P'], ke: string[] = semua ? ortu.map((o) => o.id) : [];
      for (const jk of perlu) { let o = ortu.find((x) => (x.jk ?? '') === jk)?.id; if (!o) { o = await buat(null, jk || null); await garis(o, d.terhadap); } ke.push(o); }
      if (ke.length === 2) await nikah(ke[0], ke[1]);
      id = await buat(d.nama, d.jk ?? null); for (const o of ke) await garis(o, id);
    } else { id = await buat(d.nama, d.jk ?? null); await nikah(d.terhadap, id); }
    await catatRiwayat(k, id, p.akun, 'tambah', null, { nama: d.nama, relasi: d.relasi });
    return { id };
  });
}

/** N1: garis keluarga mengikuti budaya orang tuanya. Minangkabau dari ibu, Batak dan Tionghoa dari ayah. Budaya lain tidak ditebak. */
async function margaAnak(k: Klien, ortu: string[]): Promise<string | undefined> {
  const r = (await k.query('select jk, marga, budaya from orang where id = any($1)', [ortu])).rows, b = r.find((x) => x.budaya !== 'umum')?.budaya;
  return b ? r.find((x) => x.jk === (b === 'minang' ? 'P' : 'L'))?.marga ?? undefined : undefined;
}
/** B21: orang hidup yang punya akun hanya diubah oleh dirinya. Orang wafat diubah kerabat dekat yang terverifikasi, atau pencatatnya. */
export async function bolehUbah(k: Klien, p: Pelaku, o: Baris): Promise<boolean> {
  if (o.akun_id) return o.akun_id === p.akun || (o.wafat && o.pengurus === p.orang);
  if (['diundang', 'tolak', 'lewat'].includes(o.izin)) return false; // isinya milik orang yang diundang
  if (o.dibuat_oleh === p.akun) return true;
  if (!o.wafat) return false;
  return !!(await k.query(`select 1 from orang me where me.id = $1 and me.terverifikasi_pada is not null and (
    exists (select 1 from leluhur(me.id, 2) l where l.id = $2 and l.d > 0)
    or exists (select 1 from pernikahan n where (n.a, n.b) in ((least($1::uuid,$2::uuid), greatest($1::uuid,$2::uuid))))
    or exists (select 1 from hubungan_anak x join hubungan_anak y on x.ortu = y.ortu where x.anak = $1 and y.anak = $2))`, [p.orang, o.id])).rowCount;
}
export type Ubahan = { nama?: string; lahirTahun?: number | null; wafat?: boolean; kota?: string | null; marga?: string | null; gelar?: string | null; namaLain?: string | null; aksara?: string | null; wafatTahun?: number | null; makam?: string | null; kisah?: string | null; generasiKe?: number | null; budaya?: string };
export async function ubah(p: Pelaku, id: string, versi: number, d: Ubahan, tindakan = 'ubah') {
  return transaksi(async (k) => {
    const o = await ambil(k, p, id, true);
    if (!(await bolehUbah(k, p, o))) throw tidakAda();
    // B20: simpanan lama ditolak dan isian terbaru dikirim supaya pengguna bisa memilih
    if (o.versi !== versi) throw Object.assign(new Galat(409, 'VERSI_LAMA', 'Data ini baru diubah orang lain. Bandingkan dulu sebelum menyimpan.'), { terbaru: { nama: o.nama, lahirTahun: o.lahir_tahun, wafat: o.wafat, versi: o.versi } });
    const isi = { nama: d.nama, lahir_tahun: d.lahirTahun, wafat: d.wafat, kota: d.kota, marga: d.marga, gelar: d.gelar, nama_lain: d.namaLain, aksara: d.aksara, wafat_tahun: d.wafatTahun, makam: d.makam, kisah: d.kisah, generasi_ke: d.generasiKe, budaya: d.budaya }, lama: Record<string, unknown> = {}, baru: Record<string, unknown> = {};
    for (const [n, v] of Object.entries(isi)) if (v !== undefined && v !== o[n as keyof Baris]) { lama[n] = o[n as keyof Baris]; baru[n] = v; }
    const w = { wafat: o.wafat, lahir_tahun: o.lahir_tahun, wafat_tahun: o.wafat_tahun, ...baru } as { wafat: boolean; lahir_tahun: number | null; wafat_tahun: number | null };
    if (o.akun_id === p.akun && baru.wafat) throw new Galat(422, 'WAFAT', 'Kamu tidak bisa mencatat dirimu sendiri wafat.');
    if (!w.wafat && w.wafat_tahun) { if (baru.wafat_tahun) throw new Galat(422, 'WAFAT', 'Centang "Sudah wafat" dulu sebelum mengisi tahunnya.'); lama.wafat_tahun = o.wafat_tahun; baru.wafat_tahun = null; }
    if (w.wafat && w.wafat_tahun && w.lahir_tahun && w.wafat_tahun < w.lahir_tahun) throw new Galat(422, 'WAFAT', 'Tahun wafat tidak bisa sebelum tahun lahir.');
    const n = Object.keys(baru); if (!n.length) return { versi: o.versi };
    await k.query(`update orang set ${n.map((x, i) => `${x}=$${i + 2}`).join(', ')}, versi=versi+1 where id=$1`, [id, ...n.map((x) => baru[x])]);
    await catatRiwayat(k, id, p.akun, tindakan, lama, baru);
    return { versi: o.versi + 1 };
  });
}

/** Satu orang di tengah, dengan leluhur sampai `naik` generasi beserta semua keturunan mereka. */
export async function pohon(k: Klien, p: Pelaku, pusat: string, naik: number) {
  await ambil(k, p, pusat);
  const r = await k.query(`with g as (select id from sekeluarga($1, $2) union select n.b from pernikahan n join sekeluarga($1, $2) s on s.id = n.a union select n.a from pernikahan n join sekeluarga($1, $2) s on s.id = n.b)
    select ${KOLOM}, tersembunyi(id, $3) tutup, (select f.id from foto f where f.orang=orang.id) foto, id in (select keluarga_dekat($3)) dekat, array(select h.ortu from hubungan_anak h where h.anak = orang.id) ortu from orang where id in (select id from g) order by lahir_tahun nulls last, dibuat, id`, [pusat, naik, p.orang]);
  const orang: (Simpul & { ortu: string[] })[] = r.rows.map((o) => ({ ...saring(o, p, o.ortu, o.dekat), ortu: o.ortu })), ada = new Set(orang.map((o) => o.id));
  for (const o of orang) o.ortu = o.ortu.filter((x) => ada.has(x));
  const n = await k.query('select a, b, status from pernikahan where a = any($1) and b = any($1)', [[...ada]]);
  return { pusat, orang, pasangan: n.rows };
}
const kunciUndangan = () => createHash('sha256').update('undangan:' + (process.env.BETTER_AUTH_SECRET ?? '')).digest();
const tutupi = (t: string) => { const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', kunciUndangan(), iv), x = Buffer.concat([c.update(t, 'utf8'), c.final()]); return Buffer.concat([iv, c.getAuthTag(), x]).toString('base64url'); };
const bukai = (t: string) => { try { const b = Buffer.from(t, 'base64url'), d = createDecipheriv('aes-256-gcm', kunciUndangan(), b.subarray(0, 12)); d.setAuthTag(b.subarray(12, 28)); return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8'); } catch { return null; } };
const tautanUndangan = (token: string) => `${process.env.SITUS_URL ?? 'http://localhost:3000'}/?undangan=${token}`;
/** Tautan yang sama untuk pengundangnya. Jawabannya tidak berbeda antara menunggu dan menolak (B4). */
export async function tautanLama(k: Klien, p: Pelaku, id: string) {
  await ambil(k, p, id); const r = (await k.query('select rahasia from undangan where orang_id=$1 and dari=$2 and kedaluwarsa > now() order by kedaluwarsa desc limit 1', [id, p.akun])).rows[0], t = r?.rahasia && bukai(r.rahasia);
  if (!t) throw new Galat(404, 'TANPA_TAUTAN', 'Tautan undangan hanya bisa dibuka lagi oleh orang yang mengundangnya.'); return { tautan: tautanUndangan(t) };
}
export async function undang(p: Pelaku, id: string, email?: string) {
  return transaksi(async (k) => {
    const o = await ambil(k, p, id, true);
    // Jawaban yang sama untuk menunggu, menolak, dan lewat waktu, supaya penolakan tidak bisa ditebak
    if (o.tutup || (!o.akun_id && ['diundang', 'tolak', 'lewat'].includes(o.izin))) throw new Galat(409, 'SUDAH_DIUNDANG', 'Undangan sudah dibuat. Bagikan lagi tautan yang sama.');
    if (o.akun_id || o.wafat || !o.nama || o.dibuat_oleh !== p.akun || o.izin !== 'belum') throw tidakAda();
    if (anakDiBawahUmur(o)) throw new Galat(422, 'ANAK', 'Anak di bawah 18 tahun tidak perlu diundang. Keluarga dekatnya melihat nama depannya saja.');
    const token = randomBytes(24).toString('base64url');
    await k.query("insert into undangan (sidik, orang_id, dari, kedaluwarsa, rahasia) values ($1,$2,$3, now() + interval '365 days', $4)", [sidik(token), id, p.akun, tutupi(token)]);
    await k.query("update orang set izin='diundang', panggilan=left(split_part(trim(nama), ' ', 1), 40), diundang_pada=coalesce(diundang_pada, now()) where id=$1", [id]);
    const tautan = tautanUndangan(token);
    if (email) await jaga(k, 'undangemail:' + p.akun, 20, 1440, 'Kamu sudah mengirim 20 undangan lewat email hari ini. Coba lagi besok.');
    if (email) await tulisSurat(k, { ke: email, judul: 'Undangan pohon keluarga', isi: `Kerabatmu mencatatmu di pohon keluarganya. Baru keluarga dekat yang melihat nama panggilanmu.\n\nLihat dan pilih setuju atau tolak:\n${tautan}\n\nTautan berlaku satu tahun dan hanya bisa dipakai sekali.` });
    return { tautan };
  });
}
/** Menolak tidak perlu akun. Pengundang tidak diberi tahu (B4). */
export async function tolakUndangan(token: string, panggilan?: string) {
  return transaksi(async (k) => {
    const u = await k.query('update undangan set dipakai = now() where sidik = $1 and dipakai is null and kedaluwarsa > now() returning orang_id', [sidik(token)]);
    if (!u.rowCount) throw new Galat(410, 'UNDANGAN', 'Undangan ini sudah dipakai atau kedaluwarsa.');
    if (panggilan) await k.query('update orang set panggilan=$2 where id=$1', [u.rows[0].orang_id, panggilan]);
    await kosongkan(k, u.rows[0].orang_id, 'tolak');
    return { selesai: true };
  });
}
/** B26: nama panggilan tetap ada supaya garis keluarga tidak putus. `total` dipakai saat pemilik akun menghapus akunnya.
 * J7: nama hilang dari tabel orang dan riwayat, dan nomornya masuk daftar hapus supaya cadangan lama tidak memunculkannya lagi. */
export async function kosongkan(k: Klien, id: string, izin: 'tolak' | 'lewat', total = false) {
  await k.query("update orang set nama=null, lahir_tahun=null, marga=null, kota=null, akun_id=null, dibuat_oleh=null, terverifikasi_pada=null, gelar=null, nama_lain=null, aksara=null, kisah=null, makam=null, wafat_tahun=null, pengurus=null, panggilan=case when $3 then null else coalesce(panggilan, left(split_part(trim(nama), ' ', 1), 40)) end, izin=$2, versi=versi+1 where id=$1", [id, izin, total]);
  await k.query('update riwayat set lama=null, baru=null where orang_id=$1', [id]);
  await k.query('delete from koreksi where orang=$1 or pengusul=$1', [id]); await k.query('delete from sembunyi where orang=$1', [id]); await k.query('delete from foto where orang=$1', [id]);
  for (const [t, kolom] of [['jodoh_profil', 'orang'], ['jodoh_poligami', 'orang'], ['temu', 'orang'], ['temu', 'kerabat'], ['setuju_nikah', 'istri'], ['bisa_ditemukan', 'orang'], ['keluarga_marga', 'orang'], ['tanya_lajang', 'orang'], ['kenalan', 'dari'], ['kenalan', 'ke'], ['permintaan_nikah', 'dari'], ['permintaan_nikah', 'ke'], ['minta_remaja', 'ortu'], ['permintaan_hubung', 'dari'], ['permintaan_hubung', 'ke'], ['blokir', 'oleh'], ['permintaan', 'pemohon'], ['permintaan', 'penerima']]) await k.query(`delete from ${t} where ${kolom}=$1`, [id]);
  await k.query("insert into daftar_hapus (jenis, nomor) values ($2,$1) on conflict do nothing", [id, total ? 'orang_total' : 'orang']);
}
