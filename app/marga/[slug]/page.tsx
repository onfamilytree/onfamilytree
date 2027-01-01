import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { kolamApp, kolamPublik } from '../../../src/db.ts';
import { alamatMarga, halamanMarga, tautanMarga } from '../../../src/layanan/marga.ts';
import { alamatSah, PEMBUKA_MARGA } from '../../../src/aturan/marga.ts';
import { ceritaTayang } from '../../../src/layanan/cerita.ts';
import { IsiMarga } from './isi';
import { bahasaPengunjung } from '../../../src/kamus/permintaan.ts';
export const dynamic = 'force-dynamic';
type P = { params: Promise<{ slug: string }> };
const ambil = async (p: P) => { const { slug } = await p.params; if (!alamatSah(slug)) notFound(); return { slug, m: await halamanMarga(kolamPublik(), slug) }; };
export async function generateMetadata(p: P): Promise<Metadata> {
  const { slug, m } = await ambil(p), { t } = await bahasaPengunjung(), title = t('Marga {0} di OnFamilyTree', m.nama), description = m.tahap === 'terbuka' ? t('Silsilah keluarga {0}, dicatat dan diakui keluarganya sendiri.', m.nama) : t('Halaman marga {0} terbuka setelah {1} orang dari satu keluarga dekat ikut. Sekarang {2} dari {1}.', m.nama, PEMBUKA_MARGA, m.terkumpul);
  return { title, description, robots: m.tahap === 'terbuka' ? undefined : { index: false }, openGraph: { title, description, url: alamatMarga(slug), images: ['/sampul.jpg'] } };
}
export default async function HalamanMarga(p: P) {
  const { slug } = await p.params; if (!alamatSah(slug)) notFound();
  const { tautan, aktif } = await tautanMarga(kolamApp(), slug), situs = process.env.SITUS_URL ?? '';
  // Yang membuka lewat situs utama dipindahkan ke alamat marganya, kalau alamat itu sudah pernah dibuka
  if (aktif && situs.startsWith('https:') && (await headers()).get('host') === new URL(situs).host) redirect(tautan);
  const { m } = await ambil(p), cerita = m.tahap === 'terbuka' ? await ceritaTayang(kolamPublik(), slug) : [];
  return <IsiMarga slug={slug} m={{ ...m, sambung: m.sambung.map((x) => ({ ...x, alamat: alamatMarga(x.slug) })) } as never} cerita={cerita.map(({ id, judul, isi, sumber, huruf }) => ({ id, judul, isi, sumber, huruf }))} situs={situs} tautan={tautan} dasar={alamatMarga(slug)} uji={!!process.env.EMAIL_UJI?.trim()} />;
}
