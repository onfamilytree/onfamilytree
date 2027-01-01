'use client';
import { useState } from 'react';
import { api } from './alat';
import { useT } from './bahasa';
/** A1: masuk lewat Google. Tautan undangan dan ajakan ikut dibawa pulang-pergi. */
export default function Google({ sebelum }: { sebelum?: () => void }) { const t = useT(), [galat, setGalat] = useState(''), [sibuk, setSibuk] = useState(false);
  const buka = async () => { setSibuk(true); setGalat(''); const c = new URLSearchParams(location.search), p = new URLSearchParams(['undangan', 'ajak', 'sebagai', 'garis', 'jarak', 'marga', 'hal'].flatMap((k) => (c.get(k) ? [[k, c.get(k)!]] : []))), ke = (k: string, v: string) => { const q = new URLSearchParams(p); q.set(k, v); return '/?' + q; };
    try { const r = await api<{ url: string }>('POST', 'auth/sign-in/social', { provider: 'google', callbackURL: ke('google', 'ya'), errorCallbackURL: ke('google', 'gagal') }); sebelum?.(); location.href = r.url; } catch (e) { setGalat((e as Error).message); setSibuk(false); } };
  return <div className="lewatgoogle"><p className="mut sm"><span>{t('atau')}</span></p><button type="button" className="btn" disabled={sibuk} onClick={() => void buka()}>{t('Lanjut dengan Google')}</button>{galat && <p role="alert" className="note">{t.s(galat)}</p>}</div>;
}
