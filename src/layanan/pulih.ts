import type { Klien } from '../db.ts';
import { transaksi } from '../db.ts';
import { Galat, tidakAda } from '../galat.ts';
import { jaga } from './batas.ts';
import { beri } from './kabar.ts';
import { rapikan } from './nikah.ts';
import type { Pelaku } from './pohon.ts';
import { tulisSurat } from './surat.ts';
/** A11: orang yang kehilangan email masuk dengan email baru, lalu menunjuk akun lamanya memakai kode keluarga. */
export async function mintaPulih(userBaru: string, kode: string) {
  return transaksi(async (k) => {
    if ((await k.query('select 1 from akun where id=$1', [userBaru])).rowCount) throw new Galat(409, 'SUDAH_ADA', 'Email ini sudah punya akun sendiri.');
    await jaga(k, 'pulih:' + userBaru, 10, 60, 'Terlalu banyak percobaan. Coba lagi dalam satu jam.');
    const a = (await k.query('select a.id, u.email, o.id orang, o.nama from akun a join "user" u on u.id=a.id join orang o on o.akun_id=a.id where a.kode=$1 and a.dibekukan is null', [rapikan(kode)])).rows[0];
    // Jawabannya sama walau kodenya salah, supaya kode tidak bisa ditebak dari sini
    if (a && (await k.query('insert into ganti_email (akun_id, user_baru) values ($1,$2) on conflict do nothing returning id', [a.id, userBaru])).rowCount) {
      await tulisSurat(k, { ke: a.email, judul: 'Ada yang meminta email akunmu diganti', isi: 'Seseorang meminta email akun OnFamilyTree-mu diganti karena email ini hilang.\n\nKalau bukan kamu, masuk seperti biasa lalu tekan "Batalkan" di halaman Profil. Tanpa dibatalkan, perubahan baru berlaku 72 jam setelah keluargamu mengonfirmasi.' });
      await beri(k, a.id, 'Ada yang meminta email akunmu diganti. Batalkan di Profil kalau bukan kamu.', 'profil');
      for (const o of (await k.query('select akun_id from orang where id in (select kerabat_dekat($1)) and akun_id is not null and terverifikasi_pada is not null and not wafat', [a.orang])).rows) await beri(k, o.akun_id, `${a.nama} kehilangan emailnya. Hubungi dia langsung, lalu konfirmasi di Beranda kalau memang dia.`, 'beranda');
    }
    return { tercatat: true };
  });
}
export const milikku = async (k: Klien, p: Pelaku) => (await k.query('select id, dibuat, berlaku from ganti_email where akun_id=$1 and selesai is null and batal is null', [p.akun])).rows[0] ?? null;
export async function perluKonfirmasi(k: Klien, p: Pelaku) {
  if (['moderator', 'admin'].includes(p.peran)) return (await k.query('select g.id, o.nama, o.kota, true petugas from ganti_email g join orang o on o.akun_id=g.akun_id where g.berlaku is null and g.batal is null and g.akun_id<>$1 order by g.dibuat', [p.akun])).rows;
  return (await k.query('select g.id, o.nama, o.kota, false petugas from ganti_email g join orang o on o.akun_id=g.akun_id join orang aku on aku.id=$1 where g.berlaku is null and g.batal is null and aku.terverifikasi_pada is not null and o.id in (select kerabat_dekat($1)) and not ($1 = any(g.setuju))', [p.orang])).rows;
}
export async function konfirmasiPulih(p: Pelaku, id: string, ya: boolean, alasan = '') {
  return transaksi(async (k) => {
    if (!(await perluKonfirmasi(k, p)).some((x) => x.id === id)) throw tidakAda();
    const g = (await k.query('select setuju from ganti_email where id=$1 and berlaku is null and batal is null for update', [id])).rows[0], petugas = ['moderator', 'admin'].includes(p.peran); if (!g) throw tidakAda();
    if (petugas) { if (alasan.trim().length < 5) throw new Galat(422, 'ALASAN', 'Tulis alasannya.'); await k.query('insert into jejak_petugas (akun_id, tindakan, berkas, alasan) values ($1,$2,$3,$4)', [p.akun, ya ? 'pulihkan akun' : 'tolak pemulihan', id, alasan]); }
    if (!ya) { await k.query('update ganti_email set batal=now() where id=$1', [id]); return { tercatat: true }; }
    const cukup = petugas || new Set([...g.setuju, p.orang]).size >= 2;
    await k.query("update ganti_email set setuju=case when $3 then setuju else array_append(setuju, $2::uuid) end, petugas=case when $3 then $4 end, berlaku=case when $5 then now() + interval '72 hours' end where id=$1", [id, p.orang, petugas, p.akun, cukup]); return { tercatat: true, berlaku: cukup };
  });
}
export async function batalkanPulih(k: Klien, p: Pelaku) { if (!(await k.query('update ganti_email set batal=now() where akun_id=$1 and selesai is null and batal is null', [p.akun])).rowCount) throw tidakAda(); return { tercatat: true }; }
/** Dijalankan pekerja. Email lama berpindah ke email baru, dan semua perangkat lama keluar. */
export async function jalankanPulih() {
  return transaksi(async (k) => {
    const r = (await k.query('select g.id, g.akun_id, g.user_baru, u.email baru, l.email lama from ganti_email g join "user" u on u.id=g.user_baru join "user" l on l.id=g.akun_id where g.berlaku <= now() and g.selesai is null and g.batal is null for update of g')).rows;
    for (const g of r) {
      if ((await k.query('select 1 from akun where id=$1', [g.user_baru])).rowCount) { await k.query('update ganti_email set batal=now() where id=$1', [g.id]); continue; }
      await k.query('update ganti_email set selesai=now(), user_baru=akun_id where id=$1', [g.id]); await k.query('delete from "user" where id=$1', [g.user_baru]); await k.query('update "user" set email=$2 where id=$1', [g.akun_id, g.baru]); await k.query('delete from session where "userId"=$1', [g.akun_id]); await k.query('delete from account where "userId"=$1', [g.akun_id]);
      await tulisSurat(k, { tunggal: 'pulih:' + g.id, ke: g.baru, judul: 'Akunmu sudah kembali', isi: 'Email akun OnFamilyTree-mu sudah diganti. Masuk dengan email ini.' });
    }
    return r.length;
  });
}
