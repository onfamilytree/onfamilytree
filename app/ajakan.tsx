'use client';
import { useEffect, useState } from 'react';
import { api, type Jalan } from './alat';
import { useT } from './bahasa';
export const HUB = { ayah: 'Ayahku', ibu: 'Ibuku', anak: 'Anakku', saudara: 'Saudara kandungku' } as const, BALIK = { ayah: 'ayahnya', ibu: 'ibunya', anak: 'anaknya', saudara: 'saudara kandungnya' } as const;
export type Peran = keyof typeof HUB;
export type Ajakan = { kode: string; sebagai: Peran };
const PESAN = { ayah: 'Ayo ikut di pohon keluarga kita sebagai ayahku. Kalau sudah punya akun, tinggal tekan Terima: {0}', ibu: 'Ayo ikut di pohon keluarga kita sebagai ibuku. Kalau sudah punya akun, tinggal tekan Terima: {0}', anak: 'Ayo ikut di pohon keluarga kita sebagai anakku. Kalau sudah punya akun, tinggal tekan Terima: {0}', saudara: 'Ayo ikut di pohon keluarga kita sebagai saudaraku. Kalau sudah punya akun, tinggal tekan Terima: {0}' } as const;
export const bacaAjakan = (c: URLSearchParams): Ajakan | undefined => { const kode = c.get('ajak') ?? '', s = c.get('sebagai') ?? ''; return /^[A-Z0-9-]{6,12}$/i.test(kode) && s in HUB ? { kode, sebagai: s as Peran } : undefined; };
/** C17: tautan ajakan. Isinya hanya kode keluarga dan hubungannya, jadi pengajak tetap mengonfirmasi siapa yang datang. */
export function Ajak({ kode, adaOrtu, masaUji, jalan }: { kode: string; adaOrtu: boolean; masaUji: boolean; jalan: Jalan }) {
  const t = useT(), [s, setS] = useState<Peran>('saudara'), pesan = (dari = '') => t(PESAN[s], `${location.origin}/?ajak=${kode}&sebagai=${s}${dari}`), siap = s !== 'saudara' || adaOrtu;
  return <div className="ajakan"><h3>{t('Ajak kerabatmu')}</h3><p className="mut">{t('Ia mendaftar lewat tautanmu. Kalau sudah punya akun, ia tinggal menekan Terima. Setelah itu kamu memastikan orangnya di Beranda.')}</p>
    <div role="group" aria-label={t('Dia siapamu?')}><span>{t('Dia siapamu?')}</span><div className="tabs" style={{ marginTop: 8 }}>{(Object.keys(HUB) as Peran[]).map((k) => <button type="button" className="tab" key={k} aria-pressed={s === k} style={s === k ? { color: '#FFD23F', borderColor: '#FFD23F' } : { color: '#C9D2F2', borderColor: '#4A5270' }} onClick={() => setS(k)}>{t(HUB[k])}</button>)}</div></div>
    {siap ? <><p className="ujar">{pesan()}</p><div className="row"><button type="button" className="btn gold" onClick={jalan(() => navigator.clipboard.writeText(pesan()), t('Ajakan tersalin. Tempel di chat kerabatmu.'))}>{t('Salin ajakan')}</button><a className="btn" target="_blank" rel="noreferrer" href={'https://wa.me/?text=' + encodeURIComponent(pesan('&dari=whatsapp'))}>{t('Kirim lewat WhatsApp')}</a></div></> : <p>{t('Catat dulu ayah atau ibumu di pohon, supaya saudaramu bisa disambungkan.')}</p>}
    <p className="mut sm">{t('Kalau namanya sudah ada di pohon, tekan namanya lalu Undang, supaya tidak tercatat dua kali.')}{masaUji && ' ' + t('Masih masa uji. Baru email yang sudah didaftarkan yang bisa masuk.')}</p></div>;
}
/** Kartu untuk orang yang membuka tautan ajakan setelah masuk. */
export function TerimaAjakan({ a, kodeku, jalan, sibuk, selesai }: { a: Ajakan; kodeku: string; jalan: Jalan; sibuk: boolean; selesai: () => void }) {
  const t = useT(), rapi = (x: string) => x.toUpperCase().replace(/[^A-Z0-9]/g, ''), sendiri = rapi(a.kode) === rapi(kodeku), [d, setD] = useState<{ nama: string; jk: 'L' | 'P' | null; lahirTahun: number | null; kota: string | null }>(), [galat, setGalat] = useState('');
  useEffect(() => { if (!sendiri) void api('POST', 'kode', { kode: a.kode }).then(setD, (e: Error) => setGalat(e.message)); }, [a.kode, sendiri]);
  useEffect(() => { if (d) scrollTo(0, 0); }, [d]); // sesudah mendaftar, layar masih di bawah
  const isi = (judul: string, badan: React.ReactNode) => <section className="kartu penting" style={{ margin: '0 0 32px' }}><h2>{judul}</h2>{badan}</section>, tutup = <div><button type="button" className="btn" onClick={selesai}>{t('Tutup')}</button></div>;
  if (sendiri) return isi(t('Ini tautan ajakanmu sendiri'), <><p>{t('Kirim ke kerabatmu, lalu tunggu jawabannya di Beranda.')}</p>{tutup}</>);
  if (galat) return isi(t('Ajakan ini tidak bisa dibuka'), <><p>{t.s(galat)}</p>{tutup}</>);
  if (!d) return null;
  const hubungan = a.sebagai === 'saudara' ? 'saudara' : a.sebagai === 'anak' ? (d.jk === 'P' ? 'ibu' : 'ayah') : 'anak';
  return isi(t('{0} mengajakmu ke pohon keluarganya', d.nama), <><p>{t('Menurutnya, kamu {0}.', t(BALIK[a.sebagai]))} {[d.lahirTahun && t('Lahir {0}', d.lahirTahun), d.kota].filter(Boolean).join(', ')}</p><p className="mut">{t('Kalau benar, dua pohon kalian menjadi satu dan kalian bisa saling melihat kerabat yang sudah setuju.')}</p>
    <div className="row"><button type="button" className="btn gold" disabled={sibuk} onClick={jalan(async () => { await api('POST', 'hubung', { kode: a.kode, hubungan }); selesai(); }, t('Ajakan diterima. {0} tinggal memastikannya.', d.nama))}>{t('Terima')}</button><button type="button" className="btn" disabled={sibuk} onClick={selesai}>{t('Bukan')}</button></div></>);
}
