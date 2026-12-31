'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CONTOH_MARGA, MARGA_DUNIA, slugMarga } from '../src/aturan/marga';
import { pasangGalaksi, type Bintang } from '../src/gambar/galaksi';
import { isian } from './alat';
export type Ubahan = { slug: string; nama: string; asal: string; besar: number; tampil: boolean };
export type MargaTampil = { slug: string; nama: string; orang: number };
/** Marga contoh dari Indonesia dan dunia, ditambah marga yang halamannya sudah terbuka. */
const susunBintang = (buka: MargaTampil[], ubahan: Ubahan[]): Bintang[] => {
  const ada = new Map(buka.map((b) => [b.slug, b])), dunia = MARGA_DUNIA.map(([nama, asal, besar]) => ({ slug: slugMarga(nama), nama, asal, besar, buka: false })), sini = CONTOH_MARGA.flatMap(([asal, m]) => m.map((nama, i) => ({ slug: slugMarga(nama), nama, asal, besar: i < 2 ? 13 : 7, buka: false })));
  const isi: Bintang[] = []; for (let i = 0; i < Math.max(dunia.length, sini.length); i++) for (const b of [sini[i], dunia[i]]) if (b && !isi.some((x) => x.slug === b.slug)) isi.push(b);
  buka.slice(0, 80).forEach((b) => { if (!isi.some((x) => x.slug === b.slug)) isi.push({ slug: b.slug, nama: b.nama, asal: '', besar: 7, buka: true }); });
  const U = new Map(ubahan.map((u) => [u.slug, u])); ubahan.forEach((u) => { if (u.tampil && !isi.some((x) => x.slug === u.slug)) isi.push({ ...u, buka: false }); });
  return isi.filter((b) => U.get(b.slug)?.tampil !== false).map((b) => { const u = U.get(b.slug); return u ? { ...b, nama: u.nama, asal: u.asal || b.asal, besar: u.besar } : b; }).map((b) => (ada.has(b.slug) ? { ...b, buka: true, besar: Math.min(22, 12 + Math.log2(1 + ada.get(b.slug)!.orang)) } : b));
};
export default function Galaksi({ buka, sambung, ubahan }: { buka: MargaTampil[]; ubahan: Ubahan[]; sambung: [string, string][] }) {
  const kanvas = useRef<HTMLCanvasElement>(null), alat = useRef<ReturnType<typeof pasangGalaksi> | null>(null), [q, setQ] = useState(''), [berhenti, setBerhenti] = useState(false), isi = useMemo(() => susunBintang(buka, ubahan), [buka, ubahan]);
  const pergi = (slug: string) => { location.href = '/marga/' + slug; }, s = slugMarga(q), cocok = s.length > 0 ? isi.filter((b) => b.slug.startsWith(s) || b.slug.includes('-' + s)).slice(0, 5) : [];
  useEffect(() => { alat.current = pasangGalaksi(kanvas.current!, isi, sambung, pergi); return () => alat.current?.tutup(); }, [isi, sambung]);
  useEffect(() => { alat.current?.sorot(cocok[0]?.slug ?? ''); }, [cocok[0]?.slug]);
  useEffect(() => { alat.current?.jeda(berhenti); }, [berhenti]);
  return <section className="galaksi" aria-label="Galaksi marga"><canvas ref={kanvas} role="img" aria-label="Marga dari Indonesia dan negara lain sebagai bintang di satu galaksi. Daftar lengkapnya ada di bawah halaman ini." />
    <div className="inti"><h1>Cari margamu, temukan keluargamu</h1>
      <form role="search" onSubmit={(e) => { const x = slugMarga(isian(e).marga ?? ''); if (x) pergi(x); }}><div className="kotakcari"><input type="search" name="marga" required maxLength={40} value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari marga" placeholder="Cari marga" autoComplete="off" /><button className="utama">Cari</button></div>
        {s && <ul className="hasil">{cocok.map((b) => <li key={b.slug}><a href={'/marga/' + b.slug}><b>{b.nama}</b><span className="redup">{b.asal}</span></a></li>)}{!cocok.some((b) => b.slug === s) && s.length > 1 && <li><a href={'/marga/' + s}><b>{q.trim()}</b><span className="redup">Buka halamannya</span></a></li>}</ul>}</form>
      <p>Silsilah yang dicatat dan diakui keluarga sendiri.</p></div>
    <button className="jeda" onClick={() => setBerhenti(!berhenti)}>{berhenti ? 'Jalankan putaran' : 'Hentikan putaran'}</button></section>;
}
