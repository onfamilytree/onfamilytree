import type { Klien } from '../db.ts';
import { kolamApp, transaksi } from '../db.ts';
import { Galat, tidakAda } from '../galat.ts';
import { ambilHan, bandingMarga, calonHuruf, ejaanLain, hurufMarga, slugMarga } from '../aturan/marga.ts';
import { pendamping } from '../aturan/nama.ts';
import { penerusKeAtas, petunjuk, type Orangtua, type Wafat } from '../aturan/semarga.ts';
import { latinOrang } from '../latin.ts';
import { jaga } from './batas.ts';
import { beri } from './kabar.ts';
import type { Pelaku } from './pohon.ts';
import { ajakKenal } from './saudara.ts';
import { usulkanGabung } from './sambung.ts';
const MAKS = 60; // keluarga yang dibandingkan sekali buka
type Baris = { id: string | null; orang: string; marga: string; kampung: string | null; kota: string | null; generasi: string | null; budaya: string; sah: boolean };
type Garis = Wafat & Orangtua & { wafat: boolean };
type Kel = Baris & { huruf: string; garis: Garis[]; wafat: Wafat[]; puncak: Garis; tinggi: number };
/** Garis marga tiap keluarga dari penghubungnya ke atas, lalu orang wafat di bawah leluhur teratasnya. Orang hidup tidak pernah diambil namanya. */
async function lengkapi(k: Klien, L: Baris[]): Promise<Kel[]> {
  if (!L.length) return [];
  const r = (await k.query(`select b.orang akar, h.anak, o.id, o.jk, o.marga, o.nama, o.nama_lain, o.aksara, o.lahir_tahun, o.wafat_tahun, o.wafat and o.nama is not null and o.izin='belum' wafat from unnest($1::uuid[]) b(orang), lateral leluhur(b.orang, 60) l join hubungan_anak h on h.anak=l.id join orang o on o.id=h.ortu`, [L.map((x) => x.orang)])).rows as (Garis & { akar: string; anak: string })[];
  const naik = new Map<string, Garis[]>(); for (const x of r) naik.set(x.akar + x.anak, [...(naik.get(x.akar + x.anak) ?? []), x]);
  const hasil: Kel[] = []; for (const b of L) { const garis: Garis[] = []; let kini = b.orang, n = 0, puncak: Garis | undefined, tinggi = 0; while (n++ < 60) { const o = penerusKeAtas(naik.get(b.orang + kini) ?? [], b.marga, b.budaya === 'minang') as Garis | undefined; if (!o) break; if (o.wafat) { garis.unshift(o); puncak = o; tinggi = n + 1; } kini = o.id; } if (puncak) hasil.push({ ...b, huruf: ambilHan(b.marga) || (calonHuruf(b.marga).length === 1 ? calonHuruf(b.marga)[0].huruf : ''), garis, puncak, tinggi, wafat: [] }); }
  if (!hasil.length) return [];
  const w = (await k.query(`with recursive t(akar, id, d) as (select * from unnest($1::uuid[], $2::uuid[], $3::int[]) union select t.akar, h.anak, 0 from t join hubungan_anak h on h.ortu=t.id) select t.akar, o.id, o.nama, o.nama_lain, o.aksara, o.lahir_tahun, o.wafat_tahun from t join orang o on o.id=t.id where o.wafat and o.nama is not null and o.izin='belum' limit 20000`, [hasil.map((x) => x.orang), hasil.map((x) => x.puncak.id), hasil.map(() => 0)])).rows as (Wafat & { akar: string })[];
  const per = new Map(hasil.map((x) => [x.orang, x])); for (const { akar, ...x } of w) per.get(akar)!.wafat.push(x); return hasil;
}
const KOLOM = "m.id, m.orang, o.marga, m.kampung, m.kota, m.generasi, o.budaya, o.terverifikasi_pada is not null sah", DARI = "keluarga_marga m join orang o on o.id=m.orang join akun a on a.id=o.akun_id and a.dibekukan is null and not a.remaja where o.marga is not null and not o.wafat";
const aku = async (k: Klien, p: Pelaku): Promise<Baris> => { const o = (await k.query('select null id, id orang, marga, null kampung, kota, null generasi, budaya, terverifikasi_pada is not null sah from orang where id=$1', [p.orang])).rows[0]; if (!slugMarga(o.marga ?? '')) throw new Galat(422, 'ISI_MARGA', 'Isi dulu margamu di halaman Profil.'); return o; };
const ejaan = (slug: string) => [slug, ...ejaanLain(slug).flatMap((e) => e.nama.map((n) => n.slug))];
const tampil = (o: Garis) => ({ id: o.id, nama: o.nama, dua: pendamping({ nama: o.nama, namaLain: o.nama_lain, aksara: o.aksara, latin: latinOrang(o.nama, o.nama_lain) }), lahir: o.lahir_tahun, wafat: o.wafat_tahun });
async function kumpulkan(k: Klien, p: Pelaku) {
  const saya = await aku(k, p), slug = slugMarga(saya.marga), semua = (await k.query(`select ${KOLOM}, m.orang in (select jangkauan($1, 60)) sini from ${DARI} and m.slug = any($2) and not terblokir(m.orang, $1) and not tersembunyi(m.orang, $1) order by sini desc, m.dibuat desc limit 400`, [p.orang, ejaan(slug)])).rows as (Baris & { sini: boolean })[];
  const cocok = semua.filter((x) => bandingMarga(x.marga, saya.marga) !== 'beda'), kita = cocok.filter((x) => x.sini), lain = cocok.filter((x) => !x.sini); return { saya, slug, kita, lain };
}
/** G17: keluarga lain hanya terbuka untuk keluarga yang juga ikut. Sebelum itu yang tampil hanya jumlahnya. */
export async function titikTemu(k: Klien, p: Pelaku) {
  const { saya, kita, lain } = await kumpulkan(k, p), milik = kita.find((x) => x.orang === p.orang) ?? kita[0], [A] = await lengkapi(k, [milik ?? saya]), huruf = !!(hurufMarga(saya.marga).length || calonHuruf(saya.marga).length);
  const dasar = { marga: saya.marga, huruf, kota: saya.kota, ikut: milik && { id: milik.id, kampung: milik.kampung, kota: milik.kota, generasi: milik.generasi, milikku: milik.orang === p.orang }, aku: A && { puncak: tampil(A.puncak), tinggi: A.tinggi, garis: A.garis.map(tampil) } };
  if (!milik || !A) return { ...dasar, jumlah: lain.length, sambung: [], lain: [] };
  const kenal = new Map((await k.query("select case when n.dari=$1 then n.ke else n.dari end orang, case when n.status='ya' then 'ya' when n.dari=$1 then 'terkirim' else 'untukku' end s from kenalan n where $1 in (n.dari, n.ke) and (n.status<>'tidak' or n.dari=$1)", [p.orang])).rows.map((x) => [x.orang, x.s as string]));
  const B = await lengkapi(k, lain.slice(0, MAKS)), tunggu = new Set((await k.query("select g.utama, g.salinan from gabungan g where g.jadi is null and g.batal is null")).rows.flatMap((x) => [x.utama, x.salinan]));
  const isi = B.map((b) => { const t = petunjuk(A, b); return { id: b.id, puncak: tampil(b.puncak), tinggi: b.tinggi, marga: b.marga, kampung: b.kampung, kota: b.kota, generasi: b.generasi, pasti: bandingMarga(b.marga, saya.marga) === 'sama', garis: b.garis.map(tampil), petunjuk: t.isi, kuat: t.kuat, sah: b.sah, kenal: kenal.get(b.orang) ?? null, diusulkan: b.wafat.some((x) => tunggu.has(x.id)) && A.wafat.some((x) => tunggu.has(x.id)) }; }).sort((a, b) => Number(b.kuat) - Number(a.kuat) || b.petunjuk.length - a.petunjuk.length || b.tinggi - a.tinggi);
  return { ...dasar, jumlah: lain.length, sambung: (await lengkapi(k, kita.filter((x) => x.id !== milik.id))).map((b) => ({ id: b.id, puncak: tampil(b.garis.at(-1)!), tinggi: b.tinggi, kota: b.kota })), lain: isi };
}
export async function ikutTitik(p: Pelaku, d: { kampung?: string | null; kota?: string | null; generasi?: string | null; versiTeks: string }) {
  const r = await transaksi(async (k) => {
    const { saya, slug, kita } = await kumpulkan(k, p); if (kita.some((x) => x.orang !== p.orang)) throw new Galat(409, 'SUDAH_IKUT', 'Keluargamu sudah ikut. Yang mengaturnya kerabat yang mendaftarkannya.');
    const [A] = await lengkapi(k, [saya]); if (!A) throw new Galat(422, 'ISI_LELUHUR_MARGA', 'Catat dulu satu leluhur yang sudah wafat dari garis margamu di pohon.');
    const r = (await k.query('insert into keluarga_marga (orang, slug, kampung, kota, generasi) values ($1,$2,$3,$4,$5) on conflict (orang) do update set slug=excluded.slug, kampung=excluded.kampung, kota=excluded.kota, generasi=excluded.generasi returning id, (xmax = 0) baru', [p.orang, slug, d.kampung || null, d.kota || null, d.generasi || null])).rows[0];
    if (r.baru) await k.query("insert into persetujuan (akun_id, tujuan, versi_teks) values ($1,'semarga',$2)", [p.akun, d.versiTeks]); return r.id as string;
  });
  // Di luar transaksi: keluarga lain hanya dikabari kalau ada petunjuk kuat
  const k = kolamApp(), { kita, lain } = await kumpulkan(k, p), [A, ...B] = await lengkapi(k, [...kita.filter((x) => x.orang === p.orang), ...lain.slice(0, MAKS)]);
  if (A?.orang === p.orang) for (const b of B) if (petunjuk(A, b).kuat) await beri(k, (await k.query('select akun_id from orang where id=$1', [b.orang])).rows[0]?.akun_id, 'Ada keluarga semarga yang mungkin satu leluhur denganmu.', 'marga', `semarga:${r}:${b.id}`);
  return { id: r };
}
/** Siapa pun di keluarga itu boleh menghentikannya, karena yang tampil leluhur bersama. */
export async function berhentiTitik(p: Pelaku) { return transaksi(async (k) => { const r = (await k.query('delete from keluarga_marga where orang in (select jangkauan($1, 60)) returning orang', [p.orang])).rows; for (const x of r) await k.query("update persetujuan set ditarik=now() where tujuan='semarga' and ditarik is null and akun_id=(select akun_id from orang where id=$1)", [x.orang]); return { selesai: true }; }); }
const cariLain = async (k: Klien, p: Pelaku, id: string) => { const { kita, lain } = await kumpulkan(k, p), b = lain.find((x) => x.id === id); if (!kita.length || !b) throw tidakAda(); return { kita: kita.find((x) => x.orang === p.orang) ?? kita[0], b }; };
export async function bicara(p: Pelaku, id: string) { const { b } = await cariLain(kolamApp(), p, id); if (!b.sah) throw new Galat(409, 'PENGHUBUNG', 'Penghubung keluarga ini belum terverifikasi, jadi belum bisa diajak bicara.'); return ajakKenal(p, b.orang, true); }
/** G19: menunjuk satu leluhur yang sama. Selanjutnya memakai penggabungan B10: disetujui kedua keluarga, dan bisa dipisahkan lagi. */
export async function samakan(p: Pelaku, id: string, d: { kita: string; mereka: string }) {
  await jaga(kolamApp(), 'semarga:' + p.akun, 10, 1440, 'Kamu sudah mengirim 10 permintaan hari ini. Coba lagi besok.');
  return transaksi(async (k) => { const { kita, b } = await cariLain(k, p, id), [A, B] = await lengkapi(k, [kita, b]); if (!A || !B || !A.wafat.some((x) => x.id === d.kita) || !B.wafat.some((x) => x.id === d.mereka)) throw tidakAda();
    if ((await k.query("select 1 from gabungan where least(utama, salinan)=least($1::uuid,$2::uuid) and greatest(utama, salinan)=greatest($1::uuid,$2::uuid) and batal > now() - interval '90 days'", [d.kita, d.mereka])).rowCount) throw new Galat(409, 'PERNAH_DITOLAK', 'Usulan ini pernah dijawab bukan. Tunggu 90 hari sebelum mengusulkannya lagi.');
    return usulkanGabung(k, p, d.kita, d.mereka); });
}
