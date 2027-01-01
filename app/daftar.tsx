'use client';
import IsianMarga from './isianmarga';
import { useEffect, useState, type FormEvent } from 'react';
import { umur } from '../src/aturan/index';
import { IzinRemaja } from './remaja';
import { api } from './alat';
import Google from './google';
import { KirimUlang } from './kirimulang';
import { useT } from './bahasa';
import IsianNamaLain from './namalain';
import Tanggal from './tanggal';
export const DaftarKosong = { nama: '', namaLain: '', lahir: '', jk: '' as '' | 'L' | 'P', marga: '', kota: '', ayah: '', ibu: '', sisi: 'ayah' as 'ayah' | 'ibu', kakek: '', nenek: '', email: '', kode: '', wafat: '' };
export type IsiDaftar = typeof DaftarKosong;
/** Mulai dari nama, lalu orang tua, kakek nenek, dan terakhir email. Tidak ada yang tersimpan sebelum email dikonfirmasi. */
export default function Daftar({ isi, setIsi, undangan, lewatOrtu = !!undangan, ajak, google, sudahMasuk, muat, kirimKe, selesai, masaUji, remajaBuka }: { remajaBuka: boolean; isi: IsiDaftar; setIsi: (f: (x: IsiDaftar) => IsiDaftar) => void; undangan?: string; lewatOrtu?: boolean; ajak?: string; google?: boolean; sudahMasuk: boolean; muat: () => Promise<string>; kirimKe: (e: string) => void; selesai: () => void; masaUji: boolean }) {
  const t = useT(), usia = isi.lahir ? umur(isi.lahir, new Date().toISOString().slice(0, 10)) : 99, remaja = usia >= 13 && usia < 18, LANGKAH = remaja ? ['diri', ...(sudahMasuk ? ['izin'] : ['email', 'kode'])] : ['diri', ...(lewatOrtu ? [] : ['ortu', 'kakek']), ...(sudahMasuk ? ['setuju'] : ['email', 'kode'])], [menunggu, setMenunggu] = useState(false), [n, setN] = useState(0), [galat, setGalat] = useState(''), [sibuk, setSibuk] = useState(false), kini = LANGKAH[Math.min(n, LANGKAH.length - 1)];
  const ubah = (k: keyof IsiDaftar) => (e: { target: { value: string } }) => { const v = e.target.value; setIsi((x) => ({ ...x, [k]: v })); setGalat(''); };
  const kotak = (k: keyof IsiDaftar, label: string, lain: React.InputHTMLAttributes<HTMLInputElement> = {}) => <label key={k}><span>{label}</span><input className="field" name={k} value={isi[k]} onChange={ubah(k)} maxLength={120} autoComplete="off" {...lain} /></label>;
  const W = isi.wafat.split(' '), sudahWafat = (k: string) => isi[k as 'ayah'].trim() ? <label className="centang" key={'w' + k}><input type="checkbox" checked={W.includes(k)} onChange={() => setIsi((x) => { const l = x.wafat.split(' ').filter(Boolean); return { ...x, wafat: (l.includes(k) ? l.filter((y) => y !== k) : [...l, k]).join(' ') }; })} /><span>{t('Sudah wafat')}</span></label> : null;
  const simpan = async () => {
    await api('POST', 'profil', { nama: isi.nama, lahir: isi.lahir, jk: isi.jk, ...(isi.namaLain ? { namaLain: isi.namaLain } : {}), ...(isi.marga ? { marga: isi.marga } : {}), ...(isi.kota ? { kota: isi.kota } : {}), versiTeks: 'draf-1', ...(undangan ? { undangan } : {}) });
    const { orang } = await api('GET', 'aku'), W = isi.wafat.split(' '), tambah = async (relasi: string, terhadap: string, nama: string, kunci: string) => (nama.trim() ? (await api('POST', 'orang', { relasi, terhadap, nama: nama.trim(), wafat: W.includes(kunci) })).id as string : '');
    if (!lewatOrtu) { const A = await tambah('ayah', orang, isi.ayah, 'ayah'), I = await tambah('ibu', orang, isi.ibu, 'ibu'), O = isi.sisi === 'ayah' ? A : I; if (O) { await tambah('ayah', O, isi.kakek, 'kakek'); await tambah('ibu', O, isi.nenek, 'nenek'); } }
    selesai(); await muat();
  };
  const lanjut = async (e: FormEvent) => {
    e.preventDefault(); setGalat(''); setSibuk(true);
    try {
      if (kini === 'diri' && !isi.jk) throw new Error('Pilih laki-laki atau perempuan.');
      if (kini === 'diri' && !isi.lahir) throw new Error('Isi hari, bulan, dan tahun lahirmu.');
      if (kini === 'diri' && isi.lahir > new Date().toISOString().slice(0, 10)) throw new Error('Tanggal ini belum terjadi.');
      if (kini === 'diri' && usia < 13) throw new Error('Aplikasi ini untuk usia 13 tahun ke atas.');
      if (kini === 'diri' && remaja && !remajaBuka) throw new Error('Usia 13 sampai 17 tahun memakai akun remaja, dan itu belum dibuka.');
      if (kini === 'kakek' && (isi.kakek.trim() || isi.nenek.trim()) && !isi[isi.sisi].trim()) throw new Error('Isi dulu nama orang tuamu supaya kakek dan nenekmu bisa disambungkan.');
      if (kini === 'email') { await api('POST', 'auth/email-otp/send-verification-otp', { email: isi.email, type: 'sign-in', ...(undangan ? { undangan } : ajak ? { ajak } : {}) }); kirimKe(isi.email); }
      if (kini === 'kode') { await api('POST', 'auth/sign-in/email-otp', { email: isi.email, otp: isi.kode }); const k = await muat(); if (k === 'BELUM_LENGKAP') { if (remaja) setN(1); else await simpan(); } return; }
      if (kini === 'setuju') { await simpan(); return; }
      setN(n + 1);
    } catch (x: any) { setGalat(t.s(x.message)); } finally { setSibuk(false); }
  };
  useEffect(() => { if (sudahMasuk && remajaBuka) void api('GET', 'remaja').then((x) => setMenunggu(x.menunggu)).catch(() => {}); }, [sudahMasuk, remajaBuka]);
  useEffect(() => { if (sudahMasuk && isi.nama && isi.jk && isi.lahir) setN(LANGKAH.length - 1); }, []); // eslint-disable-line -- kembali dari Google dengan isian lengkap
  if (menunggu || kini === 'izin') return <IzinRemaja isi={isi} menunggu={menunggu} setMenunggu={setMenunggu} />;
  const J: Record<string, [string, string]> = { diri: ['Mulai dari dirimu', 'Tanggal lahir dipakai untuk memeriksa usia. Orang lain tidak melihatnya.'], ortu: ['Siapa nama orang tuamu?', 'Isi yang kamu tahu. Nama mereka tidak tampil ke orang lain sebelum mereka setuju.'], kakek: ['Siapa nama kakek atau nenekmu?', 'Boleh dari pihak ayah atau ibu. Kalau belum tahu, lewati dulu dan tanyakan ke keluargamu.'], email: ['Ke mana kami kirim kodenya?', 'Belum ada yang tersimpan sampai kodenya kamu masukkan.'], kode: ['Masukkan kode dari email', 'Kode berlaku 10 menit.'], setuju: ['Simpan pohonmu', 'Emailmu sudah dikonfirmasi. Tinggal satu persetujuan.'] };
  const pilih = (nyala: boolean, label: string, tekan: () => void) => <button type="button" className="tab" aria-pressed={nyala} onClick={tekan}>{label}</button>;
  const setuju = <><label className="centang"><input type="checkbox" required /><span>{t('Saya setuju data silsilah saya disimpan. Izin untuk fitur jodoh diminta terpisah.')}</span></label><p className="mut sm">{t('Kamu bisa menghapus akun kapan saja. Kalau saat itu kamu sudah tersambung ke keluargamu, nama panggilanmu tetap terlihat oleh keluarga dekat.')}</p></>;
  const gx = isi.sisi === 'ayah' ? 28 : 72, bintang = (x: number, y: number, a: string, b: string, emas = false) => <div className="node" key={x + '-' + y} style={{ left: x + '%', top: y + '%' }}><i style={{ background: !a.trim() ? '#0D0F16' : emas ? '#FFD23F' : '#EEF1FF', border: `1.5px solid ${!a.trim() ? '#A9B2D0' : emas ? '#FFD23F' : '#EEF1FF'}` }} /><b>{a.trim() || t('Belum diisi')}</b><span>{b}</span></div>;
  return <div className="two"><div style={{ maxWidth: 440 }}><p className="mut sm" style={{ marginBottom: 10 }}>{t('Langkah {0} dari {1}', n + 1, LANGKAH.length)}</p><h1>{t(J[kini][0])}</h1><p className="lead">{t(J[kini][1])}</p>
    <form className="isian" key={kini} onSubmit={lanjut}>
      {kini === 'diri' && <>{kotak('nama', t('Namamu'), { required: true, autoComplete: 'name', autoFocus: true })}<IsianNamaLain nilai={isi.namaLain} ubah={(v) => setIsi((x) => ({ ...x, namaLain: v }))} /><Tanggal nama="lahir" label={t('Tanggal lahir')} nilai={isi.lahir} ubah={(v) => { setIsi((x) => ({ ...x, lahir: v })); setGalat(''); }} wajib /><div role="group" aria-label={t('Jenis kelamin')}><div className="tabs">{pilih(isi.jk === 'L', t('Laki-laki'), () => setIsi((x) => ({ ...x, jk: 'L' })))}{pilih(isi.jk === 'P', t('Perempuan'), () => setIsi((x) => ({ ...x, jk: 'P' })))}</div></div><IsianMarga label={t('Marga atau suku')} nilai={isi.marga} ubah={(v) => setIsi((x) => ({ ...x, marga: v }))} placeholder={t('Boleh dikosongkan')} />{kotak('kota', t('Kota tempat tinggal'), { maxLength: 80, placeholder: t('Boleh dikosongkan') })}</>}
      {kini === 'ortu' && <>{kotak('ayah', t('Nama ayah'), { autoFocus: true })}{sudahWafat('ayah')}{kotak('ibu', t('Nama ibu'))}{sudahWafat('ibu')}</>}
      {kini === 'kakek' && <><div><span>{t('Kakek dan nenek dari')}</span><div className="tabs" style={{ marginTop: 8 }}>{pilih(isi.sisi === 'ayah', t('Ayahku'), () => setIsi((x) => ({ ...x, sisi: 'ayah' })))}{pilih(isi.sisi === 'ibu', t('Ibuku'), () => setIsi((x) => ({ ...x, sisi: 'ibu' })))}</div></div>{kotak('kakek', t('Nama kakek'))}{sudahWafat('kakek')}{kotak('nenek', t('Nama nenek'))}{sudahWafat('nenek')}</>}
      {kini === 'email' && <>{kotak('email', t('Email'), { type: 'email', required: true, autoComplete: 'email', placeholder: 'nama@email.com', autoFocus: true })}{!remaja && setuju}{masaUji && !undangan && !ajak && <p className="mut sm">{t('Masih masa uji. Untuk ikut, minta tautan undangan dari kerabatmu yang sudah punya akun.')}</p>}</>}
      {kini === 'kode' && kotak('kode', t('Kode 6 angka'), { className: 'field besar', inputMode: 'numeric', pattern: '[0-9]{6}', required: true, autoComplete: 'one-time-code', autoFocus: true })}
      {kini === 'setuju' && setuju}
      <p role="alert" className="note" style={{ margin: 0 }}>{galat}</p>
      <div className="row"><button className="btn gold" disabled={sibuk}>{kini === 'email' ? t('Kirim kode') : kini === 'kode' ? t('Masuk') : kini === 'setuju' ? t('Simpan') : t('Lanjut')}</button>{n > 0 && <button type="button" className="btn" onClick={() => { setN(n - 1); setGalat(''); }}>{t('Mundur')}</button>}</div></form>{kini === 'kode' && <KirimUlang email={isi.email} />}{kini === 'email' && google && <Google sebelum={() => { try { sessionStorage.setItem('daftar', JSON.stringify(isi)); } catch { /* ditulis ulang sesudah kembali */ } }} />}</div>
    <div className="tree" style={{ height: 330 }}><svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"><path d={`M${gx - 13} 6C${gx - 13} 26 ${gx} 24 ${gx} 42M${gx + 13} 6C${gx + 13} 26 ${gx} 24 ${gx} 42M28 42C28 64 50 58 50 78M72 42C72 64 50 58 50 78`} fill="none" stroke="#6B7494" strokeWidth="1.2" vectorEffect="non-scaling-stroke" /></svg>{bintang(gx - 13, 6, isi.kakek, t('Kakek'), true)}{bintang(gx + 13, 6, isi.nenek, t('Nenek'), true)}{bintang(28, 42, isi.ayah, t('Ayah'))}{bintang(72, 42, isi.ibu, t('Ibu'))}{bintang(50, 78, isi.nama || t('Kamu'), isi.nama ? t('Kamu') : '')}</div></div>;
}
