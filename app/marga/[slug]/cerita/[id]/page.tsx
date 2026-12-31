import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { daftarFotoTayang } from '../../../../../src/layanan/foto.ts';
import Kembali from '../../../../kembali';
import Kaki from '../../../../kaki';
import { kolamPublik } from '../../../../../src/db.ts';
import { alamatMarga, halamanMarga } from '../../../../../src/layanan/marga.ts';
import { satuCerita } from '../../../../../src/layanan/cerita.ts';
import { alamatSah } from '../../../../../src/aturan/marga.ts';
export const dynamic = 'force-dynamic';
type P = { params: Promise<{ slug: string; id: string }> };
const ambil = async (p: P) => { const { slug, id } = await p.params; if (!alamatSah(slug) || !/^[0-9a-f-]{36}$/.test(id)) notFound(); const c = await satuCerita(kolamPublik(), slug, id); if (!c) notFound(); return { slug, c, m: await halamanMarga(kolamPublik(), slug) }; };
export async function generateMetadata(p: P): Promise<Metadata> { const { slug, c, m } = await ambil(p), title = `${c.judul}, cerita marga ${m.nama}`, description = c.isi.slice(0, 150); return { title, description, openGraph: { title, description, url: `${alamatMarga(slug)}/cerita/${c.id}`, images: ['/sampul.jpg'] } }; }
export default async function HalamanCerita(p: P) {
  const { slug, c, m } = await ambil(p), foto = await daftarFotoTayang(kolamPublik(), c.id);
  return <><header><Kembali depan={process.env.SITUS_URL || '/'} /><a className="merek" href={process.env.SITUS_URL || '/'}>OnFamilyTree</a></header><main className="marga cerita"><p className="alamat"><a href={alamatMarga(slug)}>Marga {m.nama}</a></p><h1>{c.judul}</h1>{c.isi.split(/\n\s*\n|\r\n\r\n/).map((x, i) => <p key={i}>{x}</p>)}{foto.map((f) => <figure key={f.id}><img src={'/foto/' + f.id} width={f.lebar} height={f.tinggi} alt={f.keterangan} loading="lazy" /><figcaption className="redup kecil">{f.keterangan}. {f.sumber}</figcaption></figure>)}<p className="redup">Sumber: {c.sumber}</p><Kaki situs={process.env.SITUS_URL ?? ''} /></main></>;
}
