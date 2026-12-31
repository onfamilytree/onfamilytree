'use client';
import { useState } from 'react';
import { bacaNamaLain, JENIS_NAMA, MAKS_NAMA_LAIN, tulisNamaLain, type NamaLain } from '../src/aturan/nama';
import { useT } from './bahasa';
/** Nama kedua dan seterusnya. Baris baru muncul saat tombolnya ditekan. */
export default function IsianNamaLain({ nilai, ubah }: { nilai?: string | null; ubah?: (x: string) => void }) {
  const t = useT(), [L, setL] = useState<NamaLain[]>(bacaNamaLain(nilai)), pasang = (x: NamaLain[]) => { setL(x); ubah?.(tulisNamaLain(x) ?? ''); };
  return <div className="namalain">{L.map((n, i) => <div key={i}><label><span className="mut sm">{t('Jenis nama')}</span><select className="field" value={n.jenis} onChange={(e) => pasang(L.map((x, j) => (j === i ? { ...x, jenis: e.target.value as NamaLain['jenis'] } : x)))}>{Object.entries(JENIS_NAMA).map(([k, l]) => <option key={k} value={k}>{t(l)}</option>)}</select></label><label><span className="mut sm">{t('Namanya')}</span><input className="field" value={n.nama} maxLength={80} autoFocus={!n.nama} autoComplete="off" onChange={(e) => pasang(L.map((x, j) => (j === i ? { ...x, nama: e.target.value } : x)))} /></label><button type="button" className="round" aria-label={t('Hapus nama ini')} onClick={() => pasang(L.filter((_, j) => j !== i))}><svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 3l10 10M13 3L3 13" /></svg></button></div>)}
    <input type="hidden" name="namaLain" value={tulisNamaLain(L) ?? ''} />{L.length < MAKS_NAMA_LAIN && <button type="button" className="tambahnama" onClick={() => pasang([...L, { jenis: 'panggilan', nama: '' }])}>+ {t('Tambah nama lain')}</button>}</div>;
}
