'use client';
import { useState } from 'react';
import { useT } from './bahasa';
/** Hari dan tahun diketik, bulan dipilih. Lebih cepat daripada kalender untuk tanggal yang jauh ke belakang. */
export default function Tanggal({ nama, label, nilai = '', ubah, wajib }: { nama: string; label: string; nilai?: string; ubah?: (x: string) => void; wajib?: boolean }) {
  const t = useT(), awal = nilai.split('-'), [h, setH] = useState(awal[2] ? String(+awal[2]) : ''), [b, setB] = useState(awal[1] ? String(+awal[1]) : ''), [th, setTh] = useState(awal[0] ?? ''), kosong = !h && !b && !th;
  const susun = (x: string, y: string, z: string) => { if (!x || !y || z.length !== 4) return ''; const d = new Date(Date.UTC(+z, +y - 1, +x)); return d.getUTCDate() === +x && d.getUTCMonth() === +y - 1 && +z > 1000 ? d.toISOString().slice(0, 10) : ''; }, isi = susun(h, b, th);
  const pasang = (x: string, y: string, z: string) => { setH(x); setB(y); setTh(z); ubah?.(susun(x, y, z)); }, angka = (x: string, n: number) => x.replace(/\D/g, '').slice(0, n), salah = !kosong && !isi && !!h && !!b && th.length === 4;
  const maju = (el: HTMLElement) => (el.closest('.tanggal')?.querySelectorAll<HTMLElement>('input:not([type=hidden]),select') ?? [])[[...el.closest('.tanggal')!.querySelectorAll('input:not([type=hidden]),select')].indexOf(el) + 1]?.focus();
  return <fieldset className="tanggal"><legend>{label}</legend><div>
    <label><span className="mut sm">{t('Hari')}</span><input className="field" inputMode="numeric" autoComplete={nama === 'lahir' ? 'bday-day' : 'off'} placeholder="17" value={h} required={wajib || !kosong} onChange={(e) => { const x = angka(e.target.value, 2); pasang(x, b, th); if (x.length === 2 || +x > 3) maju(e.target); }} /></label>
    <label><span className="mut sm">{t('Bulan')}</span><select className="field" autoComplete={nama === 'lahir' ? 'bday-month' : 'off'} value={b} required={wajib || !kosong} onChange={(e) => pasang(h, e.target.value, th)}><option value="">{t('Pilih')}</option>{Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{t.tgl(new Date(2000, i, 15), { month: 'long' })}</option>)}</select></label>
    <label><span className="mut sm">{t('Tahun')}</span><input className="field" inputMode="numeric" autoComplete={nama === 'lahir' ? 'bday-year' : 'off'} placeholder="1990" value={th} required={wajib || !kosong} pattern="[0-9]{4}" onChange={(e) => pasang(h, b, angka(e.target.value, 4))} /></label></div>
    <input type="hidden" name={nama} value={isi} />{salah && <p role="alert" className="note" style={{ margin: 0 }}>{t('Tanggal ini tidak ada. Periksa lagi hari dan bulannya.')}</p>}</fieldset>;
}
