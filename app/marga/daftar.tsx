'use client';
import { useState } from 'react';
import { alamatSah, slugMarga } from '../../src/aturan/marga';
import { susunBintang, type MargaTampil, type Ubahan } from '../galaksi';
import { useT } from '../bahasa';
import { Bingkai } from '../umum';
/** Semua marga: yang sudah terbuka, lalu contoh yang belum dimulai. */
export default function DaftarMarga({ buka, ubahan }: { buka: MargaTampil[]; ubahan: Ubahan[] }) {
  const t = useT(), [q, setQ] = useState(''), [suku, setSuku] = useState(''), isi = susunBintang(buka, ubahan).sort((a, b) => a.nama.localeCompare(b.nama)), s = slugMarga(q), asal = [...new Set(isi.map((x) => x.asal).filter(Boolean))].sort((a, b) => a.localeCompare(b)), kena = isi.filter((x) => (!s || x.slug.includes(s)) && (!suku || x.asal === suku));
  const daftar = (L: typeof isi, terbuka: boolean) => <ul className="stars">{L.map((x) => <li key={x.slug}><a className="star" style={{ textDecoration: 'none', color: 'inherit' }} href={'/marga/' + x.slug}><span className={terbuka ? 'dot on' : 'dot'} /><span>{x.nama}</span></a></li>)}</ul>, on = kena.filter((x) => x.buka), belum = kena.filter((x) => !x.buka);
  return <Bingkai kini="/marga"><div className="page"><h1>{t('Semua marga')}</h1><input type="search" className="field find" style={{ maxWidth: 420, marginTop: 22, border: '1px solid #6B7494', flex: 'none' }} value={q} onChange={(e) => setQ(e.target.value)} aria-label={t('Cari marga')} placeholder={t('Cari marga')} autoComplete="off" />
    <label style={{ display: 'block', maxWidth: 420, marginTop: 14 }}><span className="mut sm">{t('Suku atau negara')}</span><select className="field" value={suku} onChange={(e) => setSuku(e.target.value)}><option value="">{t('Semua')}</option>{asal.map((x) => <option key={x} value={x}>{t(x)}</option>)}</select></label>
    {!!on.length && <section className="sec"><h2>{t('Sudah terbuka')}</h2>{daftar(on, true)}</section>}
    {!!belum.length && <section className="sec"><h2>{t('Belum dimulai')}</h2><p className="mut">{t('Nama contoh. Halamannya terbuka setelah 5 orang dari satu keluarga ikut.')}</p>{daftar(belum, false)}</section>}
    <section className="sec read"><h2>{t('Margamu belum ada?')}</h2><p style={{ marginTop: 12 }}><a className="btn gold" href={'/?marga=' + (alamatSah(s) && !kena.length ? s : '')}>{t('Ajukan marga baru')}</a></p></section></div></Bingkai>;
}
