import type { PoolClient } from 'pg';
import type { Klien } from '../db.ts';
import { kolamApp, transaksi } from '../db.ts';
import { Galat, tidakAda } from '../galat.ts';
import { bandingMarga, hurufMarga, slugMarga } from '../aturan/marga.ts';
import { jaga } from './batas.ts';
import { beri, beriOrang } from './kabar.ts';
import { rapikan } from './nikah.ts';
import type { Pelaku } from './pohon.ts';
export type Hub = 'ayah' | 'ibu' | 'anak' | 'saudara' | 'sepupu';
const BISA = "o.akun_id is not null and o.izin='setuju' and not o.wafat and a.dibekukan is null and a.lahir <= current_date - interval '18 years' and not tersembunyi(o.id, $1)";
/** C4: hanya di marga sendiri, marga orang tua, dan marga kakek nenek, supaya bukan tempat mencari orang asing. */
export async function margaKeluarga(k: Klien, p: Pelaku) { const r = (await k.query("select o.marga, min(l.d) d from leluhur($1, 2) l join orang o on o.id=l.id where o.marga is not null and slug_marga(o.marga)<>'' group by 1 order by 2, 1", [p.orang])).rows as { marga: string }[], ada = new Set<string>(); return r.map((x) => x.marga).filter((m) => { const s = slugMarga(m) + hurufMarga(m).join(); if (ada.has(s)) return false; ada.add(s); return true; }); }
export async function cariTerdaftar(p: Pelaku, nama: string, marga: string) {
  return transaksi(async (k) => {
    if (!(await margaKeluarga(k, p)).some((m) => slugMarga(m) === slugMarga(marga))) throw new Galat(403, 'BUKAN_MARGAMU', 'Pencarian ini hanya untuk margamu, marga orang tuamu, dan marga kakek nenekmu. Catat dulu marga mereka di pohon.');
    await jaga(k, 'cariorang:' + p.akun, 30, 60, 'Terlalu banyak pencarian. Coba lagi dalam satu jam.');
    return ((await k.query(`select o.id, o.nama, o.lahir_tahun, o.kota, o.marga from orang o join akun a on a.id=o.akun_id where ${BISA} and slug_marga(o.marga)=slug_marga($2) and (lower(o.nama) like lower($3) || '%' or lower(o.nama) like '% ' || lower($3) || '%' or lower(o.nama_lain) like '%|' || lower($3) || '%') and o.id not in (select jangkauan($1, 14)) order by o.nama limit 60`, [p.orang, marga, nama.replace(/[\\%_]/g, '\\$&')])).rows as { id: string; nama: string; lahir_tahun: number; kota: string | null; marga: string }[]).filter((x) => bandingMarga(x.marga, marga) !== 'beda').slice(0, 10);
  });
}
export async function mintaHubung(p: Pelaku, d: { ke?: string; kode?: string; hubungan: Hub; garis?: string; garisnya?: string }) {
  // Di luar transaksi, supaya percobaan yang gagal tetap terhitung
  if (d.kode) await jaga(kolamApp(), 'cari:' + p.akun, 20, 60, 'Terlalu banyak percobaan. Coba lagi dalam satu jam.');
  return transaksi(async (k) => {
    const o = (await k.query(`select o.id, o.jk, o.akun_id from orang o join akun a on a.id=o.akun_id where ${BISA} and ${d.kode ? 'a.kode=$2' : 'o.id=$2::uuid'}`, [p.orang, d.kode ? rapikan(d.kode) : d.ke])).rows[0];
    if (!o || o.id === p.orang) throw new Galat(404, 'KODE', 'Orang ini tidak ditemukan. Periksa lagi kodenya.');
    if ((await k.query('select 1 where $1::uuid in (select jangkauan($2, 60))', [o.id, p.orang])).rowCount) throw new Galat(409, 'SUDAH_TERSAMBUNG', 'Orang ini sudah ada di pohonmu.');
    if ((d.hubungan === 'ayah' && o.jk !== 'L') || (d.hubungan === 'ibu' && o.jk !== 'P')) throw new Galat(422, 'HUBUNGAN', d.hubungan === 'ayah' ? 'Orang ini tercatat perempuan, jadi tidak bisa menjadi ayah.' : 'Orang ini tercatat laki-laki, jadi tidak bisa menjadi ibu.');
    if ((await k.query("select 1 from permintaan_hubung where dari=$1 and ke=$2 and status='tidak' and dijawab > now() - interval '90 days'", [p.orang, o.id])).rowCount) return { tercatat: true }; // penolakan tidak diperlihatkan
    await jaga(k, 'hubung:' + p.akun, 10, 1440, 'Kamu sudah mengirim 10 permintaan hari ini. Coba lagi besok.');
    let gd: string | null = null, gk: string | null = null;
    if (d.hubungan === 'sepupu') { if (d.garis) { if (!(await tingkat(k, p.orang, d.garis))) throw tidakAda(); gd = d.garis; } if (d.garisnya && (await tingkat(k, o.id, d.garisnya))) gk = d.garisnya; if (gd && gk && (await tingkat(k, p.orang, gd)) !== (await tingkat(k, o.id, gk))) gk = null; } // jarak yang berbeda berarti bukan sepupu segenerasi
    const r = await k.query('insert into permintaan_hubung (dari, ke, hubungan, garis_dari, garis_ke) values ($1,$2,$3,$4,$5) on conflict do nothing returning id', [p.orang, o.id, d.hubungan, gd, gk]);
    if (r.rowCount) await beri(k, o.akun_id, 'Ada yang ingin menyambungkan pohonnya dengan pohonmu.', 'beranda', 'hubung:' + r.rows[0].id); return { tercatat: true };
  });
}
/** Nama leluhur pengirim hanya tampil kalau orangnya sudah wafat atau sudah setuju. */
export const kotakHubung = async (k: Klien, p: Pelaku) => (await k.query("select m.id, m.hubungan, o.nama, o.lahir_tahun, o.kota, o.marga, m.garis_ke, m.garis_dari is not null ada_garis, (select g.nama from orang g where g.id=m.garis_dari and (g.wafat or g.izin='setuju')) nama_garis, (select l.d from leluhur(m.dari, 3) l where l.id=m.garis_dari) tingkat from permintaan_hubung m join orang o on o.id=m.dari where m.ke=$1 and m.status='menunggu' order by m.dibuat", [p.orang])).rows;
/** C18: sepupu yang sudah saling mengakui tetapi pohonnya belum tersambung. */
export const sepupuLepas = async (k: Klien, p: Pelaku) => (await k.query("select distinct o.id, o.nama, exists (select 1 from permintaan_hubung w where w.status='menunggu' and ((w.dari=$1 and w.ke=o.id) or (w.ke=$1 and w.dari=o.id))) menunggu from permintaan_hubung m join orang o on o.id = case when m.dari=$1 then m.ke else m.dari end where $1 in (m.dari, m.ke) and m.hubungan='sepupu' and m.status='ya' and o.akun_id is not null and not tersembunyi(o.id, $1) and o.id not in (select jangkauan($1, 60)) order by o.nama", [p.orang])).rows;
/** 1 untuk orang tua, 2 untuk kakek dan nenek, 3 untuk buyut. */
const tingkat = async (k: Klien, anak: string, id: string): Promise<number> => (await k.query('select d from leluhur($1, 3) where id=$2 and d > 0', [anak, id])).rows[0]?.d ?? 0;
export async function jawabHubung(p: Pelaku, id: string, ya: boolean, d: { garis?: string; sama?: string } = {}) {
  return transaksi(async (k) => {
    const m = (await k.query("select dari, hubungan, garis_dari, garis_ke from permintaan_hubung where id=$1 and ke=$2 and status='menunggu' for update", [id, p.orang])).rows[0]; if (!m) throw tidakAda();
    await k.query('update permintaan_hubung set status=$2, dijawab=now() where id=$1', [id, ya ? 'ya' : 'tidak']); if (!ya) return { tercatat: true };
    await k.query('select pg_advisory_xact_lock(7701)');
    if (m.hubungan === 'sepupu') { const punyaku = m.garis_ke ?? d.garis; if (!m.garis_dari || !punyaku) { await beriOrang(k, m.dari, 'Kalian sudah saling mengakui sebagai sepupu. Pilih leluhur yang sama di halaman Pohon untuk menyambungkan pohonnya.', 'pohon'); return { tercatat: true, tersambung: false }; } await jadikanSepupu(k, p.orang, punyaku, m.dari, m.garis_dari, d.sama); await k.query('update permintaan_hubung set garis_ke=$2 where id=$1', [id, punyaku]); }
    else if (m.hubungan === 'saudara') await jadikanSaudara(k, m.dari, p.orang); else await jadikanAnak(k, m.hubungan === 'anak' ? p.orang : m.dari, m.hubungan === 'anak' ? m.dari : p.orang);
    await beriOrang(k, m.dari, 'Pohonmu sudah tersambung dengan pohon kerabatmu.', 'pohon'); return { tercatat: true };
  });
}
type O = { id: string; jk: string | null; akun_id: string | null; nama: string | null };
const ortu = async (k: Klien, id: string) => (await k.query('select o.id, o.jk, o.akun_id, o.nama from hubungan_anak h join orang o on o.id=h.ortu where h.anak=$1', [id])).rows as O[];
const satu = async (k: Klien, id: string) => (await k.query('select id, jk, akun_id, nama from orang where id=$1', [id])).rows[0] as O;
/** Kalau anaknya sudah mencatat orang tua itu tanpa akun, catatannya digabung ke akun orang tuanya. */
async function jadikanAnak(k: PoolClient, anak: string, tua: string) {
  const t = await satu(k, tua), lama = (await ortu(k, anak)).find((x) => x.jk === t.jk); if (lama?.id === tua) return; // sudah tersambung lewat jalan lain
  if (!lama) { const lain = (await ortu(k, anak))[0]; await k.query('insert into hubungan_anak (ortu, anak) values ($1,$2)', [tua, anak]); if (lain) await k.query('insert into pernikahan (a, b) values (least($1::uuid,$2::uuid), greatest($1::uuid,$2::uuid)) on conflict do nothing', [tua, lain.id]); return; }
  await laksanakan(k, (await k.query('insert into gabungan (utama, salinan) values ($1,$2) returning id', [tua, lama.id])).rows[0].id, tua, lama.id);
}
async function jadikanSaudara(k: PoolClient, a: string, b: string) {
  const [A, B] = [await ortu(k, a), await ortu(k, b)]; if (!A.length && !B.length) throw new Galat(422, 'ISI_ORTU', 'Catat dulu orang tua kalian di salah satu pohon, lalu kirim lagi permintaannya.');
  for (const jk of ['L', 'P']) { const x = A.find((o) => o.jk === jk), y = B.find((o) => o.jk === jk); if (x && y) { const u = y.akun_id ? y : x, s = u === x ? y : x; if (u.id !== s.id && !(await satu(k, s.id))?.akun_id && !(await k.query('select 1 from orang where id=$1 and digabung_ke is not null', [s.id])).rowCount) await laksanakan(k, (await k.query('insert into gabungan (utama, salinan) values ($1,$2) on conflict do nothing returning id', [u.id, s.id])).rows[0].id, u.id, s.id); else if (x.akun_id && y.akun_id && x.id !== y.id) throw new Galat(409, 'BEDA_AKUN', 'Orang tua kalian tercatat sebagai dua akun yang berbeda, jadi belum bisa disambungkan.'); } else if (x && !y) await k.query('insert into hubungan_anak (ortu, anak) values ($1,$2) on conflict do nothing', [x.id, b]); else if (y && !x) await k.query('insert into hubungan_anak (ortu, anak) values ($1,$2) on conflict do nothing', [y.id, a]); }
}
/** Dua orang sepupu kalau orang tuanya bersaudara, dan sepupu dua kali kalau kakek neneknya bersaudara. `sama`: leluhur sepupunya sudah tercatat di pohonku sebagai saudara leluhurku. */
async function jadikanSepupu(k: PoolClient, aku: string, punyaku: string, dia: string, punyanya: string, sama?: string) {
  const t = await tingkat(k, aku, punyaku); if (!t || t !== (await tingkat(k, dia, punyanya)) || punyaku === punyanya) throw new Galat(422, 'GARIS', 'Pilih orang tua dengan orang tua, atau kakek nenek dengan kakek nenek.');
  if ((await satu(k, punyanya)).akun_id || ((await satu(k, punyaku)).akun_id && !(await ortu(k, punyaku)).length)) throw new Galat(409, 'BERAKUN', 'Orang tua ini punya akun sendiri, jadi dia yang perlu disambungkan dulu.');
  if (!sama) { if (!(await ortu(k, punyaku)).length && !(await ortu(k, punyanya)).length) throw new Galat(422, 'ISI_LELUHUR', 'Catat dulu kakek, nenek, atau buyut yang sama di salah satu pohon, lalu coba lagi.'); return jadikanSaudara(k, punyaku, punyanya); }
  const S = (await k.query('select o.akun_id from hubungan_anak x join hubungan_anak y on y.ortu=x.ortu and y.anak<>x.anak join orang o on o.id=y.anak where x.anak=$1 and y.anak=$2 limit 1', [punyaku, sama])).rows[0]; if (!S || S.akun_id) throw tidakAda();
  await laksanakan(k, (await k.query('insert into gabungan (utama, salinan) values ($1,$2) returning id', [sama, punyanya])).rows[0].id, sama, punyanya);
}
/** Orang tua dari dua catatan yang sama juga orang yang sama, jadi pasangannya dihitung sampai ke atas. */
async function rangkaian(k: Klien, u: string, s: string, hasil: [O, O][] = []): Promise<[O, O][]> {
  if (u === s || hasil.some(([a, b]) => a.id === u && b.id === s)) return hasil; let U = await satu(k, u), Z = await satu(k, s); if (Z.akun_id && U.akun_id) throw new Galat(409, 'BEDA_AKUN', 'Keduanya punya akun sendiri, jadi bukan catatan ganda.'); if (Z.akun_id) [U, Z] = [Z, U]; hasil.push([U, Z]);
  const [A, B] = [await ortu(k, U.id), await ortu(k, Z.id)]; for (const jk of ['L', 'P']) { const x = A.find((o) => o.jk === jk), y = B.find((o) => o.jk === jk); if (x && y) await rangkaian(k, x.id, y.id, hasil); } return hasil;
}
async function laksanakan(k: PoolClient, id: string, utama: string, salinan: string) {
  for (const [U, Z] of await rangkaian(k, utama, salinan)) {
    const anak = (await k.query('delete from hubungan_anak where ortu=$1 or anak=$1 returning ortu, anak, jenis', [Z.id])).rows, nikah = (await k.query('delete from pernikahan where a=$1 or b=$1 returning a, b, status, tanggal', [Z.id])).rows;
    await k.query('insert into gabungan_isi (gabungan, utama, salinan, anak, nikah) values ($1,$2,$3,$4,$5)', [id, U.id, Z.id, JSON.stringify(anak), JSON.stringify(nikah)]);
    for (const h of anak) { const o = h.ortu === Z.id ? U.id : h.ortu, a = h.anak === Z.id ? U.id : h.anak; if (h.anak === Z.id) { const jk = (await satu(k, o)).jk; if ((await ortu(k, U.id)).some((x) => x.jk === jk)) continue; } if (o !== a) await k.query('insert into hubungan_anak (ortu, anak, jenis, gabungan) values ($1,$2,$3,$4) on conflict do nothing', [o, a, h.jenis, id]); }
    for (const n of nikah) { const x = n.a === Z.id ? U.id : n.a, y = n.b === Z.id ? U.id : n.b; if (x !== y) await k.query('insert into pernikahan (a, b, status, tanggal, gabungan) values (least($1::uuid,$2::uuid), greatest($1::uuid,$2::uuid), $3, $4, $5) on conflict do nothing', [x, y, n.status, n.tanggal, id]); }
    await k.query('update orang set digabung_ke=$2, versi=versi+1 where id=$1', [Z.id, U.id]);
  }
  await k.query('update gabungan set jadi=now() where id=$1', [id]);
}
/** B9: minimal dua kecocokan dari tahun lahir, nama pasangan, dan nama anak. Nama orangnya sendiri tidak dipakai karena bisa beda bahasa. */
export async function saranGanda(k: Klien, p: Pelaku) {
  return (await k.query(`with j as materialized (select x id from jangkauan($1, 14) x), c as materialized (select o.id, o.nama, o.lahir_tahun, o.jk, o.wafat, o.id in (select id from j) sini from orang o where o.akun_id is null and o.nama is not null and o.digabung_ke is null and o.izin='belum' and (o.wafat or (o.dibuat_oleh=$2 and o.id in (select id from j)))),
      s as materialized (select c.id, c.sini, lower(trim(x.nama)) n from c join pernikahan q on c.id in (q.a, q.b) join orang x on x.id=case when q.a=c.id then q.b else q.a end where x.nama is not null), a as materialized (select c.id, c.sini, lower(trim(x.nama)) n from c join hubungan_anak h on h.ortu=c.id join orang x on x.id=h.anak where x.nama is not null),
      calon as (select least(x.id, y.id) p, greatest(x.id, y.id) q from c x join c y on x.lahir_tahun=y.lahir_tahun and x.id<y.id and x.sini union select least(x.id, y.id), greatest(x.id, y.id) from c x join c y on x.lahir_tahun=y.lahir_tahun and y.id<x.id and x.sini union select least(x.id, y.id), greatest(x.id, y.id) from s x join s y on x.n=y.n and x.id<>y.id and x.sini union select least(x.id, y.id), greatest(x.id, y.id) from a x join a y on x.n=y.n and x.id<>y.id and x.sini)
    select x.id satu, y.id dua, x.nama nama_satu, y.nama nama_dua, x.lahir_tahun tahun_satu, y.lahir_tahun tahun_dua, not (x.sini and y.sini) pohon_lain from calon z join c x on x.id=z.p join c y on y.id=z.q
    where (x.sini or y.sini) and (x.jk is null or y.jk is null or x.jk=y.jk) and ((x.sini and y.sini) or (x.wafat and y.wafat)) and not exists (select 1 from leluhur(x.id, 12) l where l.id=y.id) and not exists (select 1 from leluhur(y.id, 12) l where l.id=x.id)
      and not exists (select 1 from hubungan_anak h join hubungan_anak g on h.ortu=g.ortu where h.anak=x.id and g.anak=y.id and x.nama<>y.nama) and not exists (select 1 from gabungan g where least(g.utama, g.salinan)=x.id and greatest(g.utama, g.salinan)=y.id and (g.batal is null or g.batal > now() - interval '90 days'))
      and (case when x.lahir_tahun=y.lahir_tahun then 1 else 0 end) + (select count(distinct u.n) from s u join s v on u.n=v.n where u.id=x.id and v.id=y.id) + (select count(distinct u.n) from a u join a v on u.n=v.n where u.id=x.id and v.id=y.id) >= 2 limit 20`, [p.orang, p.akun])).rows;
}
/** Anggota terverifikasi di tiap sisi. Kalau kedua catatan sudah di pohon yang sama, sisinya satu. */
async function sisi(k: Klien, u: string, s: string) {
  const ambil = async (x: string) => (await k.query('select o.id, o.akun_id, o.terverifikasi_pada is not null sah from orang o where o.id in (select jangkauan($1, 60)) and o.akun_id is not null and not o.wafat', [x])).rows as { id: string; akun_id: string; sah: boolean }[];
  const satu = !!(await k.query('select 1 where $1::uuid in (select jangkauan($2, 60))', [u, s])).rowCount, A = await ambil(u); return satu ? [A] : [A, await ambil(s)];
}
/** B10: dua anggota terverifikasi dari tiap cabang. Cabang yang anggotanya lebih sedikit memakai semua yang ada. */
const cukup = (S: Awaited<ReturnType<typeof sisi>>, setuju: string[]) => S.every((x) => { const sah = x.filter((o) => o.sah), boleh = sah.length ? sah : x, perlu = Math.min(2, boleh.length); return boleh.length > 0 && boleh.filter((o) => setuju.includes(o.id)).length >= perlu; });
export async function usulGabung(p: Pelaku, satuId: string, duaId: string) {
  return transaksi(async (k) => {
    const sini = (await k.query('select count(*)::int n from orang where id = any($2) and digabung_ke is null and nama is not null and id in (select jangkauan($1, 14))', [p.orang, [satuId, duaId]])).rows[0].n; if (sini < 2 && !(await saranGanda(k, p)).some((x) => [x.satu, x.dua].sort().join() === [satuId, duaId].sort().join())) throw tidakAda();
    return usulkanGabung(k, p, satuId, duaId);
  });
}
/** Yang memanggil sudah memastikan kedua catatan boleh dilihat pengusulnya. */
export async function usulkanGabung(k: PoolClient, p: Pelaku, satuId: string, duaId: string) {
    const R = await rangkaian(k, satuId, duaId), [U, Z] = R[0], r = await k.query('insert into gabungan (utama, salinan) values ($1,$2) on conflict do nothing returning id', [U.id, Z.id]); if (!r.rowCount) throw new Galat(409, 'SUDAH_DIUSULKAN', 'Penggabungan ini sudah diusulkan.');
    const id = r.rows[0].id as string, S = await sisi(k, U.id, Z.id); for (const o of S.flat()) if (o.id !== p.orang) await beri(k, o.akun_id, `Ada usulan menggabungkan catatan ganda: ${U.nama} dan ${Z.nama}.`, 'beranda', `gabung:${id}:${o.id}`); return setujuiDalam(k, p, id, S);
}
async function setujuiDalam(k: PoolClient, p: Pelaku, id: string, S: Awaited<ReturnType<typeof sisi>>) {
  await k.query('insert into gabungan_setuju values ($1,$2) on conflict do nothing', [id, p.orang]); const setuju = (await k.query('select orang from gabungan_setuju where gabungan=$1', [id])).rows.map((x) => x.orang as string); if (!cukup(S, setuju)) return { id, jadi: false };
  const g = (await k.query('select utama, salinan from gabungan where id=$1', [id])).rows[0]; await k.query('select pg_advisory_xact_lock(7701)'); await laksanakan(k, id, g.utama, g.salinan); return { id, jadi: true };
}
export async function daftarGabung(k: Klien, p: Pelaku) {
  const r = (await k.query('select g.id, g.jadi, u.nama utama, s.nama salinan, u.lahir_tahun tahun_utama, s.lahir_tahun tahun_salinan, g.utama uid, g.salinan sid, exists (select 1 from gabungan_setuju x where x.gabungan=g.id and x.orang=$1) aku_setuju from gabungan g join orang u on u.id=g.utama join orang s on s.id=g.salinan where g.batal is null and (g.utama in (select jangkauan($1, 60)) or g.salinan in (select jangkauan($1, 60))) order by g.dibuat desc limit 50', [p.orang])).rows;
  return { saran: await saranGanda(k, p), usulan: r.filter((x) => !x.jadi).map(({ uid, sid, ...x }) => x), jadi: r.filter((x) => x.jadi).map(({ uid, sid, ...x }) => x) };
}
export async function jawabGabung(p: Pelaku, id: string, ya: boolean) {
  return transaksi(async (k) => { const g = (await k.query('select utama, salinan from gabungan where id=$1 and jadi is null and batal is null for update', [id])).rows[0]; if (!g) throw tidakAda(); const S = await sisi(k, g.utama, g.salinan), aku = S.flat().find((x) => x.id === p.orang); if (!aku) throw tidakAda();
    if (!ya) { await k.query('update gabungan set batal=now() where id=$1', [id]); return { id, jadi: false }; } return setujuiDalam(k, p, id, S); });
}
/** Memisahkan mengembalikan semua garis catatan ganda seperti sebelum digabung. */
export async function pisahkan(p: Pelaku, id: string) {
  return transaksi(async (k) => { const g = (await k.query('select utama from gabungan where id=$1 and jadi is not null and batal is null for update', [id])).rows[0]; if (!g || !(await k.query('select 1 from orang where id=$1 and terverifikasi_pada is not null and $2::uuid in (select jangkauan($1, 60))', [p.orang, g.utama])).rowCount) throw tidakAda();
    await k.query('select pg_advisory_xact_lock(7701)'); const isi = (await k.query('select utama, salinan, anak, nikah from gabungan_isi where gabungan=$1 order by id desc', [id])).rows; await k.query('delete from hubungan_anak where gabungan=$1', [id]); await k.query('delete from pernikahan where gabungan=$1', [id]);
    for (const x of isi) { await k.query('update orang set digabung_ke=null, versi=versi+1 where id=$1', [x.salinan]); for (const h of x.anak) await k.query('insert into hubungan_anak (ortu, anak, jenis) select $1,$2,$3 where exists (select 1 from orang where id=$1) and exists (select 1 from orang where id=$2) on conflict do nothing', [h.ortu, h.anak, h.jenis]); for (const n of x.nikah) await k.query('insert into pernikahan (a, b, status, tanggal) select $1,$2,$3,$4 where exists (select 1 from orang where id=$1) and exists (select 1 from orang where id=$2) on conflict do nothing', [n.a, n.b, n.status, n.tanggal]); }
    await k.query('update gabungan set batal=now() where id=$1', [id]); for (const o of (await k.query('select x.orang from gabungan_setuju x where x.gabungan=$1 and x.orang<>$2', [id, p.orang])).rows) await beriOrang(k, o.orang, 'Satu penggabungan catatan dipisahkan lagi.', 'pohon'); return { tercatat: true }; });
}
