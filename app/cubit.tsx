'use client';
import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { useT } from './bahasa';
/** Mencubit bagan memperbesar bagannya saja, bukan seluruh halaman. Titik di antara dua jari tetap di tempatnya. */
export function useCubit(wadah: RefObject<HTMLDivElement | null>, z: number, ubah: (z: number) => void, min: number, maks: number, ada: unknown) {
  const kini = useRef(z), titik = useRef<[number, number, number, number] | null>(null), pakai = useRef(ubah); kini.current = z; pakai.current = ubah;
  useLayoutEffect(() => { const el = wadah.current, isi = el?.firstElementChild, p = titik.current; if (!el || !isi || !p) return; const r = isi.getBoundingClientRect(), y = el.scrollTop; el.scrollLeft += r.left + p[0] * z - p[2]; const geser = r.top + p[1] * z - p[3]; el.scrollTop += geser; if (el.scrollHeight <= el.clientHeight + 8) scrollBy(0, geser - (el.scrollTop - y)); }, [z]); // eslint-disable-line
  useEffect(() => { const el = wadah.current; if (!el) return; let jarak = 0, awal = 1;
    const ukur = (e: TouchEvent) => { const [a, b] = [e.touches[0], e.touches[1]]; return [Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2]; };
    const mulai = (e: TouchEvent) => { if (e.touches.length !== 2) return; const [d, x, y] = ukur(e), r = el.firstElementChild!.getBoundingClientRect(); jarak = d; awal = kini.current; titik.current = [(x - r.left) / awal, (y - r.top) / awal, x, y]; };
    const gerak = (e: TouchEvent) => { if (e.touches.length !== 2 || !jarak || !titik.current) return; if (e.cancelable) e.preventDefault(); const [d, x, y] = ukur(e); titik.current[2] = x; titik.current[3] = y; pakai.current(Math.min(maks, Math.max(min, (awal * d) / jarak))); };
    const usai = (e: TouchEvent) => { if (e.touches.length < 2) { jarak = 0; titik.current = null; } };
    el.addEventListener('touchstart', mulai, { passive: true }); el.addEventListener('touchmove', gerak, { passive: false }); el.addEventListener('touchend', usai); el.addEventListener('touchcancel', usai);
    return () => { el.removeEventListener('touchstart', mulai); el.removeEventListener('touchmove', gerak); el.removeEventListener('touchend', usai); el.removeEventListener('touchcancel', usai); }; }, [ada]); // eslint-disable-line
}
/** Jumlah orang dan tombol ukuran, menempel di kanan bawah bagan. */
export function Ukuran({ z, ubah, min, maks, teks }: { z: number; ubah: (z: number) => void; min: number; maks: number; teks: string }) { const tr = useT();
  return <div className="ukuran"><span className="mut sm">{teks}</span><button type="button" className="round" aria-label={tr('Perbesar')} onClick={() => ubah(Math.min(maks, z + 0.15))}>+</button><button type="button" className="round" aria-label={tr('Perkecil')} onClick={() => ubah(Math.max(min, z - 0.15))}>−</button></div>; }
