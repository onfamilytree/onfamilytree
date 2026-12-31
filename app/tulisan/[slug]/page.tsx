import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { kolamPublik } from '../../../src/db.ts';
import { bahasaPengunjung } from '../../../src/kamus/permintaan.ts';
import { BacaTulisan } from '../isi';
import { satuTulisan, tulisanTayang } from '../../../src/layanan/isi.ts';
export const dynamic = 'force-dynamic';
type P = { params: Promise<{ slug: string }> };
const ambil = async (p: P) => { const t = await satuTulisan(kolamPublik(), (await p.params).slug); if (!t) notFound(); return t; };
export async function generateMetadata(p: P): Promise<Metadata> { const a = await ambil(p), { t } = await bahasaPengunjung(), title = t(a.judul), description = t(a.ringkas || a.isi.slice(0, 150)); return { title, description, openGraph: { title, description, images: ['/sampul.jpg'] } }; }
/** Baris yang diawali "## " menjadi judul bagian. Selain itu teks biasa, jadi tidak ada HTML yang bisa disisipkan. */
export default async function Halaman(p: P) {
  const { slug, judul, kategori, ringkas, isi, sumber, pemeriksa, diubah } = await ambil(p), L = await tulisanTayang(kolamPublik()), i = L.findIndex((x) => x.slug === slug);
  return <BacaTulisan a={{ slug, judul, kategori, ringkas, isi, sumber, pemeriksa, diubah: diubah.toISOString() }} lanjut={L.length > 1 ? L[(i + 1) % L.length] : null} />;
}
