import type { Klien } from '../db.ts';
import { transaksi } from '../db.ts';
import { Galat, tidakAda } from '../galat.ts';
import { jaga } from './batas.ts';
import { beri, beriOrang } from './kabar.ts';
import { ambil, bolehUbah, kosongkan, ortuDari, saring, ubah, type Baris, type Pelaku, type Ubahan } from './pohon.ts';
import { tulisSurat } from './surat.ts';
const LAMA = ['nama', 'lahir_tahun', 'wafat', 'kota', 'marga', 'gelar', 'nama_lain', 'aksara', 'wafat_tahun', 'makam', 'kisah', 'generasi_ke', 'budaya'] as const;
/** Isi lengkap satu orang. Yang belum boleh tampil hanya membawa nama panggilan. */
export async function rincian(k: Klien, p: Pelaku, id: string) {
  const o = await ambil(k, p, id), ortu = await ortuDari(k, id), dekat = !!(await k.query('select 1 where $1::uuid in (select keluarga_dekat($2))', [id, p.orang])).rowCount, s = saring(o, p, ortu.map((x) => x.id), dekat);
  if (!s) throw tidakAda();
  const bisa = await bolehUbah(k, p, o), jenis = o.id === p.orang || ortu.some((x) => x.id === p.orang) ? (await k.query('select ortu, jenis from hubungan_anak where anak=$1', [id])).rows : []; // B7
  if (s.tersembunyi) return { ...s, bolehUbah: false, jenis: [], koreksi: [], kabar: 0 };
  const koreksi = bisa ? (await k.query('select c.id, c.isi, c.catatan, x.nama oleh from koreksi c join orang x on x.id=c.pengusul where c.orang=$1 and c.diputus is null order by c.dibuat', [id])).rows : [];
  return { ...s, kota: o.kota, marga: o.marga, gelar: o.gelar, namaLain: o.nama_lain, aksara: o.aksara, wafatTahun: o.wafat_tahun, makam: o.makam, kisah: o.kisah, generasiKe: o.generasi_ke, budaya: o.budaya, bolehUbah: bisa, bisaHapus: await bolehHapus(k, p, o), jenis, koreksi,
    berakun: !!o.akun_id, kabar: (await k.query('select count(*)::int n from kabar_wafat where orang=$1', [id])).rows[0].n };
}
/** B14: siapa mengubah apa. Hanya untuk yang boleh mengubah orang itu. */
export async function riwayat(k: Klien, p: Pelaku, id: string) {
  const o = await ambil(k, p, id); if (!(await bolehUbah(k, p, o))) throw tidakAda();
  return (await k.query("select r.id, r.tindakan, r.lama, r.waktu, case when r.akun_id=$2 then 'Kamu' else coalesce((select x.nama from orang x where x.akun_id=r.akun_id and x.izin='setuju'), 'Kerabat') end oleh from riwayat r where r.orang_id=$1 order by r.id desc limit 50", [id, p.akun])).rows.map((r) => ({ ...r, id: Number(r.id), bisa: r.tindakan !== 'tambah' && !!r.lama }));
}
export async function kembalikan(p: Pelaku, id: string, nomor: number, versi: number) {
  const { kolamApp } = await import('../db.ts'), r = (await kolamApp().query("select lama from riwayat where id=$1 and orang_id=$2 and tindakan<>'tambah' and lama is not null", [nomor, id])).rows[0]; if (!r) throw tidakAda();
  const l = r.lama as Record<string, never>, d: Record<string, unknown> = {}; for (const [a, b] of [['nama', 'nama'], ['lahir_tahun', 'lahirTahun'], ['wafat', 'wafat'], ['kota', 'kota'], ['marga', 'marga'], ['gelar', 'gelar'], ['nama_lain', 'namaLain'], ['aksara', 'aksara'], ['wafat_tahun', 'wafatTahun'], ['makam', 'makam'], ['kisah', 'kisah'], ['generasi_ke', 'generasiKe'], ['budaya', 'budaya']]) if (a in l) d[b] = l[a];
  return ubah(p, id, versi, d as Ubahan, 'kembalikan');
}
const bolehHapus = async (k: Klien, p: Pelaku, o: Baris) => !o.akun_id && o.dibuat_oleh === p.akun && o.izin === 'belum' && o.id !== p.orang;
/** Orang yang salah dicatat bisa dihapus pencatatnya, selama tidak memutus kerabat lain dari pohon. */
export async function hapusOrang(p: Pelaku, id: string) {
  return transaksi(async (k) => {
    const o = await ambil(k, p, id, true); if (!(await bolehHapus(k, p, o))) throw tidakAda();
    const n = async () => (await k.query('select count(*)::int n from jangkauan($1, 60)', [p.orang])).rows[0].n, lama = await n();
    await k.query('delete from orang where id=$1', [id]); if ((await n()) < lama - 1) throw new Galat(409, 'MASIH_TERSAMBUNG', 'Orang ini menyambungkan kerabat lain. Hapus dulu yang di bawahnya, atau ubah saja namanya.');
    await k.query('delete from riwayat where orang_id=$1', [id]); return { terhapus: true };
  });
}
/** B5 dan B21: kerabat yang tidak boleh mengubah bisa mengusulkan. */
export async function usulkan(p: Pelaku, id: string, isi: Ubahan, catatan: string) {
  return transaksi(async (k) => {
    const o = await ambil(k, p, id); if (!o.wafat || !o.nama) throw tidakAda(); if (await bolehUbah(k, p, o)) throw new Galat(409, 'UBAH_LANGSUNG', 'Kamu boleh mengubah orang ini langsung.');
    if (!(await k.query('select 1 from orang where id=$1 and terverifikasi_pada is not null', [p.orang])).rowCount) throw new Galat(403, 'BELUM_TERVERIFIKASI', 'Kamu perlu terverifikasi dulu sebelum mengusulkan perubahan.');
    await jaga(k, 'koreksi:' + p.akun, 20, 1440, 'Kamu sudah mengirim 20 usulan hari ini. Coba lagi besok.');
    await k.query('insert into koreksi (orang, pengusul, isi, catatan) values ($1,$2,$3,$4)', [id, p.orang, isi, catatan]);
    for (const x of (await k.query("select distinct x.akun_id from orang x where x.akun_id is not null and x.akun_id<>$3 and (x.akun_id=$2 or (x.terverifikasi_pada is not null and (exists (select 1 from leluhur(x.id, 2) l where l.id=$1 and l.d>0) or exists (select 1 from pernikahan n where $1 in (n.a, n.b) and x.id in (n.a, n.b)) or exists (select 1 from hubungan_anak c join hubungan_anak d on c.ortu=d.ortu where c.anak=x.id and d.anak=$1)))) limit 20", [id, o.dibuat_oleh, p.akun])).rows) await beri(k, x.akun_id, `Ada usulan perubahan untuk ${o.nama}.`, 'orang:' + id);
    return { tercatat: true };
  });
}
export async function putuskanUsulan(p: Pelaku, usulan: string, terima: boolean) {
  const { kolamApp } = await import('../db.ts'), c = (await kolamApp().query('select orang, isi from koreksi where id=$1 and diputus is null', [usulan])).rows[0]; if (!c) throw tidakAda();
  const o = await ambil(kolamApp(), p, c.orang); if (!(await bolehUbah(kolamApp(), p, o))) throw tidakAda();
  if (terima) await ubah(p, c.orang, o.versi, c.isi, 'usulan diterima');
  return transaksi(async (k) => { const r = (await k.query('update koreksi set diputus=now(), diterima=$2 where id=$1 and diputus is null returning pengusul', [usulan, terima])).rows[0]; if (!r) throw tidakAda(); await beriOrang(k, r.pengusul, terima ? `Usulanmu untuk ${o.nama} diterima.` : `Usulanmu untuk ${o.nama} tidak dipakai.`, 'orang:' + c.orang); return { tercatat: true }; });
}
/** B17: akun menjadi profil kenangan setelah tiga kerabat terverifikasi mengabarkan wafat. */
export const PEMBAWA_KABAR = 3;
export async function kabarkanWafat(p: Pelaku, id: string) {
  return transaksi(async (k) => {
    const o = await ambil(k, p, id, true); if (!o.akun_id || o.id === p.orang || o.wafat) throw tidakAda();
    if (!(await k.query('select 1 from orang where id=$1 and terverifikasi_pada is not null and $2::uuid in (select keluarga_dekat($1))', [p.orang, id])).rowCount) throw new Galat(403, 'BUKAN_KERABAT', 'Hanya keluarga dekat yang terverifikasi yang bisa mengabarkan.');
    await k.query('insert into kabar_wafat (orang, kerabat) values ($1,$2) on conflict do nothing', [id, p.orang]); const n = (await k.query('select count(*)::int n from kabar_wafat where orang=$1', [id])).rows[0].n;
    if (n === 1) { const e = (await k.query('select email from "user" where id=$1', [o.akun_id])).rows[0]?.email; if (e) await tulisSurat(k, { ke: e, judul: 'Keluargamu mengabarkan sesuatu', isi: 'Seorang kerabat mencatat bahwa kamu sudah wafat. Kalau ini keliru, masuk ke akunmu lalu tekan "Saya masih hidup".' }); }
    if (n >= PEMBAWA_KABAR) await k.query('update orang set wafat=true, versi=versi+1 where id=$1', [id]);
    return { kabar: n, perlu: PEMBAWA_KABAR, wafat: n >= PEMBAWA_KABAR };
  });
}
export async function masihHidup(p: Pelaku) { return transaksi(async (k) => { await k.query('delete from kabar_wafat where orang=$1', [p.orang]); await k.query('update orang set wafat=false, versi=versi+1 where id=$1 and wafat', [p.orang]); return { tercatat: true }; }); }
export async function pilihPengurus(p: Pelaku, id: string | null) { return transaksi(async (k) => { if (id && !(await k.query('select 1 from orang where id=$1 and akun_id is not null and id in (select keluarga_dekat($2))', [id, p.orang])).rowCount) throw tidakAda(); await k.query('update orang set pengurus=$2 where id=$1', [p.orang, id]); return { tercatat: true }; }); }
/** J4. Orang yang disembunyikan darinya melihat hal yang sama seperti kerabat yang belum menjawab undangan. */
export const daftarSembunyi = async (k: Klien, p: Pelaku) => (await k.query("select s.dari, x.nama from sembunyi s left join orang x on x.id=s.dari and x.izin='setuju' where s.orang=$1", [p.orang])).rows;
export async function sembunyikan(p: Pelaku, dari: string | null, ya: boolean) { return transaksi(async (k) => { if (dari) await ambil(k, p, dari); if (ya) await k.query('insert into sembunyi (orang, dari) values ($1,$2) on conflict do nothing', [p.orang, dari]); else await k.query('delete from sembunyi where orang=$1 and dari is not distinct from $2::uuid', [p.orang, dari]); return { tercatat: true }; }); }
export const daftarIzin = async (k: Klien, p: Pelaku) => ({ izin: (await k.query('select tujuan, versi_teks, diberikan, ditarik from persetujuan where akun_id=$1 order by id desc', [p.akun])).rows, pengingat: (await k.query('select pengingat from akun where id=$1', [p.akun])).rows[0].pengingat as boolean });
export const aturPengingat = async (k: Klien, p: Pelaku, ya: boolean) => { await k.query('update akun set pengingat=$2 where id=$1', [p.akun, ya]); return { tercatat: true }; };
export { LAMA, kosongkan };
