import type { ReactNode } from 'react';
import '@fontsource-variable/familjen-grotesk';
import './gaya.css';
const isi = { title: 'OnFamilyTree', description: 'Pohon keluarga yang diakui keluarganya sendiri' };
export const metadata = { ...isi, metadataBase: new URL('https://onfamilytree.com'), openGraph: { ...isi, type: 'website', locale: 'id_ID', url: '/', images: [{ url: '/sampul.jpg', width: 1200, height: 630 }] }, twitter: { card: 'summary_large_image' } };
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#0D0F16' };
export default function Tata({ children }: { children: ReactNode }) { return <html lang="id"><body>{children}</body></html>; }
