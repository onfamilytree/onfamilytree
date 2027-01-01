import type { Klien } from '../db.ts';
import { transaksi } from '../db.ts';
import { Galat, tidakAda } from '../galat.ts';
import { tampilanKota } from '../aturan/index.ts';
import { kunciKota } from '../aturan/kota.ts';
import { jaga } from './batas.ts';
import { beri, beriOrang } from './kabar.ts';
import type { Pelaku } from './pohon.ts';
const TAMPIL = "o.akun_id is not null and o.izin='setuju' and not o.wafat and o.terverifikasi_pada is not null and a.dibekukan is null and a.lahir <= current_date - interval '18 years' and o.id<>$1 and not tersembunyi(o.id, $1) and not terblokir(o.id, $1)";
/** F3: sebutan hubungan tanpa membuka nama kerabat mana pun. a dan b adalah langkah masing-masing ke leluhur bersama. */
export function sebutan(a: number | null, b: number | null): string {
  if (a === null || b === null) return 'Tidak ditemukan hubungan keluarga dari data yang tercatat';
  const n = Math.min(a, b), beda = Math.abs(a - b), naik = a > b; if (!n) return beda === 1 ? (naik ? 'Orang tuamu' : 'Anakmu') : beda === 2 ? (naik ? 'Kakek atau nenekmu' : 'Cucumu') : naik ? 'Leluhurmu' : 'Keturunanmu';
  if (!beda) return n === 1 ? 'Kalian bersaudara' : n === 2 ? 'Kalian sepupu' : n === 3 ? 'Kakek nenek kalian bersaudara' : n === 4 ? 'Buyut kalian bersaudara' : `Leluhur kalian ${n - 1} generasi di atas bersaudara`;
  if (n === 1) return beda === 1 ? (naik ? 'Paman atau bibimu' : 'Keponakanmu') : naik ? 'Saudara kakek nenekmu' : 'Cucu saudaramu';
  return `Kalian kerabat jauh, jaraknya ${a + b} langkah`;
}
const sah = async (k: Klien, p: Pelaku) => { if (!(await k.query('select 1 from orang where id=$1 and terverifikasi_pada is not null', [p.orang])).rowCount) throw new Galat(403, 'BELUM_TERVERIFIKASI', 'Bagian ini terbuka setelah kamu terverifikasi.'); };
/** F1: angka per kota dibulatkan, sama seperti di halaman marga. */
export async function peta(k: Klien, p: Pelaku) {
  const aku = (await k.query('select kontak from bisa_ditemukan where orang=$1', [p.orang])).rows[0], verif = !!(await k.query('select 1 from orang where id=$1 and terverifikasi_pada is not null', [p.orang])).rowCount;
  const kota = (await k.query("select kunci_kota(o.kota) kunci, mode() within group (order by initcap(lower(trim(o.kota)))) kota, count(*)::int n from orang o join akun a on a.id=o.akun_id where o.terverifikasi_pada is not null and o.izin='setuju' and not o.wafat and a.dibekukan is null and kunci_kota(o.kota)<>'' group by 1 order by 3 desc, 2 limit 300")).rows.map((x) => ({ kota: x.kota as string, ...tampilanKota(x.n)! }));
  return { terverifikasi: verif, ditemukan: !!aku, kontak: aku?.kontak ?? '', kota };
}
export async function aturDitemukan(p: Pelaku, d: { ya: boolean; kontak?: string; versiTeks: string }) {
  return transaksi(async (k) => { if (!d.ya) { await k.query('delete from bisa_ditemukan where orang=$1', [p.orang]); await k.query("update persetujuan set ditarik=now() where akun_id=$1 and tujuan='ditemukan' and ditarik is null", [p.akun]); return { ditemukan: false }; }
    await sah(k, p); const r = await k.query('insert into bisa_ditemukan (orang, kontak) values ($1,$2) on conflict (orang) do update set kontak=excluded.kontak returning (xmax = 0) baru', [p.orang, d.kontak ?? '']); if (r.rows[0].baru) await k.query("insert into persetujuan (akun_id, tujuan, versi_teks) values ($1,'ditemukan',$2)", [p.akun, d.versiTeks]); return { ditemukan: true }; });
}
/** F2 dan F7: hanya orang yang menyalakannya, dan hanya untuk anggota terverifikasi. */
export async function diKota(k: Klien, p: Pelaku, kota: string) {
  await sah(k, p); const r = (await k.query(`select o.id, o.nama, o.marga, o.kota, j.a, j.b, (select case when n.status='ya' then 'ya' when n.dari=$1 then 'terkirim' when n.status='menunggu' then 'untukku' end from kenalan n where $1 in (n.dari, n.ke) and o.id in (n.dari, n.ke) order by n.dibuat desc limit 1) kenal
    from bisa_ditemukan t join orang o on o.id=t.orang join akun a on a.id=o.akun_id left join lateral jalur($1, o.id) j on true where ${TAMPIL} and kunci_kota(o.kota)=$2 order by j.a+j.b nulls last, o.nama limit 60`, [p.orang, kunciKota(kota)])).rows;
  return r.map(({ a, b, ...x }) => ({ ...x, hubungan: sebutan(a, b) }));
}
/** `semarga`: penghubung keluarga semarga yang sudah ikut titik temu (G17), jadi tidak perlu menyalakan peta. */
export async function ajakKenal(p: Pelaku, ke: string, semarga = false) {
  return transaksi(async (k) => { await sah(k, p); const o = (await k.query(`select o.akun_id from orang o join akun a on a.id=o.akun_id where ${TAMPIL} and o.id=$2 and ($3 or exists (select 1 from bisa_ditemukan t where t.orang=o.id))`, [p.orang, ke, semarga])).rows[0]; if (!o) throw tidakAda();
    if ((await k.query("select 1 from kenalan where dari=$1 and ke=$2 and status='tidak' and dijawab > now() - interval '90 days'", [p.orang, ke])).rowCount) return { tercatat: true }; // F4: tidak terkirim lagi, dan penolakannya tidak diperlihatkan
    const balik = (await k.query("select id from kenalan where dari=$2 and ke=$1 and status='menunggu' for update", [p.orang, ke])).rows[0]; if (balik) { await k.query("update kenalan set status='ya', dijawab=now() where id=$1", [balik.id]); await beri(k, o.akun_id, 'Kalian sudah terhubung.', 'saudara'); return { tercatat: true }; }
    if ((await k.query("select 1 from kenalan where least(dari, ke)=least($1::uuid,$2::uuid) and greatest(dari, ke)=greatest($1::uuid,$2::uuid) and status<>'tidak'", [p.orang, ke])).rowCount) throw new Galat(409, 'SUDAH', 'Permintaan ini sudah dikirim.');
    await jaga(k, 'kenal:' + p.akun, 10, 1440, 'Kamu sudah mengirim 10 permintaan hari ini. Coba lagi besok.'); const id = (await k.query('insert into kenalan (dari, ke) values ($1,$2) returning id', [p.orang, ke])).rows[0].id; await beri(k, o.akun_id, 'Ada yang ingin terhubung denganmu.', 'saudara', 'kenal:' + id); return { tercatat: true }; });
}
export async function daftarKenalan(k: Klien, p: Pelaku) {
  const r = (await k.query(`select n.id, n.status, n.dari=$1 kiriman, o.id orang, o.nama, o.marga, o.kota, j.a, j.b, case when n.status='ya' then (select t.kontak from bisa_ditemukan t where t.orang=o.id) end kontak from kenalan n join orang o on o.id=case when n.dari=$1 then n.ke else n.dari end join akun a on a.id=o.akun_id left join lateral jalur($1, o.id) j on true where $1 in (n.dari, n.ke) and ${TAMPIL} and not (n.status='tidak' and n.ke=$1) order by n.dibuat desc limit 200`, [p.orang])).rows;
  return r.map(({ a, b, ...x }) => ({ ...x, status: x.status === 'tidak' ? 'menunggu' : x.status, hubungan: sebutan(a, b) }));
}
export async function jawabKenal(p: Pelaku, id: string, ya: boolean) { return transaksi(async (k) => { const r = (await k.query("update kenalan set status=$3, dijawab=now() where id=$1 and ke=$2 and status='menunggu' and not terblokir(dari, ke) returning dari", [id, p.orang, ya ? 'ya' : 'tidak'])).rows[0]; if (!r) throw tidakAda(); if (ya) await beriOrang(k, r.dari, 'Permintaanmu untuk terhubung diterima.', 'saudara'); return { tercatat: true }; }); }
/** E10: keduanya langsung tidak saling menemukan, dan kenalan yang sudah ada putus. */
export async function blokir(p: Pelaku, orang: string, ya: boolean) { return transaksi(async (k) => { if (ya) { if (!(await k.query('select 1 from orang where id=$1 and id<>$2 and akun_id is not null', [orang, p.orang])).rowCount) throw tidakAda(); await k.query('insert into blokir (oleh, terhadap) values ($1,$2) on conflict do nothing', [p.orang, orang]); await k.query('delete from kenalan where $1 in (dari, ke) and $2 in (dari, ke)', [p.orang, orang]); } else await k.query('delete from blokir where oleh=$1 and terhadap=$2', [p.orang, orang]); return { tercatat: true }; }); }
export const daftarBlokir = async (k: Klien, p: Pelaku) => (await k.query("select b.terhadap id, case when o.izin='setuju' then o.nama end nama from blokir b join orang o on o.id=b.terhadap where b.oleh=$1 order by b.waktu desc", [p.orang])).rows;
