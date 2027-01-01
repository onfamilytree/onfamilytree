import { describe, expect, it } from 'vitest';
import { ajakan, alamatSah, ejaanLain, namaDariSlug, slugMarga, tahapMarga } from '../src/aturan/marga.ts';
describe('alamat marga (G1, G14, G15, M10, M25)', () => {
  it('ejaan menjadi alamat yang sah', () => { for (const [a, b] of [['Nasution', 'nasution'], ['  LIM ', 'lim'], ['Karo-karo', 'karo-karo'], ['Nguyễn', 'nguyen'], ["O'Brien", 'obrien'], ['van der Berg', 'van-der-berg'], ['林', '']]) expect(slugMarga(a)).toBe(b); });
  it('ejaan yang berhubungan saling menautkan, dan satu ejaan bisa punya dua asal (G2, M13)', () => { expect(ejaanLain('liem')[0].nama.map((x) => x.slug)).toContain('lim'); expect(ejaanLain('lim')[0].nama.map((x) => x.slug)).toContain('liem'); expect(ejaanLain('wong').map((x) => x.asal)).toEqual(['黃', '王']); expect(ejaanLain('nasution')).toEqual([]); });
  it('nama milik situs dan alamat aneh ditolak', () => { for (const x of ['admin', 'www', 'mail', 'masuk', 'api', '', 'a', '1abc', 'a--b', 'a'.repeat(41), 'x.y']) expect(alamatSah(x), x).toBe(false); expect(alamatSah('nasution')).toBe(true); });
  it('tahapnya: kosong, diminta, antre di orang ketiga, terbuka', () => { expect(tahapMarga(null)).toBe('kosong'); expect(tahapMarga({ peminta: 2, terkumpul: 2, dibuka: null })).toBe('diminta'); expect(tahapMarga({ peminta: 3, terkumpul: 1, dibuka: null })).toBe('antre'); expect(tahapMarga({ peminta: 5, terkumpul: 5, dibuka: '2027-01-01' })).toBe('terbuka'); });
  it('ajakan memuat marga dan tautan', () => { expect(ajakan('Lim', 'https://x/marga/lim', { terkumpul: 3, dibuka: null })).toMatch(/Lim.*sudah 3.*x\/marga\/lim/); expect(namaDariSlug('karo-karo')).toBe('Karo Karo'); });
});

import { MARGA_DUNIA } from '../src/aturan/marga.ts';
import { letakkan } from '../src/gambar/galaksi.ts';
describe('galaksi', () => {
  it('setiap marga dunia punya alamat yang sah dan berbeda', () => { const s = MARGA_DUNIA.map(([n]) => slugMarga(n)); expect(new Set(s).size).toBe(s.length); s.forEach((x) => expect(alamatSah(x), x).toBe(true)); expect(slugMarga('Yılmaz')).toBe('yilmaz'); });
  it('bintang tidak bertumpuk dan letaknya tetap', () => { const isi = Array.from({ length: 80 }, (_, i) => ({ slug: 'm' + i, nama: 'M', asal: '', besar: 9, buka: false })), a = letakkan(isi), b = letakkan(isi); expect(a).toEqual(b); const P = a.map((v) => [Math.cos(v.t) * v.p, Math.sin(v.t) * v.p]); let min = 9; P.forEach((p, i) => P.forEach((q, j) => { if (i < j) min = Math.min(min, Math.hypot(p[0] - q[0], p[1] - q[1])); })); expect(min).toBeGreaterThan(0.06); });
});
