'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { arah, BAHASA, kata, kataServer, LOKAL, pilihBahasa, type Bahasa, type Kamus } from '../src/bahasa';
type Isi = { kode: Bahasa; kamus: Kamus; ganti: (b: Bahasa) => Promise<void> };
const Konteks = createContext<Isi>({ kode: 'id', kamus: {}, ganti: async () => {} });
export function PenyediaBahasa({ kode: k0, kamus: d0, children }: { kode: Bahasa; kamus: Kamus; children: ReactNode }) {
  const [x, setX] = useState({ kode: k0, kamus: d0 });
  const simpan = (n: string, v: string) => { const induk = /(^|\.)onfamilytree\.com$/.test(location.hostname) ? '; domain=.onfamilytree.com; secure' : ''; document.cookie = `${n}=${v}; path=/; max-age=31536000; samesite=lax${induk}`; }; // M24: ikut ke alamat marga
  const pakai = useCallback(async (b: Bahasa) => { const kamus = b === 'id' ? {} : await (await fetch('/kamus/' + b)).json(); document.documentElement.lang = b; document.documentElement.dir = arah(b); setX({ kode: b, kamus }); }, []);
  const ganti = useCallback(async (b: Bahasa) => { await pakai(b); simpan('bahasa', b); }, [pakai]); // hanya pilihan sendiri yang disimpan
  // Zona waktu dibaca ulang setiap kunjungan, jadi orang yang pindah negara mendapat bahasa yang baru. Alamat marga disajikan tanpa kuki, jadi dihitung lagi di sini.
  useEffect(() => { const zona = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '', mau = pilihBahasa(/(?:^|; )bahasa=(\w\w)/.exec(document.cookie)?.[1], (navigator.languages ?? [navigator.language]).join(','), zona); if (zona) simpan('zona', encodeURIComponent(zona)); if (mau !== k0) void pakai(mau).catch(() => {}); }, []); // eslint-disable-line
  return <Konteks.Provider value={{ ...x, ganti }}>{children}</Konteks.Provider>;
}
export type T = { (s: string, ...isi: unknown[]): string; s: (s: string) => string; tgl: (x: string | Date, o?: Intl.DateTimeFormatOptions) => string; kode: Bahasa };
/** t('kalimat') untuk kalimat di kode, t.s(teks) untuk kalimat dari server, t.tgl(waktu) untuk tanggal. */
export function useT(): T { const { kode, kamus } = useContext(Konteks); return useMemo(() => Object.assign((s: string, ...isi: unknown[]) => kata(kamus, s, ...isi), { s: (s: string) => kataServer(kamus, s), tgl: (x: string | Date, o: Intl.DateTimeFormatOptions = { dateStyle: 'medium' }) => new Date(x).toLocaleString(LOKAL[kode], o), kode }), [kode, kamus]); }
export function PilihBahasa({ sesudah }: { sesudah?: (b: Bahasa) => void }) {
  const { kode, ganti } = useContext(Konteks), t = useT(), [buka, setBuka] = useState(false), kotak = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!buka) return; const luar = (e: PointerEvent) => { if (!kotak.current?.contains(e.target as Node)) setBuka(false); }; document.addEventListener('pointerdown', luar, true); return () => document.removeEventListener('pointerdown', luar, true); }, [buka]);
  return <div className="lpick" ref={kotak} onKeyDown={(e) => { if (e.key === 'Escape') { setBuka(false); kotak.current?.querySelector('button')?.focus(); } }}><button type="button" className="langbtn" onClick={() => setBuka(!buka)} aria-haspopup="true" aria-expanded={buka} aria-label={t('Pilih bahasa')}><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18" /></svg><span className="now">{BAHASA.find(([k]) => k === kode)![1]}</span><svg aria-hidden="true" width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6l5 5 5-5" /></svg></button>
    {buka && <div className="menu">{BAHASA.map(([k, l]) => <button key={k} type="button" className="hit" lang={k} aria-pressed={k === kode} style={{ background: k === kode ? '#232A3E' : 'transparent' }} onClick={() => { void ganti(k).then(() => sesudah?.(k)); setBuka(false); kotak.current?.querySelector('button')?.focus(); }}><span className={k === kode ? 'dot now2' : 'dot'} aria-hidden="true" /><span>{l}</span></button>)}</div>}</div>;
}
