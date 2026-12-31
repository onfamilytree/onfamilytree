import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { daftarFotoTayang } from '../../../../../src/layanan/foto.ts';
import { kolamPublik } from '../../../../../src/db.ts';
import { alamatMarga, halamanMarga } from '../../../../../src/layanan/marga.ts';
import { satuCerita } from '../../../../../src/layanan/cerita.ts';
import { alamatSah } from '../../../../../src/aturan/marga.ts';
import { IsiCerita } from '../../isi';
export const dynamic = 'force-dynamic';
type P = { params: Promise<{ slug: string; id: string }> };
const ambil = async (p: P) => { const { slug, id } = await p.params; if (!alamatSah(slug) || !/^[0-9a-f-]{36}$/.test(id)) notFound(); const c = await satuCerita(kolamPublik(), slug, id); if (!c) notFound(); return { slug, c, m: await halamanMarga(kolamPublik(), slug) }; };
export async function generateMetadata(p: P): Promise<Metadata> { const { slug, c, m } = await ambil(p), title = `${c.judul}, cerita marga ${m.nama}`, description = c.isi.slice(0, 150); return { title, description, openGraph: { title, description, url: `${alamatMarga(slug)}/cerita/${c.id}`, images: ['/sampul.jpg'] } }; }
export default async function HalamanCerita(p: P) {
  const { slug, c, m } = await ambil(p), foto = await daftarFotoTayang(kolamPublik(), c.id);
  return <IsiCerita slug={slug} marga={m.nama} c={{ id: c.id, judul: c.judul, isi: c.isi, sumber: c.sumber }} foto={foto as never} situs={process.env.SITUS_URL ?? ''} dasar={alamatMarga(slug)} />;
}
