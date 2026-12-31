import { periksaBukti, type Bukti } from './chat.ts';
import type { Klien } from '../db.ts';
import { kolamApp, transaksi } from '../db.ts';
import { Galat, tidakAda } from '../galat.ts';
import { alamatSah, slugMarga } from '../aturan/marga.ts';
import { jaga } from './batas.ts';
import { beri } from './kabar.ts';
import { rapikan } from './nikah.ts';
import { kosongkan, type Pelaku } from './pohon.ts';
import { tulisSurat } from './surat.ts';
export type Alasan = 'ancaman' | 'uang' | 'palsu' | 'sudah_menikah' | 'lain';
const wajib = (p: Pelaku, ...peran: string[]) => { if (!peran.includes(p.peran)) throw tidakAda(); };
/** I5: setiap berkas yang dibuka petugas tercatat dengan alasannya, dan catatannya tidak bisa dihapus. */
const jejak = (k: Klien, p: Pelaku, tindakan: string, berkas: string, alasan: string) => k.query('insert into jejak_petugas (akun_id, tindakan, berkas, alasan) values ($1,$2,$3,$4)', [p.akun, tindakan, berkas, alasan]);
const NOMOR = (n: string | number) => 'L-' + String(n).padStart(5, '0');

export async function lapor(p: Pelaku, d: { jenis: 'orang' | 'cerita' | 'permintaan' | 'jodoh'; sasaran: string; alasan: Alasan; isi?: string; bukti?: Bukti[] }) {
  return transaksi(async (k) => {
    const q = { orang: 'select akun_id from orang where id=$1 and id <> $2 and (id in (select jangkauan($2, 14)) or exists (select 1 from bisa_ditemukan t where t.orang=orang.id) or exists (select 1 from kenalan n where orang.id in (n.dari, n.ke) and $2 in (n.dari, n.ke)))', cerita: 'select o.akun_id from cerita c join orang o on o.id=c.penulis where c.id=$1 and (exists (select 1 from marga_ikut i where i.slug=c.slug and i.orang=$2) or exists (select 1 from cerita_tayang t where t.id=c.id))', permintaan: 'select o.akun_id from permintaan m join orang o on o.id=m.pemohon where m.id=$1 and m.penerima=$2', jodoh: "select o.akun_id from jodoh_profil j join orang o on o.id=j.orang where j.id=$1 and j.orang<>$2 and exists (select 1 from fitur where nama='jodoh' and nyala) and exists (select 1 from jodoh_profil a where a.orang=$2)" }[d.jenis];
    const s = await k.query(q, [d.sasaran, p.orang]); if (!s.rowCount) throw tidakAda();
    await jaga(k, 'lapor:' + p.akun, 10, 1440, 'Kamu sudah mengirim 10 laporan hari ini. Coba lagi besok.');
    const n = (await k.query('insert into laporan (pelapor, terlapor, jenis, sasaran, alasan, isi, bukti) values ($1,$2,$3,$4,$5,$6,$7) returning nomor', [p.akun, s.rows[0].akun_id, d.jenis, d.sasaran, d.alasan, d.isi ?? '', d.bukti?.length ? JSON.stringify(await periksaBukti(k, p, s.rows[0].akun_id, d.bukti)) : null])).rows[0].nomor;
    if (d.jenis === 'cerita') await k.query('update cerita set ditahan=coalesce(ditahan, now()) where id=$1', [d.sasaran]);
    return { nomor: NOMOR(n) };
  });
}
/** I2: ancaman paling atas, dan yang lewat 72 jam ditandai. Identitas pelapor tidak ikut dikirim. */
export async function daftarLaporan(k: Klien, p: Pelaku) {
  wajib(p, 'moderator', 'admin');
  return (await k.query("select id, nomor, jenis, alasan, dibuat, dibuat < now() - interval '72 hours' lewat, terlapor is not null berakun from laporan where diputus is null order by (alasan='ancaman') desc, dibuat limit 200")).rows.map((x) => ({ ...x, nomor: NOMOR(x.nomor) }));
}
export async function bukaLaporan(p: Pelaku, id: string, alasan: string) {
  wajib(p, 'moderator', 'admin');
  return transaksi(async (k) => {
    const l = (await k.query('select id, nomor, jenis, sasaran, alasan, isi, bukti, terlapor, pelapor=$2 milikku from laporan where id=$1', [id, p.akun])).rows[0]; if (!l) throw tidakAda();
    await jejak(k, p, 'buka laporan', id, alasan);
    const isi = l.jenis === 'cerita' ? (await k.query('select judul, isi, sumber from cerita where id=$1', [l.sasaran])).rows[0] : null, orang = l.terlapor && (await k.query('select o.nama, o.lahir_tahun, o.kota, a.dibekukan is not null beku, a.dibuat from akun a left join orang o on o.akun_id=a.id where a.id=$1', [l.terlapor])).rows[0];
    return { id: l.id, nomor: NOMOR(l.nomor), jenis: l.jenis, alasan: l.alasan, isi: l.isi, bukti: l.bukti ?? null, cerita: isi ?? null, orang: orang || null };
  });
}
export async function putuskanLaporan(p: Pelaku, id: string, putusan: 'abaikan' | 'sembunyikan' | 'bekukan', alasan: string) {
  wajib(p, 'moderator', 'admin');
  return transaksi(async (k) => {
    const l = (await k.query('select nomor, jenis, sasaran, terlapor, pelapor from laporan where id=$1 and diputus is null for update', [id])).rows[0]; if (!l) throw tidakAda();
    if (l.terlapor === p.akun || l.pelapor === p.akun) throw new Galat(403, 'BERKAS_SENDIRI', 'Laporan ini menyangkut kamu, jadi petugas lain yang memutuskan.');
    if (putusan === 'bekukan') { if (!l.terlapor) throw new Galat(422, 'TANPA_AKUN', 'Orang ini tidak punya akun.'); const r = (await k.query('select peran from akun where id=$1', [l.terlapor])).rows[0]; if (r.peran === 'admin' && p.peran !== 'admin') throw tidakAda(); await bekukan(k, l.terlapor); }
    if (l.jenis === 'cerita') { if (putusan === 'abaikan') await k.query('update cerita set ditahan=null where id=$1 and not exists (select 1 from laporan where sasaran=$1 and id<>$2 and diputus is null)', [l.sasaran, id]); else await k.query('delete from cerita where id=$1', [l.sasaran]); }
    if (l.jenis === 'jodoh' && putusan !== 'abaikan') await k.query('delete from jodoh_profil where id=$1', [l.sasaran]);
    await k.query('update laporan set diputus=now(), putusan=$2, oleh=$3 where id=$1', [id, putusan, p.akun]); await jejak(k, p, 'putuskan: ' + putusan, id, alasan);
    await beri(k, l.pelapor, `Laporanmu ${NOMOR(l.nomor)} sudah diperiksa.`, '', 'laporan:' + id); return { tercatat: true };
  });
}
/** I3: sesi dihapus saat itu juga, jadi semua perangkatnya keluar pada permintaan berikutnya. */
async function bekukan(k: Klien, akun: string) { await k.query('update akun set dibekukan=coalesce(dibekukan, now()) where id=$1', [akun]); await k.query('delete from session where "userId"=$1', [akun]); }
export async function ajukanBanding(akun: string, isi: string) {
  return transaksi(async (k) => { const a = (await k.query('select dibekukan from akun where id=$1 for update', [akun])).rows[0]; if (!a?.dibekukan) throw tidakAda();
    if (!(await k.query('insert into banding (akun_id, isi, bekuan) values ($1,$2,$3) on conflict do nothing', [akun, isi, a.dibekukan])).rowCount) throw new Galat(409, 'SUDAH_BANDING', 'Banding hanya bisa diajukan satu kali. Yang kamu kirim sedang diperiksa atau sudah diputuskan.'); return { tercatat: true }; });
}
export async function daftarBanding(k: Klien, p: Pelaku) { wajib(p, 'moderator', 'admin'); return (await k.query('select id, isi, dibuat from banding where diputus is null order by dibuat limit 100')).rows; }
export async function putuskanBanding(p: Pelaku, id: string, terima: boolean, alasan: string) {
  wajib(p, 'moderator', 'admin');
  return transaksi(async (k) => { const b = (await k.query('update banding set diputus=now(), diterima=$2 where id=$1 and diputus is null returning akun_id', [id, terima])).rows[0]; if (!b) throw tidakAda();
    if ((await k.query("select 1 from laporan where terlapor=$1 and putusan='bekukan' and oleh=$2", [b.akun_id, p.akun])).rowCount && (await k.query("select 1 from akun where peran in ('moderator','admin') and id<>$1 and dibekukan is null", [p.akun])).rowCount) throw new Galat(403, 'PETUGAS_LAIN', 'Kamu yang membekukan akun ini, jadi petugas lain yang memeriksa bandingnya.');
    if (terima) await k.query('update akun set dibekukan=null where id=$1', [b.akun_id]);
    const e = (await k.query('select email from "user" where id=$1', [b.akun_id])).rows[0]?.email; if (e) await tulisSurat(k, { tunggal: 'banding:' + id, ke: e, judul: 'Hasil bandingmu', isi: terima ? 'Bandingmu diterima. Akunmu bisa dipakai lagi.' : 'Bandingmu ditolak. Akunmu tetap dibekukan.' });
    await jejak(k, p, terima ? 'terima banding' : 'tolak banding', id, alasan); return { tercatat: true }; });
}
/** I4: relawan per marga, atau relawan umum bila marganya kosong. */
export async function daftarPetugas(k: Klien, p: Pelaku) { wajib(p, 'admin'); return (await k.query("select o.nama, a.kode, a.peran, array(select t.slug from tugas_relawan t where t.akun_id=a.id order by 1) marga, (select count(*)::int from pengakuan g where g.pengaku=o.id and g.jenis='relawan' and g.dicabut is null) pengakuan from akun a join orang o on o.akun_id=a.id where a.peran<>'anggota' order by a.peran, o.nama")).rows; }
export async function aturPetugas(p: Pelaku, d: { kode: string; peran: 'anggota' | 'relawan' | 'moderator'; marga?: string[]; alasan: string }) {
  wajib(p, 'admin'); const m = [...new Set((d.marga ?? []).map((x) => (x ? slugMarga(x) : '')))]; if (m.some((x) => x && !alamatSah(x))) throw new Galat(422, 'MARGA', 'Tulis marga dengan huruf Latin, misalnya Nasution atau Lim.');
  return transaksi(async (k) => { const a = (await k.query('select a.id, a.peran, o.id orang from akun a join orang o on o.akun_id=a.id where a.kode=$1 for update of a', [rapikan(d.kode)])).rows[0]; if (!a) throw new Galat(404, 'KODE', 'Kode ini tidak ditemukan. Periksa lagi hurufnya.'); if (a.peran === 'admin') throw new Galat(403, 'ADMIN', 'Peran admin hanya bisa diubah dari server.');
    await k.query('update akun set peran=$2 where id=$1', [a.id, d.peran]); await k.query('delete from tugas_relawan where akun_id=$1', [a.id]); if (d.peran === 'relawan') for (const s of m.length ? m : ['']) await k.query('insert into tugas_relawan values ($1,$2)', [a.id, s]);
    await jejak(k, p, 'peran: ' + d.peran, a.orang, d.alasan); await beri(k, a.id, d.peran === 'anggota' ? 'Tugasmu sebagai petugas sudah selesai.' : `Kamu diangkat menjadi ${d.peran}.`); return { tercatat: true }; });
}
/** J6: minta dihapus tanpa akun. Yang membaca hanya petugas. */
export async function mintaDihapus(d: { nama: string; kontak: string; cerita?: string }, jaringan: string) {
  const k = kolamApp(); await jaga(k, 'hapus:' + jaringan, 5, 1440, 'Terlalu banyak permintaan hari ini. Coba lagi besok.');
  return { nomor: 'H-' + String((await k.query('insert into permintaan_hapus (nama, kontak, cerita) values ($1,$2,$3) returning nomor', [d.nama, d.kontak, d.cerita ?? ''])).rows[0].nomor).padStart(5, '0') };
}
export async function daftarPermintaanHapus(k: Klien, p: Pelaku) { wajib(p, 'moderator', 'admin'); return (await k.query("select id, nomor, nama, kontak, cerita, dibuat, dibuat < now() - interval '48 hours' mendesak from permintaan_hapus where selesai is null order by dibuat limit 100")).rows.map((x) => ({ ...x, nomor: 'H-' + String(x.nomor).padStart(5, '0') })); }
/** Mencari orang yang dimaksud. Hasilnya hanya cukup untuk mengenali, dan pencariannya tercatat. */
export async function cariUntukHapus(p: Pelaku, permintaan: string, nama: string, alasan: string) {
  wajib(p, 'moderator', 'admin');
  return transaksi(async (k) => { if (!(await k.query('select 1 from permintaan_hapus where id=$1 and selesai is null', [permintaan])).rowCount) throw tidakAda(); await jejak(k, p, 'cari orang', permintaan, alasan);
    return (await k.query("select o.id, coalesce(o.nama, o.panggilan) nama, o.lahir_tahun, o.akun_id is not null berakun, array(select coalesce(x.nama, x.panggilan) from hubungan_anak h join orang x on x.id=h.ortu where h.anak=o.id and coalesce(x.nama, x.panggilan) is not null) ortu from orang o where not o.wafat and lower(coalesce(o.nama, o.panggilan)) like lower($1) || '%' order by o.nama limit 20", [nama.replace(/[\\%_]/g, '\\$&')])).rows; });
}
export async function selesaikanHapus(p: Pelaku, id: string, d: { orang?: string; alasan: string }) {
  wajib(p, 'moderator', 'admin');
  return transaksi(async (k) => { if (!(await k.query('select 1 from permintaan_hapus where id=$1 and selesai is null for update', [id])).rowCount) throw tidakAda();
    if (d.orang) { const o = (await k.query('select akun_id from orang where id=$1 for update', [d.orang])).rows[0]; if (!o) throw tidakAda(); if (o.akun_id) throw new Galat(422, 'PUNYA_AKUN', 'Orang ini punya akun, jadi ia menghapusnya sendiri dari Profil.'); await kosongkan(k, d.orang, 'tolak'); }
    await k.query("update permintaan_hapus set selesai=now(), hasil=$2, nama='sudah selesai', kontak='sudah dihapus', cerita='' where id=$1", [id, d.orang ? 'dihapus' : 'ditolak']); await jejak(k, p, d.orang ? 'hapus atas permintaan' : 'tolak permintaan hapus', id, d.alasan); return { tercatat: true }; });
}
