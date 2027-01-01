import type { ReactNode } from 'react';
import '@fontsource-variable/familjen-grotesk';
import './gaya.css';
import './desain.css';
import { PenyediaBahasa } from './bahasa';
import Hitung from './hitung';
import { arah, LOKAL } from '../src/bahasa.ts';
import { bahasaPengunjung } from '../src/kamus/permintaan.ts';
export async function generateMetadata() {
  const { t, kode } = await bahasaPengunjung(), isi = { title: 'OnFamilyTree', description: t('Pohon keluarga yang diakui keluarganya sendiri') };
  return { ...isi, metadataBase: new URL('https://onfamilytree.com'), manifest: '/manifest.webmanifest', openGraph: { ...isi, type: 'website', locale: LOKAL[kode].replace('-', '_'), url: '/', images: [{ url: '/sampul.jpg', width: 1200, height: 630 }] }, twitter: { card: 'summary_large_image' } };
}
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' as const, themeColor: '#0D0F16' };
export default async function Tata({ children }: { children: ReactNode }) { const { kode, kamus } = await bahasaPengunjung(); return <html lang={kode} dir={arah(kode)}><body><PenyediaBahasa kode={kode} kamus={kamus}>{children}</PenyediaBahasa><Hitung /></body></html>; }
