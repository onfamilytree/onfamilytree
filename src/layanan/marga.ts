import type { Klien } from '../db.ts';
import { kolamApp, transaksi } from '../db.ts';
import { Galat } from '../galat.ts';
import { tampilanKota } from '../aturan/index.ts';
import { alamatSah, hurufMarga, MARGA_UMUM, namaDariSlug, PEMBUKA_MARGA, slugMarga, tahapMarga, tanpaHan } from '../aturan/marga.ts';
import type { Pelaku } from './pohon.ts';
import { tulisSurat } from './surat.ts';
import { beriOrang } from './kabar.ts';
const SITUS = () => process.env.SITUS_URL ?? 'http://localhost:3000';
export const alamatMarga = (slug: string) => { const u = new URL(SITUS()); return u.protocol === 'https:' ? `https://${slug}.${u.host}` : `${u.origin}/marga/${slug}`; };
const AKTIF = "o.akun_id is not null and not o.wafat and exists (select 1 from akun a where a.id = o.akun_id and a.dibekukan is null and not a.remaja)";

/** Keluarga terbesar yang sudah ikut: satu orang di tengah beserta kerabat dekatnya yang juga ikut. Minimal satu di antaranya bermarga itu. */
async function terkumpul(k: Klien, slug: string): Promise<number> {
  return (await k.query(`with i as (select o.id, slug_marga(o.marga) = $1 inti from marga_ikut m join orang o on o.id = m.orang where m.slug = $1 and ${AKTIF})
    select coalesce(max(n), 0)::int n from (select 1 + count(j.id) n, c.inti or coalesce(bool_or(j.inti), false) ada from i c left join i j on j.id in (select kerabat_dekat(c.id)) group by c.id, c.inti) x where ada`, [slug])).rows[0].n;
}
export type PerHuruf = { huruf: string; terdaftar: string; terverifikasi: string };
/** M13: anggota per huruf marga. Huruf kosong berarti belum diketahui. */
async function perHuruf(k: Klien, slug: string): Promise<PerHuruf[]> {
  const n = new Map<string, [number, number]>();
  for (const x of (await k.query(`select coalesce(substring(o.marga from '[㐀-鿿]+'), '') h, count(*)::int d, count(*) filter (where o.terverifikasi_pada is not null)::int v from orang o where slug_marga(o.marga) = $1 and ${AKTIF} group by 1`, [slug])).rows) { const H = hurufMarga(x.h), h = H.length === 1 ? H[0] : '', y = n.get(h) ?? [0, 0]; n.set(h, [y[0] + x.d, y[1] + x.v]); }
  return [...n].sort((a, b) => Number(!a[0]) - Number(!b[0]) || b[1][0] - a[1][0]).map(([huruf, [d, v]]) => ({ huruf, terdaftar: tampilanKota(d)?.teks ?? '0', terverifikasi: tampilanKota(v)?.teks ?? '0' }));
}
/** Menghitung ulang angka publik satu marga, lalu membukanya bila syaratnya terpenuhi. */
export async function segarkan(k: Klien, slug: string) {
  const m = (await k.query('select nama, dibuka from marga where slug = $1 for update', [slug])).rows[0];
  if (!m) return;
  const n = await terkumpul(k, slug), h = (await k.query(`select (select count(*)::int from marga_ikut m join orang o on o.id = m.orang where m.slug = $1 and ${AKTIF}) peminta,
    (select count(*)::int from orang o where slug_marga(o.marga) = $1 and ${AKTIF}) terdaftar, (select count(*)::int from orang o where slug_marga(o.marga) = $1 and o.terverifikasi_pada is not null and ${AKTIF}) terverifikasi`, [slug])).rows[0];
  if (!m.dibuka && n >= PEMBUKA_MARGA) {
    m.dibuka = (await k.query('update marga set dibuka = now() where slug = $1 returning dibuka', [slug])).rows[0].dibuka;
    for (const o of (await k.query('select o.id, u.email from marga_ikut m join orang o on o.id = m.orang join "user" u on u.id = o.akun_id where m.slug = $1', [slug])).rows) {
      await beriOrang(k, o.id, `Halaman marga ${m.nama} sudah terbuka.`, 'marga', `marga:${slug}:${o.id}`);
      await tulisSurat(k, { tunggal: `marga:${slug}:${o.id}`, ke: o.email, judul: `Halaman marga ${m.nama} sudah terbuka`, isi: `Keluargamu sudah lengkap ${PEMBUKA_MARGA} orang, jadi halaman marga ${m.nama} terbuka.\n\n${alamatMarga(slug)}\n\nBagikan alamat ini ke orang yang semarga.` }); }
  }
  await k.query('delete from marga_publik where slug = $1', [slug]);
  if (!h.peminta && !m.dibuka) { await k.query('delete from marga where slug = $1', [slug]); return; }
  await k.query('insert into marga_publik values ($1,$2,$3,$4,$5,$6,$7,$8)', [slug, m.nama, h.peminta, Math.min(n, PEMBUKA_MARGA), m.dibuka, m.dibuka ? tampilanKota(h.terdaftar)?.teks ?? '0' : null, m.dibuka ? tampilanKota(h.terverifikasi)?.teks ?? '0' : null, JSON.stringify(m.dibuka ? await perHuruf(k, slug) : [])]);
  if (!m.dibuka) return;
  for (const x of (await k.query(`select initcap(lower(trim(o.kota))) kota, count(*)::int n from orang o where slug_marga(o.marga) = $1 and trim(coalesce(o.kota, '')) <> '' and ${AKTIF} group by 1`, [slug])).rows) { const t = tampilanKota(x.n)!; await k.query('insert into marga_kota values ($1,$2,$3,$4)', [slug, x.kota, t.teks, t.angka]); }
  // Hanya antar marga yang sudah terbuka, supaya satu pernikahan tidak bisa ditebak dari marga yang masih sepi
  await k.query(`insert into marga_sambung select distinct $1, b.slug from pernikahan n join orang x on x.id in (n.a, n.b) join orang y on y.id in (n.a, n.b) and y.id <> x.id join marga b on b.slug = slug_marga(y.marga) and b.dibuka is not null where slug_marga(x.marga) = $1 and b.slug <> $1`, [slug]);
}
export async function segarkanSemua() { for (const m of (await kolamApp().query('select slug from marga order by slug')).rows) await transaksi((k) => segarkan(k, m.slug)); }

const publik = async (k: Klien, slug: string) => (await k.query('select nama, peminta, terkumpul, dibuka from marga_publik where slug = $1', [slug])).rows[0] ?? null;
/** Dipakai halaman publik dengan akun database yang tidak bisa membaca tabel orang. */
export async function halamanMarga(k: Klien, slug: string) {
  const m = (await k.query('select nama, peminta, terkumpul, dibuka, terdaftar, terverifikasi, huruf from marga_publik where slug = $1', [slug])).rows[0] ?? null;
  const kota = m?.dibuka ? (await k.query('select kota, teks from marga_kota where slug = $1 order by angka desc, kota limit 30', [slug])).rows as { kota: string; teks: string }[] : [];
  const sambung = m?.dibuka ? (await k.query('select p.slug, p.nama from marga_sambung s join marga_publik p on p.slug = s.ke where s.slug = $1 order by p.nama limit 30', [slug])).rows as { slug: string; nama: string }[] : [];
  return { nama: (m?.nama ?? namaDariSlug(slug)) as string, tahap: tahapMarga(m), peminta: m?.peminta ?? 0, terkumpul: m?.terkumpul ?? 0, terdaftar: m?.terdaftar as string | null, terverifikasi: m?.terverifikasi as string | null, huruf: (m?.huruf ?? []) as PerHuruf[], kota, sambung };
}
/** Hanya marga yang halamannya sudah terbuka, dan hubungan antar marga itu. */
export async function margaDiGalaksi(k: Klien) {
  const buka = (await k.query('select p.slug, p.nama, coalesce((select sum(angka) from marga_kota c where c.slug = p.slug), 0)::int orang from marga_publik p where p.dibuka is not null order by p.dibuka limit 200')).rows as { slug: string; nama: string; orang: number }[];
  const sambung = (await k.query('select distinct least(slug, ke) a, greatest(slug, ke) b from marga_sambung limit 600')).rows.map((r) => [r.a, r.b] as [string, string]);
  return { buka, sambung };
}
/** Marga sendiri, ditambah marga yang sedang dikumpulkan kerabat dekatnya. */
export async function margaku(k: Klien, p: Pelaku) {
  const o = (await k.query('select marga from orang where id = $1', [p.orang])).rows[0], slug = slugMarga(o.marga ?? '');
  const r = (await k.query(`select m.slug, m.nama, exists (select 1 from marga_ikut i where i.slug = m.slug and i.orang = $1) ikut from marga m where m.slug = $2 or exists (select 1 from marga_ikut i where i.slug = m.slug and (i.orang = $1 or i.orang in (select kerabat_dekat($1)))) order by m.slug = $2 desc, m.nama`, [p.orang, slug])).rows;
  const isi = []; for (const m of r) isi.push({ ...m, ...(await publik(k, m.slug)), alamat: alamatMarga(m.slug), sendiri: m.slug === slug });
  if (slug && alamatSah(slug) && !r.some((m) => m.slug === slug)) isi.unshift({ slug, nama: o.marga, ikut: false, peminta: 0, terkumpul: 0, dibuka: null, alamat: alamatMarga(slug), sendiri: true });
  const daftar = []; for (const m of isi) daftar.push({ ...m, tahap: tahapMarga(m), tautan: (await tautanMarga(k, m.slug)).tautan });
  return { marga: o.marga as string | null, daftar };
}
export async function ikutMarga(p: Pelaku, nama: string) {
  const slug = slugMarga(nama), rapi = nama.trim().replace(/\s+/g, ' '), latin = tanpaHan(rapi);
  if (!alamatSah(slug)) throw new Galat(422, 'MARGA', 'Tulis marga dengan huruf Latin, misalnya Nasution atau Lim.');
  return transaksi(async (k) => {
    const o = (await k.query('select marga from orang where id = $1 for update', [p.orang])).rows[0];
    if (!o.marga) await k.query('update orang set marga = $1, versi = versi + 1 where id = $2', [rapi, p.orang]);
    else if (slugMarga(o.marga) !== slug && !(await k.query('select 1 from marga_ikut where slug = $1 and orang in (select kerabat_dekat($2))', [slug, p.orang])).rowCount)
      throw new Galat(403, 'BUKAN_KERABAT', 'Kamu bisa ikut membuka marga lain setelah kerabat dekatmu yang bermarga itu ikut lebih dulu.');
    await k.query('insert into marga (slug, nama) values ($1,$2) on conflict do nothing', [slug, latin === latin.toLowerCase() || latin === latin.toUpperCase() ? namaDariSlug(slug) : latin]);
    await k.query('insert into marga_ikut (slug, orang) values ($1,$2) on conflict do nothing', [slug, p.orang]);
    await segarkan(k, slug); return { slug, ...(await publik(k, slug)) };
  });
}
export async function keluarMarga(p: Pelaku, slug: string) {
  return transaksi(async (k) => { await k.query('delete from marga_ikut where slug = $1 and orang = $2', [slug, p.orang]); await segarkan(k, slug); return { selesai: true }; });
}
const JATAH = (diminta: boolean) => (diminta ? 45 : 25);
const jatahTerpakai = async (k: Klien) => (await k.query("select count(*)::int n from alamat_aktif where waktu > now() - interval '7 days'")).rows[0].n as number;
/** Tautan untuk dibagikan. Alamat marga sendiri kalau bisa dibuka, dan halaman di situs utama kalau jatah sertifikat minggu ini habis. */
export async function tautanMarga(k: Klien, slug: string): Promise<{ tautan: string; aktif: boolean }> {
  const aktif = !!(await k.query('select 1 from alamat_aktif where slug = $1', [slug])).rowCount;
  if (aktif) return { tautan: alamatMarga(slug), aktif };
  const diminta = !!(await k.query('select 1 from marga where slug = $1', [slug])).rowCount, bisa = alamatSah(slug) && (diminta || MARGA_UMUM.has(slug)) && (await jatahTerpakai(k)) < JATAH(diminta);
  return { tautan: bisa ? alamatMarga(slug) : `${SITUS()}/marga/${slug}`, aktif };
}
/** Ditanyakan Caddy sebelum memasang sertifikat. Penerbit sertifikat membatasi 50 alamat baru per minggu, jadi sebagian jatah disimpan untuk marga yang benar-benar diminta. */
export async function bolehBeralamat(domain: string): Promise<boolean> {
  const inti = new URL(SITUS()).hostname; if (!domain.endsWith('.' + inti)) return false;
  const slug = domain.slice(0, -inti.length - 1); if (!alamatSah(slug)) return false;
  return transaksi(async (k) => {
    await k.query('select pg_advisory_xact_lock(7702)');
    if ((await k.query('select 1 from alamat_aktif where slug = $1', [slug])).rowCount) return true;
    const diminta = !!(await k.query('select 1 from marga where slug = $1', [slug])).rowCount;
    if (!diminta && !MARGA_UMUM.has(slug)) return false;
    if ((await jatahTerpakai(k)) >= JATAH(diminta)) return false;
    await k.query('insert into alamat_aktif (slug) values ($1)', [slug]); return true;
  });
}
