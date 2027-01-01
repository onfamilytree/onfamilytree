'use client';
import type { ReactNode } from 'react';
import { PilihBahasa, useT } from './bahasa';
import type { Bahasa } from '../src/bahasa';
const MENU = [['/marga', 'Marga'], ['/tulisan', 'Budaya'], ['/panduan', 'Panduan'], ['/faq', 'FAQ'], ['/jodoh', 'Jodoh'], ['/saudara-jauh', 'Saudara jauh'], ['/developer', 'Ikut bantu']] as const;
/** Bagian atas semua halaman, dari desain. `isi` mengganti menu dan tombol Masuk saat orangnya sudah masuk. */
export default function Kepala({ kini, situs = '', alamat = 'onfamilytree.com', masuk, isi, tombol, bahasa }: { kini?: string; situs?: string; alamat?: string; masuk?: () => void; isi?: ReactNode; tombol?: ReactNode; bahasa?: (b: Bahasa) => void }) {
  const t = useT();
  return <div className="oft isikepala"><header className="top"><div><a className="logo" href={situs + '/?depan=1'}><span>OnFamilyTree</span><span className="addr">{alamat}</span></a></div>
    {isi ?? <nav className="nav" aria-label={t('Menu utama')}>{MENU.map(([j, l]) => <a key={j} href={situs + j} aria-current={kini === j ? 'page' : undefined}>{t(l)}</a>)}</nav>}
    <div className="acts"><PilihBahasa sesudah={bahasa} />{tombol ?? (masuk ? <button type="button" className="btn" onClick={masuk}>{t('Masuk')}</button> : <a className="btn" href={situs + '/?masuk=1'}>{t('Masuk')}</a>)}</div></header></div>;
}
