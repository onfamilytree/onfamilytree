'use client';
import { useT } from '../../bahasa';
import { useState } from 'react';
/** Teks ajakan siap kirim (G15). */
export default function Bagikan({ teks: asli, label }: { teks: string; label?: string }) { const tr = useT(), teks = tr.s(asli);
  const [salin, setSalin] = useState('');
  return <div className="ajak"><p className="ujar">{teks}</p><div className="row"><button className="btn" onClick={async () => { try { await navigator.clipboard.writeText(teks); setSalin(tr('Tersalin')); } catch { setSalin(tr('Tekan lama teksnya untuk menyalin')); } }}>{label ?? tr('Salin ajakan')}</button><a className="btn" href={'https://wa.me/?text=' + encodeURIComponent(teks)} rel="noreferrer" target="_blank">{tr('Kirim lewat WhatsApp')}</a><span role="status">{salin}</span></div></div>;
}
