'use client';
import { useCallback, useEffect, useState } from 'react';
import { api, isian, type Jalan } from './alat';
import Bagikan from './marga/[slug]/bagikan';
import { ajakan, PEMBUKA_MARGA, slugMarga } from '../src/aturan/marga';
type M = { slug: string; nama: string; ikut: boolean; peminta: number; terkumpul: number; dibuka: string | null; alamat: string; tautan: string; tahap: string; sendiri: boolean };
/** `diminta` datang dari halaman marga yang dibuka sebelum masuk. */
export default function Marga({ jalan, sibuk, kePohon, diminta }: { jalan: Jalan; sibuk: boolean; kePohon: () => void; diminta?: string }) {
  const [d, setD] = useState<{ marga: string | null; daftar: M[] }>(), muat = useCallback(async () => setD(await api('GET', 'marga')), []);
  useEffect(() => { void muat().catch(() => {}); }, [muat]);
  if (!d) return <p>Memuat…</p>;
  const lain = diminta && d.marga && slugMarga(d.marga) !== slugMarga(diminta) && !d.daftar.some((m) => m.slug === slugMarga(diminta));
  return <><h1>Marga</h1><p className="redup">Setiap marga bisa punya alamatnya sendiri. Halamannya terbuka setelah {PEMBUKA_MARGA} orang dari satu keluarga dekat ikut.</p>
    {lain && <p>Kamu datang dari halaman marga lain, tapi margamu tercatat {d.marga}. Kirim halaman itu ke temanmu, nanti dia yang mengajak keluarganya.</p>}
    {!d.marga && <form onSubmit={(e) => { const x = isian(e); void jalan(async () => { await api('POST', 'marga', { marga: x.marga }); await muat(); }, 'Kamu orang yang ikut membuka marga ini.')(); }}><label>Apa margamu?<input name="marga" required minLength={2} maxLength={60} defaultValue={diminta ?? ''} placeholder="Nasution" /></label><button className="utama" disabled={sibuk}>Minta halaman margaku</button></form>}
    {d.daftar.map((m) => <section className={'kartu' + (m.sendiri ? ' penting' : '')} key={m.slug}><p className="alamat kecil">{m.alamat.replace(/^https?:\/\//, '')}</p><h2>{m.nama}</h2>
      {m.dibuka ? <p>Halamannya sudah terbuka. <a href={m.alamat}>Lihat halaman {m.nama}</a></p> : <><div className="bulatan" aria-hidden="true">{Array.from({ length: PEMBUKA_MARGA }, (_, i) => <i key={i} className={i < m.terkumpul ? 'isi' : ''} />)}</div><p>{m.terkumpul} dari {PEMBUKA_MARGA} orang dari satu keluarga{m.tahap === 'antre' ? '. Sudah masuk daftar tunggu' : ''}.</p></>}
      {!m.ikut ? <div><button className="utama" disabled={sibuk} onClick={jalan(async () => { await api('POST', 'marga', { marga: m.nama }); await muat(); }, 'Kamu sudah ikut.')}>{m.dibuka ? 'Gabung' : m.peminta ? 'Ikut membuka' : 'Minta halaman margaku'}</button></div>
        : <>{!m.dibuka && <div><button className="utama" onClick={kePohon}>Undang kerabat dari pohon</button></div>}<h3>Ajak teman yang semarga</h3><Bagikan teks={ajakan(m.nama, m.dibuka ? m.alamat : m.tautan, m)} /><div><button className="nama" disabled={sibuk} onClick={jalan(async () => { await api('DELETE', 'marga', { slug: m.slug }); await muat(); }, 'Kamu tidak ikut lagi.')}>Batal ikut</button></div></>}</section>)}</>;
}
