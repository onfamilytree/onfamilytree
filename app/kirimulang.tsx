'use client';
import { useEffect, useState } from 'react';
import { api } from './alat';
import { useT } from './bahasa';
/** Kode bisa diminta lagi setelah satu menit. */
export function KirimUlang({ email }: { email: string }) { const tr = useT(), [sisa, setSisa] = useState(60), [info, setInfo] = useState(''); useEffect(() => { if (sisa <= 0) return; const s = setTimeout(() => setSisa(sisa - 1), 1000); return () => clearTimeout(s); }, [sisa]);
  return <div style={{ marginTop: 22 }}><p className="mut sm">{tr('Belum masuk? Cek folder Spam. Kalau meminta lagi, pakai kode yang paling baru.')}</p><p style={{ marginTop: 10 }}><button type="button" className="btn" disabled={sisa > 0} onClick={() => { setSisa(60); setInfo(''); void api('POST', 'auth/email-otp/send-verification-otp', { email, type: 'sign-in' }).then(() => setInfo(tr('Kode baru terkirim.')), (e) => setInfo(tr.s(e.message))); }}>{sisa > 0 ? tr('Kirim ulang dalam {0} detik', sisa) : tr('Kirim ulang kode')}</button></p><p role="status" className="mut sm">{info}</p></div>; }
