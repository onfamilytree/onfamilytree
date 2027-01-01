import type { Klien } from '../db.ts';
import { kolamApp, transaksi } from '../db.ts';
import { tampilanKota } from '../aturan/index.ts';
import { kosongkan, pohon, type Pelaku } from './pohon.ts';
import { segarkan, segarkanSemua } from './marga.ts';
import { tulisSurat } from './surat.ts';
import { ingatkanPermintaan } from './verifikasi.ts';
import { bersihkanChat } from './chat.ts';
import { jalankanPulih } from './pulih.ts';

export async function unduh(k: Klien, p: Pelaku) {
  const t = await pohon(k, p, p.orang, 60), akun = (await k.query('select u.email, a.lahir, a.bahasa, a.dibuat from akun a join "user" u on u.id=a.id where a.id=$1', [p.akun])).rows[0];
  const izin = (await k.query('select tujuan, versi_teks, diberikan, ditarik from persetujuan where akun_id=$1 order by id', [p.akun])).rows;
  return { json: { akun, izin, pohon: t }, gedcom: gedcom(t) };
}
/** GEDCOM 5.5.1. Orang yang namanya belum boleh tampil ditulis sebagai "Belum ditampilkan". */
export function gedcom(t: Awaited<ReturnType<typeof pohon>>): string {
  const no = new Map(t.orang.map((o, i) => [o.id, `@I${i + 1}@`])), fam = new Map<string, { o: string[]; a: string[] }>(), bersih = (s: string) => s.replace(/[\r\n/@]/g, ' ').trim();
  for (const n of t.pasangan) fam.set([n.a, n.b].sort().join(), { o: [n.a, n.b], a: [] });
  for (const o of t.orang) if (o.ortu.length) { const k = [...o.ortu].sort().join(); if (!fam.has(k)) fam.set(k, { o: o.ortu, a: [] }); fam.get(k)!.a.push(o.id); }
  const F = [...fam.values()], b = ['0 HEAD', '1 SOUR ONFAMILYTREE', '1 GEDC', '2 VERS 5.5.1', '2 FORM LINEAGE-LINKED', '1 CHAR UTF-8', '1 SUBM @S1@', '0 @S1@ SUBM', '1 NAME OnFamilyTree'], jk = new Map(t.orang.map((o) => [o.id, o.jk]));
  for (const o of t.orang) {
    b.push(`0 ${no.get(o.id)} INDI`, `1 NAME ${bersih(o.nama ?? (o.tersembunyi ? 'Belum ditampilkan' : 'Belum diisi'))}`);
    if (o.jk) b.push(`1 SEX ${o.jk === 'L' ? 'M' : 'F'}`);
    if (o.lahirTahun) b.push('1 BIRT', `2 DATE ${o.lahirTahun}`);
    if (o.wafat) b.push('1 DEAT Y');
    F.forEach((f, i) => { if (f.a.includes(o.id)) b.push(`1 FAMC @F${i + 1}@`); if (f.o.includes(o.id)) b.push(`1 FAMS @F${i + 1}@`); });
  }
  F.forEach((f, i) => { b.push(`0 @F${i + 1}@ FAM`); const w = f.o.find((x) => jk.get(x) === 'P'), h = f.o.find((x) => x !== w); if (h) b.push(`1 HUSB ${no.get(h)}`); if (w) b.push(`1 WIFE ${no.get(w)}`); f.a.forEach((x) => b.push(`1 CHIL ${no.get(x)}`)); });
  return [...b, '0 TRLR', ''].join('\r\n');
}
/** Tersambung berarti ada kerabat lain yang punya akun di pohon yang sama. */
export const terhubung = async (k: Klien, orang: string) => !!(await k.query('select 1 from orang where id in (select jangkauan($1, 14)) and id <> $1 and akun_id is not null limit 1', [orang])).rowCount;
/** J3: akun, email, dan data lengkap selalu hilang. Kalau sudah tersambung ke keluarga, nama panggilannya tetap ada untuk keluarga dekat (B26). */
export async function hapusAkun(p: Pelaku, panggilan?: string) {
  // Akun remaja butuh orang tua yang mengawasi, jadi ikut ditutup (A6)
  const anak = (await kolamApp().query('select o.id from akun a join orang o on o.akun_id=a.id where a.wali=$1 and a.remaja', [p.orang])).rows; if (anak.length) { const { tutupRemaja } = await import('./remaja.ts'); for (const a of anak) await tutupRemaja(p, a.id); }
  return transaksi(async (k) => {
    const email = (await k.query('select email from "user" where id=$1', [p.akun])).rows[0]?.email;
    const tetap = await terhubung(k, p.orang);
    if (tetap && panggilan) await k.query('update orang set panggilan=$2 where id=$1', [p.orang, panggilan]);
    await k.query('delete from cerita where penulis=$1', [p.orang]);
    const marga = (await k.query('delete from marga_ikut where orang=$1 returning slug', [p.orang])).rows;
    await kosongkan(k, p.orang, 'tolak', !tetap);
    for (const m of marga) await segarkan(k, m.slug);
    if (!tetap) await k.query('update orang set jk=null where id=$1', [p.orang]);
    await k.query('update riwayat set akun_id=null where akun_id=$1', [p.akun]);
    if (email) { await k.query('delete from izin_masuk where email=lower($1)', [email]); await k.query('delete from surat where ke=$1', [email]); await k.query('delete from verification where identifier like $1', ['%' + email.replace(/[\\%_]/g, '\\$&')]); }
    await k.query("insert into daftar_hapus (jenis, nomor) values ('akun',$1) on conflict do nothing", [p.akun]);
    await k.query('delete from "user" where id=$1', [p.akun]);
    return { terhapus: true, panggilanTetapAda: tetap };
  });
}
/** Wajib dijalankan setelah cadangan dipulihkan dan sebelum aplikasi dibuka (J7). `nomor` diambil dari salinan daftar hapus terbaru. */
export async function jalankanDaftarHapus(nomor: { jenis: string; nomor: string }[]) {
  return transaksi(async (k) => {
    for (const n of nomor) { if (n.jenis.startsWith('orang')) await kosongkan(k, n.nomor, 'tolak', n.jenis === 'orang_total'); else { await k.query('delete from "user" where id=$1', [n.nomor]); await k.query("insert into daftar_hapus (jenis, nomor) values ('akun',$1) on conflict do nothing", [n.nomor]); } }
    return nomor.length;
  });
}
export async function perbaruiAngkaPublik() {
  return transaksi(async (k) => {
    const r = await k.query("select marga, kota, count(*)::int n from orang where terverifikasi_pada is not null and izin='setuju' and not wafat and marga is not null and kota is not null group by 1,2");
    await k.query('delete from angka_publik');
    for (const x of r.rows) { const t = tampilanKota(x.n)!; await k.query('insert into angka_publik values ($1,$2,$3,$4)', [x.marga, x.kota, t.teks, t.angka]); }
    await k.query('delete from jumlah_publik');
    await k.query("insert into jumlah_publik select 'tercatat', count(*) from orang where nama is not null and digabung_ke is null and izin not in ('tolak','lewat') union all select 'terverifikasi', count(*) from orang where terverifikasi_pada is not null and digabung_ke is null and izin not in ('tolak','lewat')");
    return r.rowCount;
  });
}
/** Hitungan per menit bertambah satu baris setiap permintaan, jadi dibuang tiap jam. */
export const tugasJam = () => kolamApp().query("delete from batas where kunci like 'api:%' and waktu < now() - interval '1 hour'");
/** B4: hari ke-366 nama kerabat yang tidak menjawab dihapus. Pengingat pada hari ke-30, 180, dan 330. */
export async function tugasHarian() {
  await perbaruiAngkaPublik();
  await segarkanSemua();
  await jalankanPulih();
  await kolamApp().query("delete from izin_masuk where dibuat < now() - interval '30 days'");
  return transaksi(async (k) => {
    const lewat = await k.query("select id from orang where izin='diundang' and diundang_pada < now() - interval '365 days' for update");
    for (const o of lewat.rows) await kosongkan(k, o.id, 'lewat');
    for (const h of [30, 180, 330]) {
      const r = await k.query('select o.id, u.email from orang o join "user" u on u.id=o.dibuat_oleh where o.izin=$2 and o.diundang_pada < now() - make_interval(days => $1) and o.diundang_pada > now() - make_interval(days => $1 + 7)', [h, 'diundang']);
      for (const o of r.rows) await tulisSurat(k, { tunggal: `ingat:${o.id}:${h}`, ke: o.email, judul: 'Undangan kerabatmu belum dijawab', isi: 'Satu kerabat yang kamu undang belum menjawab. Kamu bisa membagikan lagi tautan yang sama.' });
    }
    await ingatkanPermintaan(k);
    await k.query("delete from notifikasi where dibuat < now() - interval '180 days'");
    await k.query("delete from batas where waktu < now() - interval '2 days'");
    await k.query("delete from surat where (tunggal is null and dibuat < now() - interval '30 days') or dibuat < now() - interval '400 days'");
    await bersihkanChat(k);
    await k.query("delete from minta_remaja where dibuat < now() - interval '30 days'");
    await k.query("delete from pesan_masuk where dibuat < now() - interval '180 days'");
    await k.query('delete from temu where tanggal < current_date - 1');
    await k.query('delete from undangan where kedaluwarsa < now()');
    return { dihapus: lewat.rowCount };
  });
}
