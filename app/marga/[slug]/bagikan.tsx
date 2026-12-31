'use client';
import { useState } from 'react';
/** Teks ajakan siap kirim (M12). */
export default function Bagikan({ teks, label = 'Salin ajakan' }: { teks: string; label?: string }) {
  const [salin, setSalin] = useState('');
  return <div className="ajak"><p className="kutip">{teks}</p><div className="baris"><button onClick={async () => { try { await navigator.clipboard.writeText(teks); setSalin('Tersalin'); } catch { setSalin('Tekan lama teksnya untuk menyalin'); } }}>{label}</button><a className="tombol" href={'https://wa.me/?text=' + encodeURIComponent(teks)} rel="noreferrer" target="_blank">Kirim lewat WhatsApp</a><span role="status">{salin}</span></div></div>;
}
