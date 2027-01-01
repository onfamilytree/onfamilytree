'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BELUM, nomorGenerasi, type susun } from '../src/gambar/gambar';
import { useT } from './bahasa';
type Susunan = ReturnType<typeof susun>;
const DEKAT = 4;
const beda = (s: Set<string>, ada: string[], hilang: string[] = []) => { const x = new Set([...s].filter((k) => !hilang.includes(k))); ada.forEach((k) => x.add(k)); return x; };
/** B29: satu baris per generasi. Garis langsung di kiri, saudaranya di kanan, dan cabangnya dilipat sampai dibuka. */
export default function Baris({ t, akar, pilih, pilihkan, tambahAyah }: { t: Susunan; akar: string; pilih: string; pilihkan: (id: string) => void; tambahAyah?: (id: string) => void }) { const tr = useT();
  const { fam, S } = t, [ibu, setIbu] = useState(new Set<string>()), [buka, setBuka] = useState(new Set<string>()), [semua, setSemua] = useState(false), gen = useMemo(() => nomorGenerasi(fam), [fam]);
  const pasangan = (id: string) => S.mates(id).filter(S.has), anak = (id: string) => S.kids(id).filter(S.has), saudara = (id: string) => S.sibs(id).filter(S.has);
  const isi = useMemo(() => { const ingat: Record<string, number> = {}, n = (id: string): number => { if (id in ingat) return ingat[id]; ingat[id] = 0; return (ingat[id] = pasangan(id).length + anak(id).reduce((a, k) => a + 1 + n(k), 0)); }; return n; }, [S]); // eslint-disable-line
  const garis = useMemo(() => { const L: { id: string; dari: string }[] = [{ id: akar, dari: '' }], lihat = new Set([akar]); for (let x = akar; ;) { const [a, b] = ibu.has(x) ? [fam[x].p[1], fam[x].p[0]] : fam[x].p, y = [a, b].find((k) => k && S.has(k) && !lihat.has(k)); if (!y) return L; L.push({ id: y, dari: x }); lihat.add(y); x = y; } }, [fam, S, akar, ibu]);
  // Orang yang dipilih dari pencarian atau baru ditambahkan: semua lipatan sampai ke orangnya dibuka
  useEffect(() => { if (!pilih || !S.has(pilih)) return;
    const naik = (id: string) => { const M: Record<string, string[]> = { [id]: [id] }, Q = [id]; while (Q.length) { const x = Q.shift()!; S.par(x).forEach((y) => { if (!M[y]) { M[y] = [...M[x], y]; Q.push(y); } }); } return M; }, A = naik(akar);
    const cari = (id: string) => { const B = naik(id), c = Object.keys(A).filter((k) => B[k]).sort((x, y) => A[x].length + B[x].length - A[y].length - B[y].length)[0]; return c ? { atas: A[c], turun: B[c].slice(1) } : null; };
    let J = cari(pilih), lewat: string[] = []; if (!J) for (const m of pasangan(pilih)) if ((J = cari(m))) { lewat = [m]; break; } if (!J) return;
    const kiri = J.atas.slice(0, -1), lewatIbu = kiri.filter((x, i) => fam[x].p[1] === J!.atas[i + 1] && S.has(fam[x].p[0])); setIbu((s) => beda(s, lewatIbu, kiri.filter((x) => !lewatIbu.includes(x)))); setBuka((s) => beda(s, [...J!.turun, ...lewat])); if (J.atas.length - 1 > DEKAT) setSemua(true);
  }, [pilih, akar]); // eslint-disable-line
  const dulu = useRef({ pilih, n: 0 }), kini = pilih && S.has(pilih) ? isi(pilih) : 0; useEffect(() => { if (dulu.current.pilih === pilih && kini > dulu.current.n) setBuka((s) => beda(s, [pilih])); dulu.current = { pilih, n: kini }; }, [pilih, kini]);
  const Nama = ({ id, utama }: { id: string; utama?: boolean }) => { const f = fam[id]; return <button type="button" data-id={id} className={utama ? 'utama' : 'nama1'} aria-pressed={pilih === id} onClick={() => pilihkan(id)}><b>{f.n === BELUM ? tr(BELUM) : f.n}</b>{f.dua && <span>{f.dua}</span>}{utama && <span>{tr.s(S.rel(id)[0])}</span>}</button>; };
  const cabang = (id: string, lihat: string[], ket?: string) => { const n = ket || lihat.includes(id) ? 0 : isi(id), ya = buka.has(id), dalam = [...lihat, id]; return [<span className="cab" key={id}>{ket && <small>{ket}</small>}{Nama({ id })}{n > 0 && <button type="button" className="lipat" aria-expanded={ya} aria-label={tr(ya ? 'Tutup cabang {0}' : 'Buka cabang {0}, {1} orang', fam[id].n, n)} onClick={() => setBuka((s) => (ya ? beda(s, [], [id]) : beda(s, [id])))}>{ya ? '−' : '+' + n}</button>}</span>, n > 0 && ya && <div className="dalam" key={id + '/'}>{pasangan(id).map((k) => cabang(k, dalam, tr('Pasangan')))}{anak(id).map((k) => cabang(k, dalam))}</div>]; };
  const sisa = garis.length - 1 - DEKAT, tampil = semua || sisa < 1 ? garis : garis.slice(0, DEKAT + 1), puncak = garis[garis.length - 1].id, bawah = anak(akar);
  return <div className="baris">{sisa > 0 && <button type="button" className="btn" onClick={() => setSemua(!semua)}>{semua ? tr('Tutup leluhur jauh') : tr('Buka {0} generasi di atasnya', sisa)}</button>}
    {(semua || sisa < 1) && tambahAyah && !S.has(fam[puncak].p[0]) && <button type="button" className="tambahnama" onClick={() => tambahAyah(puncak)}>+ {tr('Ayah dari {0}', fam[puncak].n)}</button>}
    {[...tampil].reverse().map(({ id, dari }) => { const lain = pasangan(id), sdr = saudara(id); return <div className={'gen' + (id === akar && !bawah.length ? ' akhir' : '')} key={id}><span className="nomor">{gen[id] ?? ''}</span><div className={'lurus' + (id === 'me' ? ' aku' : '')}>{Nama({ id, utama: true })}
      {lain.map((k) => <div className="temannya" key={k}><small>{tr('Pasangan')}</small>{Nama({ id: k })}{dari && fam[dari].p.includes(k) && (S.par(k).some(S.has) || saudara(k).length > 0) && <button type="button" className="tambahnama" onClick={() => setIbu((s) => (fam[dari].p[1] === k ? beda(s, [dari]) : beda(s, [], [dari])))}>{tr('Buka garis {0}', fam[k].n)}</button>}</div>)}</div>
      <div className="sdr">{sdr.map((k) => cabang(k, [id]))}</div></div>; })}
    {bawah.length > 0 && <div className="gen akhir"><span className="nomor">{gen[akar] ? gen[akar] + 1 : ''}</span><div className="lurus anak"><small>{tr('Anak')}</small></div><div className="sdr">{bawah.map((k) => cabang(k, [akar]))}</div></div>}
  </div>;
}
