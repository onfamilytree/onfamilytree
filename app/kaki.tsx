'use client';
import { useT } from './bahasa';
/** Bagian bawah setiap halaman publik (M21). */
export default function Kaki({ situs = '' }: { situs?: string }) {
  const t = useT();
  return <div className="oft"><footer className="foot"><div><span className="mut sm" style={{ marginInlineEnd: 'auto' }}>{t('Untuk semua marga dan suku, dari mana pun kamu berasal.')}</span>{[['/tentang', 'Tentang proyek ini'], ['/developer', 'Ikut bantu'], ['/faq', 'Pertanyaan umum'], ['/bantuan', 'Bantuan'], ['/hapus-data', 'Hapus dataku'], ['/dukung', 'Dukung kami'], ['/privasi', 'Privasi dan syarat']].map(([j, l]) => <a key={j} href={situs + j}>{t(l)}</a>)}</div></footer></div>;
}
