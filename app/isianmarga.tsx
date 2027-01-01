'use client';
import { useState, type InputHTMLAttributes } from 'react';
import { calonHuruf, hurufMarga, tanpaHan } from '../src/aturan/marga';
import { useT } from './bahasa';
/** Marga dengan pilihan hurufnya. Yang tidak bisa membaca Mandarin boleh membiarkannya di "Belum tahu". */
export default function IsianMarga({ label, nilai, ubah, ...lain }: { label: string; nilai?: string | null; ubah?: (x: string) => void } & Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'>) {
  const t = useT(), [v, setV] = useState(nilai ?? ''), pasang = (x: string) => { setV(x); ubah?.(x); }, C = calonHuruf(v), H = hurufMarga(v), dua = H.length > 1;
  return <div className="isianmarga"><label><span>{label}</span><input className="field" name="marga" maxLength={60} autoComplete="off" {...lain} value={v} onChange={(e) => pasang(e.target.value)} /></label>
    {C.length > 0 && <div role="group" aria-label={t('Huruf marga')}><p className="mut sm">{dua ? t('Huruf ini bisa berasal dari dua huruf lama. Pilih yang benar.') : t('Kalau margamu Tionghoa, pilih hurufnya. Bunyinya bisa sama, tetapi marganya berbeda.')}</p><div className="tabs huruf">{C.map((c) => <button type="button" className="tab" key={c.huruf} aria-pressed={!dua && H[0] === c.huruf} onClick={() => pasang((tanpaHan(v) + ' ' + c.huruf).trim())}><b lang="zh-Hant">{c.huruf}</b>{c.lain.length > 0 && <span className="sm">{c.lain.slice(0, 3).join(', ')}</span>}</button>)}{tanpaHan(v) && <button type="button" className="tab" aria-pressed={!H.length} onClick={() => pasang(tanpaHan(v))}>{t('Belum tahu')}</button>}</div></div>}</div>;
}
