import type { ReactNode } from 'react';
import '@fontsource-variable/familjen-grotesk';
import './gaya.css';
export const metadata = { title: 'OnFamilyTree', description: 'Pohon keluarga yang diakui keluarganya sendiri' };
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#0D0F16' };
export default function Tata({ children }: { children: ReactNode }) { return <html lang="id"><body>{children}</body></html>; }
