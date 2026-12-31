'use client';
import { useState } from 'react';
import { useT } from '../bahasa';
import { Bingkai } from '../umum';
type T = { slug: string; judul: string; kategori: string; ringkas: string };
export function DaftarTulisan({ isi }: { isi: T[] }) {
  const t = useT(), [suku, setSuku] = useState(''), K = [...new Set(isi.map((x) => x.kategori))].filter((x) => x !== 'Semua suku'), L = isi.filter((x) => !suku || x.kategori === suku || x.kategori === 'Semua suku');
  return <Bingkai kini="/tulisan"><div className="page"><h1>{t('Tulisan budaya')}</h1><div className="tabs" role="group" style={{ marginTop: 18 }}>{['', ...K].map((x) => <button type="button" className="tab" key={x} aria-pressed={suku === x} onClick={() => setSuku(x)}>{t(x || 'Semua')}</button>)}</div>
    {!L.length && <p style={{ marginTop: 28 }}>{t('Belum ada tulisan untuk pilihan ini.')}</p>}<ul className="track sec" style={{ maxWidth: 700 }}>{L.map((a) => <li key={a.slug}><span className="dot on" /><a className="art" href={'/tulisan/' + a.slug}><h2>{t(a.judul)}</h2><p className="mut sm">{t(a.kategori)}</p></a></li>)}</ul><p style={{ marginTop: 36 }}><a className="btn" href="/bantuan#tulis">{t('Usulkan tulisan')}</a></p></div></Bingkai>;
}
export function BacaTulisan({ a, lanjut }: { a: T & { isi: string; sumber: string; pemeriksa: string; diubah: string }; lanjut: T | null }) {
  const t = useT(), [besar, setBesar] = useState(false), [kertas, setKertas] = useState(false), S = a.sumber.split(/\r?\n/).map((x) => x.trim()).filter(Boolean), sumber: { nama: string; url?: string }[] = [];
  S.forEach((x) => { if (/^https:\/\/\S+$/.test(x)) { const l = sumber.at(-1); if (l && !l.url) l.url = x; else sumber.push({ nama: x, url: x }); } else sumber.push({ nama: x }); });
  return <Bingkai kini="/tulisan"><article className={(kertas ? 'paper ' : '') + (besar ? 'bigt' : '')}><div className="page"><div className="read"><div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}><a href="/tulisan">{t('Semua tulisan')}</a><span className="row"><button type="button" className="btn" onClick={() => setKertas(!kertas)}>{kertas ? t('Latar gelap') : t('Latar terang')}</button><button type="button" className="btn" onClick={() => setBesar(!besar)}>{besar ? t('Huruf biasa') : t('Huruf besar')}</button></span></div><h1>{t(a.judul)}</h1><p className="mut sm" style={{ margin: '6px 0 22px' }}>{t(a.kategori)}</p>
    {a.isi.split(/\r?\n\s*\r?\n/).map((x, i) => (x.startsWith('## ') ? <h2 key={i} style={{ marginTop: 32 }}>{t(x.slice(3))}</h2> : <p key={i} style={{ whiteSpace: 'pre-line' }}>{t(x)}</p>))}
    <section style={{ marginTop: 32 }}><h2>{t('Sumber')}</h2><ul style={{ marginTop: 8 }}>{sumber.map((u, i) => <li key={i} style={{ padding: '4px 0', overflowWrap: 'anywhere' }}>{u.url ? <a href={u.url} target="_blank" rel="noopener noreferrer nofollow">{u.nama}</a> : u.nama}</li>)}</ul><p className="mut sm" style={{ marginTop: 10 }}>{a.pemeriksa ? t('Diperiksa oleh {0}.', a.pemeriksa) : t('Belum diperiksa oleh pemeriksa dari budaya ini.')} {t('Terakhir diubah {0}.', t.tgl(a.diubah, { dateStyle: 'long' }))}</p></section>
    {lanjut && <section className="sec" style={{ paddingTop: 20, borderTop: '1px solid #232838' }}><p className="mut sm">{t('Tulisan berikutnya')}</p><p style={{ marginTop: 2 }}><a href={'/tulisan/' + lanjut.slug}>{t(lanjut.judul)}</a></p></section>}</div></div></article></Bingkai>;
}
