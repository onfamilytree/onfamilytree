import type { Klien } from '../db.ts';
import { transaksi } from '../db.ts';
import { Galat, tidakAda } from '../galat.ts';
import { BAWAAN, bolehMengakui, kebutuhan, terverifikasi } from '../aturan/index.ts';
import type { Pelaku } from './pohon.ts';
import { jaga } from './batas.ts';
import { tulisSurat } from './surat.ts';
import { beri, beriOrang } from './kabar.ts';
const P = BAWAAN;

const SYARAT = `o.terverifikasi_pada is not null and o.akun_id is not null and not o.wafat and a.dibekukan is null and a.lahir <= current_date - interval '18 years'`;
export async function kandidat(k: Klien, p: Pelaku) {
  const r = await k.query(`select o.id, case when o.izin='setuju' then o.nama end nama, g.a, g.b, (${SYARAT}) memenuhi,
      (select m.status from permintaan m where m.pemohon=$1 and m.penerima=o.id order by m.dibuat desc limit 1) status
    from kerabat_pengaku($1) g join orang o on o.id=g.id join akun a on a.id=o.akun_id where not tersembunyi(o.id, $1) order by g.a+g.b, o.id`, [p.orang]);
  return r.rows.map((x) => ({ ...x, status: x.status === 'ya' ? 'ya' : x.status ? 'menunggu' : null })); // penolakan tidak diperlihatkan ke pemohon
}
export async function keadaan(k: Klien, orang: string) {
  const r = (await k.query(`select
    (select count(*)::int from kerabat_pengaku($1) g join orang o on o.id=g.id join akun a on a.id=o.akun_id where ${SYARAT}
       and not exists (select 1 from permintaan m where m.pemohon=$1 and m.penerima=o.id and m.status='menunggu' and m.dibuat < now() - make_interval(days => $2))) kerabat,
    (select count(*)::int from pengakuan where pemohon=$1 and jenis='kerabat' and dicabut is null) mengakui,
    (select count(*)::int from pengakuan where pemohon=$1 and jenis='relawan' and dicabut is null) relawan,
    (select terverifikasi_pada from orang where id=$1) sejak`, [orang, P.hariTidakMenjawab])).rows[0];
  return { ...r, perlu: kebutuhan(r.kerabat), terverifikasi: !!r.sejak };
}
async function hitungUlang(k: Klien, orang: string, turun = false) {
  const s = await keadaan(k, orang), lulus = terverifikasi(s);
  if (lulus && !s.sejak) { await k.query('update orang set terverifikasi_pada=now() where id=$1', [orang]); await beriOrang(k, orang, 'Kamu sudah terverifikasi. Tujuh hari lagi kamu bisa mengakui kerabat lain.', 'verifikasi'); }
  if (!lulus && s.sejak && turun) await k.query('update orang set terverifikasi_pada=null where id=$1', [orang]);
  return { ...(await keadaan(k, orang)) };
}
export async function minta(p: Pelaku, penerima: string) {
  return transaksi(async (k) => {
    await k.query('select 1 from orang where id=$1 for update', [p.orang]);
    const c = (await kandidat(k, p)).find((x) => x.id === penerima);
    if (!c) throw tidakAda();
    if (!c.memenuhi) throw new Galat(422, 'BELUM_BISA', 'Kerabat ini belum terverifikasi, jadi belum bisa mengakuimu.');
    const lalu = await k.query("select status, coalesce(dijawab, dibuat) > now() - make_interval(days => $3) baru from permintaan where pemohon=$1 and penerima=$2 order by dibuat desc limit 1", [p.orang, penerima, P.hariTidakKenal]);
    if (lalu.rowCount && (lalu.rows[0].status === 'menunggu' || (['tidak_kenal', 'lapor'].includes(lalu.rows[0].status) && lalu.rows[0].baru))) throw new Galat(409, 'MENUNGGU', 'Permintaan ke kerabat ini masih menunggu jawaban.');
    if (c.status === 'ya') throw new Galat(409, 'SUDAH', 'Kerabat ini sudah mengakuimu.');
    await jaga(k, 'minta:' + p.akun, P.permintaanPerHari, 1440, 'Kamu sudah mengirim 10 permintaan hari ini. Coba lagi besok.');
    const id = (await k.query('insert into permintaan (pemohon, penerima) values ($1,$2) returning id', [p.orang, penerima])).rows[0].id as string;
    const d = (await k.query('select u.email, me.nama, o.akun_id from orang o join "user" u on u.id=o.akun_id, orang me where o.id=$1 and me.id=$2', [penerima, p.orang])).rows[0];
    await tulisSurat(k, { tunggal: 'minta:' + id, ke: d.email, judul: `${d.nama} butuh bantuan verifikasimu`, isi: `${d.nama} menulis bahwa kalian satu keluarga.\n\nLihat siapa dia:\n${process.env.SITUS_URL ?? 'http://localhost:3000'}/?permintaan=${id}\n\nMembuka tautan ini tidak mengubah apa pun. Kamu menjawab setelah masuk.` });
    await beri(k, d.akun_id, `${d.nama} meminta kamu mengakuinya sebagai keluarga.`, 'beranda', 'minta:' + id);
    return { id };
  });
}
export async function kotakMasuk(k: Klien, p: Pelaku) {
  return (await k.query(`select m.id, m.pemohon, o.nama, o.lahir_tahun, o.kota, m.dibuat, (select f.id from foto f where f.orang=o.id) foto, array(select x.nama from pengakuan g join orang x on x.id=g.pengaku where g.pemohon=m.pemohon and g.dicabut is null and g.jenis='kerabat' and x.izin='setuju' order by g.dibuat) oleh,
    (select count(*)::int from pengakuan g where g.pemohon=m.pemohon and g.dicabut is null) sudah
    from permintaan m join orang o on o.id=m.pemohon where m.penerima=$1 and m.status='menunggu' order by m.dibuat`, [p.orang])).rows;
}
export async function jawab(p: Pelaku, id: string, jawaban: 'ya' | 'salah' | 'tidak_kenal' | 'lapor') {
  return transaksi(async (k) => {
    const m = (await k.query("select id, pemohon from permintaan where id=$1 and penerima=$2 and status='menunggu' for update", [id, p.orang])).rows[0];
    if (!m) throw tidakAda();
    if (jawaban === 'ya') {
      const aku = (await k.query("select terverifikasi_pada, terverifikasi_pada <= now() - make_interval(days => $2) cukup from orang where id=$1 for update", [p.orang, P.jedaPengakuanHari])).rows[0];
      if (!aku.terverifikasi_pada) throw new Galat(403, 'BELUM_TERVERIFIKASI', 'Kamu perlu terverifikasi dulu sebelum mengakui kerabat.');
      if (!aku.cukup) throw new Galat(403, 'JEDA', 'Kamu bisa mengakui kerabat 7 hari setelah terverifikasi.');
      const j = (await k.query('select a, b from jalur($1,$2)', [m.pemohon, p.orang])).rows[0];
      if (!j || !bolehMengakui(j.a, j.b)) throw new Galat(422, 'GENERASI', 'Hanya kerabat segenerasi atau satu generasi di atas yang bisa mengakui.');
      const n = (await k.query("select count(*)::int n from pengakuan where pengaku=$1 and jenis='kerabat' and dibuat > now() - interval '30 days'", [p.orang])).rows[0].n;
      if (n >= P.pengakuanPerBulan) throw new Galat(429, 'PERLU_MODERATOR', 'Kamu sudah mengakui 10 orang dalam 30 hari. Moderator perlu memeriksa yang berikutnya.');
      await k.query("insert into pengakuan (pemohon, pengaku, jenis) values ($1,$2,'kerabat')", [m.pemohon, p.orang]);
    }
    await k.query('update permintaan set status=$1, dijawab=now() where id=$2', [jawaban, id]);
    if (jawaban === 'ya') { await beriOrang(k, m.pemohon, 'Satu kerabat sudah mengakuimu.', 'verifikasi'); await hitungUlang(k, m.pemohon); }
    return { tercatat: true };
  });
}
export async function cabut(p: Pelaku, pemohon: string, alasan: string) {
  return transaksi(async (k) => {
    const r = await k.query('update pengakuan set dicabut=now(), alasan_cabut=$3 where pemohon=$1 and pengaku=$2 and dicabut is null', [pemohon, p.orang, alasan]);
    if (!r.rowCount) throw tidakAda();
    await k.query("update permintaan set status='tidak_kenal', dijawab=now() where pemohon=$1 and penerima=$2 and status='ya'", [pemohon, p.orang]); // supaya bisa diminta lagi setelah masa tunggu
    await hitungUlang(k, pemohon, true); return { tercatat: true };
  });
}
export async function akuiRelawan(p: Pelaku, pemohon: string, setuju: boolean, alasan: string) {
  if (!['relawan', 'moderator'].includes(p.peran)) throw tidakAda();
  return transaksi(async (k) => {
    if (!(await k.query('select 1 from orang where id=$1 and akun_id is not null for update', [pemohon])).rowCount) throw tidakAda();
    if (p.peran === 'relawan' && !(await k.query("select 1 from tugas_relawan t, orang o where o.id=$2 and t.akun_id=$1 and t.slug in ('', slug_marga(o.marga))", [p.akun, pemohon])).rowCount) throw tidakAda();
    const dekat = await k.query('select 1 from jalur($1,$2) where a+b <= $3 union select 1 from pernikahan where a in ($1,$2) and b in ($1,$2)', [p.orang, pemohon, P.jarakDekat]);
    if (dekat.rowCount || p.orang === pemohon) throw new Galat(403, 'KELUARGA_SENDIRI', 'Kamu keluarga intinya, jadi relawan lain yang memutuskan.');
    await k.query('insert into jejak_petugas (akun_id, tindakan, berkas, alasan) values ($1,$2,$3,$4)', [p.akun, setuju ? 'akui' : 'tolak', pemohon, alasan]);
    if (!setuju) return { tercatat: true };
    const s = await keadaan(k, pemohon);
    if (s.relawan >= s.perlu.relawan) throw new Galat(409, 'CUKUP', 'Jumlah relawan untuk orang ini sudah cukup.');
    await k.query("insert into pengakuan (pemohon, pengaku, jenis, alasan) values ($1,$2,'relawan',$3)", [pemohon, p.orang, alasan]);
    await hitungUlang(k, pemohon); return { tercatat: true };
  });
}
export async function antrean(k: Klien, p: Pelaku) {
  if (!['relawan', 'moderator'].includes(p.peran)) throw tidakAda();
  const r = await k.query("select o.id, o.marga, o.dibuat, o.dibuat < now() - interval '7 days' lewat from orang o where o.akun_id is not null and o.terverifikasi_pada is null and o.id <> $1 and ($2 or exists (select 1 from tugas_relawan t where t.akun_id=$3 and t.slug in ('', slug_marga(o.marga)))) order by o.dibuat limit 100", [p.orang, p.peran === 'moderator', p.akun]);
  const h = []; for (const o of r.rows) { const s = await keadaan(k, o.id); if (s.relawan < s.perlu.relawan) h.push({ ...o, kerabat: s.kerabat, mengakui: s.mengakui, relawan: s.relawan, perlu: s.perlu }); }
  return h;
}
/** C7: permintaan yang menunggu digabung dalam satu surat, paling banyak dua kali, dan bisa dimatikan. */
export async function ingatkanPermintaan(k: Klien) {
  const r = (await k.query(`select m.penerima, u.email, array_agg(m.id) nomor, count(*)::int n from permintaan m join orang o on o.id=m.penerima join akun a on a.id=o.akun_id join "user" u on u.id=a.id
    where m.status='menunggu' and m.diingatkan < 2 and m.dibuat < now() - make_interval(days => 7 * (m.diingatkan + 1)) and a.pengingat and a.dibekukan is null and not o.wafat group by 1, 2`)).rows;
  for (const x of r) { await tulisSurat(k, { tunggal: `pengingat:${x.penerima}:${new Date().toISOString().slice(0, 10)}`, ke: x.email, judul: 'Ada kerabat yang menunggu jawabanmu', isi: `${x.n} permintaan verifikasi masih menunggu.\n\nLihat siapa saja:\n${process.env.SITUS_URL ?? 'http://localhost:3000'}/\n\nPengingat ini bisa dimatikan di halaman Profil.` }); await k.query('update permintaan set diingatkan=diingatkan+1 where id = any($1)', [x.nomor]); }
  return r.length;
}
