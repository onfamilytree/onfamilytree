'use client';
import { useEffect, useState } from 'react';
import { BAHASA, LOKAL } from '../src/bahasa';
import { namaDariSlug } from '../src/aturan/marga';
import { api } from './alat';
import { useT } from './bahasa';
type Angka = { nilai: string; jumlah: number };
type Data = { harian: { hari: string; orang: number; lihat: number }[]; sejak: string | null; video: number; akun: number } & Record<'negara' | 'kota' | 'halaman' | 'marga' | 'asal' | 'alat' | 'bahasa', Angka[]>;
const HALAMAN: Record<string, string> = { depan: 'Halaman depan', aplikasi: 'Aplikasi, setelah masuk', marga: 'Halaman marga', panduan: 'Mulai mencatat keluargamu', tulisan: 'Tulisan budaya', tentang: 'Tujuan proyek ini', 'saudara-jauh': 'Saudara jauh', dukung: 'Dukung kami', developer: 'Ikut bantu', privasi: 'Privasi dan syarat', jodoh: 'Jodoh', bantuan: 'Bantuan', 'hapus-data': 'Hapus data tanpa akun', lain: 'Lainnya' };
function Daftar({ judul, isi, nama, ket }: { judul: string; isi: Angka[]; nama: (x: string) => string; ket?: string }) {
  const t = useT(), besar = Math.max(1, ...isi.map((x) => x.jumlah)); if (!isi.length) return null;
  return <div><h3>{t(judul)}</h3>{ket && <p className="mut">{t(ket)}</p>}<ul className="banding">{isi.map((x) => <li key={x.nilai}><span>{nama(x.nilai)}</span><b>{x.jumlah.toLocaleString(LOKAL[t.kode])}</b><i style={{ width: (x.jumlah / besar) * 100 + '%' }} /></li>)}</ul></div>;
}
/** M29: jumlah pengunjung, hanya untuk admin. */
export default function Pengunjung() {
  const t = useT(), [lama, setLama] = useState(30), [d, setD] = useState<Data>(), [gagal, setGagal] = useState(false), [pilih, setPilih] = useState<number>(), angka = (n: number) => n.toLocaleString(LOKAL[t.kode]);
  useEffect(() => { let masih = true; setGagal(false); setPilih(undefined); api<Data>('GET', 'pengunjung?hari=' + lama).then((x) => { if (masih) setD(x); }, () => { if (masih) setGagal(true); }); return () => { masih = false; }; }, [lama]);
  const wilayah = new Intl.DisplayNames([LOKAL[t.kode]], { type: 'region' }), negara = (x: string) => (x ? wilayah.of(x) ?? x : t('Tidak diketahui')), tgl = (x: string) => t.tgl(x + 'T12:00:00', { day: 'numeric', month: 'short' });
  const orang = d?.harian.reduce((n, x) => n + x.orang, 0) ?? 0, lihat = d?.harian.reduce((n, x) => n + x.lihat, 0) ?? 0, puncak = Math.max(1, ...(d?.harian.map((x) => x.orang) ?? [])), h = d && (d.harian[pilih ?? -1] ?? d.harian[d.harian.length - 1]);
  return <section className="pengunjung"><h2>{t('Pengunjung')}</h2><div className="tabs" role="group" aria-label={t('Rentang waktu')}>{[7, 30, 90].map((n) => <button type="button" className="tab" key={n} aria-pressed={n === lama} style={n === lama ? { color: '#FFD23F', borderColor: '#FFD23F' } : { color: '#C9D2F2', borderColor: '#4A5270' }} onClick={() => setLama(n)}>{t('{0} hari', n)}</button>)}</div>
    {gagal && <p className="gawat">{t('Angka pengunjung belum bisa dimuat. Coba lagi sebentar lagi.')}</p>}
    {d && !d.sejak && <p className="mut">{t('Belum ada kunjungan yang tercatat.')}</p>}
    {d?.sejak && h && <><dl className="angka">{([['Pengunjung', orang], ['Halaman dibuka', lihat], ['Video diputar', d.video], ['Akun baru', d.akun]] as const).map(([k, v]) => <div key={k}><dt>{t(k)}</dt><dd>{angka(v)}</dd></div>)}</dl>
      <h3>{t('Pengunjung per hari')}</h3><p className="mut" aria-live="polite">{t('{0}: {1} pengunjung, {2} halaman dibuka', tgl(h.hari), angka(h.orang), angka(h.lihat))}</p>
      <div className="grafik" onPointerLeave={() => setPilih(undefined)}><span className="atas">{angka(puncak)}</span>{d.harian.map((x, i) => <button type="button" tabIndex={i === (pilih ?? d.harian.length - 1) ? 0 : -1} key={x.hari} aria-label={t('{0}: {1} pengunjung, {2} halaman dibuka', tgl(x.hari), angka(x.orang), angka(x.lihat))} className={i === pilih ? 'kini' : ''} onPointerEnter={() => setPilih(i)} onFocus={() => setPilih(i)} onClick={() => setPilih(i)} onKeyDown={(e) => { const g = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0, s = g && (g < 0 ? e.currentTarget.previousElementSibling : e.currentTarget.nextElementSibling); if (s instanceof HTMLButtonElement) { e.preventDefault(); s.focus(); } }}><i style={{ height: (x.orang / puncak) * 100 + '%' }} /></button>)}</div>
      <div className="sumbu mut"><span>{tgl(d.harian[0].hari)}</span><span>{tgl(d.harian[d.harian.length - 1].hari)}</span></div>
      <div className="kolom"><Daftar judul="Negara" isi={d.negara} nama={negara} /><Daftar judul="Kota" ket="Perkiraan. Pengguna internet HP sering terbaca di kota lain." isi={d.kota} nama={(x) => { const [n, k] = x.split('|'); return k ? k + ', ' + negara(n) : t('Tidak diketahui'); }} />
        <Daftar judul="Datang dari" isi={d.asal} nama={(x) => (x === 'langsung' ? t('Langsung atau dari chat') : x)} /><Daftar judul="Halaman" isi={d.halaman} nama={(x) => (x.startsWith('tulisan/') ? t('Tulisan: {0}', x.slice(8).replace(/-/g, ' ')) : t(HALAMAN[x] ?? 'Lainnya'))} />
        <Daftar judul="Marga yang dibuka" isi={d.marga} nama={namaDariSlug} /><Daftar judul="Perangkat" isi={d.alat} nama={(x) => t(x === 'hp' ? 'HP atau tablet' : 'Komputer')} /><Daftar judul="Bahasa" isi={d.bahasa} nama={(x) => BAHASA.find(([k]) => k === x)?.[1] ?? x} /></div>
      <p className="mut">{t('Dicatat sejak {0}. Satu orang dihitung sekali per hari, jadi orang yang datang tiga hari dihitung tiga. Kunjungan admin dan robot tidak dihitung.', t.tgl(d.sejak + 'T12:00:00'))} <a href="https://db-ip.com">IP Geolocation by DB-IP</a></p></>}
  </section>;
}
