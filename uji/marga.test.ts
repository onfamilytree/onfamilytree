import { describe, expect, it } from 'vitest';
import { ajakan, alamatSah, namaDariSlug, slugMarga, tahapMarga } from '../src/aturan/marga.ts';
describe('alamat marga (G1, M10, M11, M12, M25)', () => {
  it('ejaan menjadi alamat yang sah', () => { for (const [a, b] of [['Nasution', 'nasution'], ['  LIM ', 'lim'], ['Karo-karo', 'karo-karo'], ['Nguyễn', 'nguyen'], ["O'Brien", 'obrien'], ['van der Berg', 'van-der-berg'], ['林', '']]) expect(slugMarga(a)).toBe(b); });
  it('nama milik situs dan alamat aneh ditolak', () => { for (const x of ['admin', 'www', 'mail', 'masuk', 'api', '', 'a', '1abc', 'a--b', 'a'.repeat(41), 'x.y']) expect(alamatSah(x), x).toBe(false); expect(alamatSah('nasution')).toBe(true); });
  it('tahapnya: kosong, diminta, antre di orang ketiga, terbuka', () => { expect(tahapMarga(null)).toBe('kosong'); expect(tahapMarga({ peminta: 2, terkumpul: 2, dibuka: null })).toBe('diminta'); expect(tahapMarga({ peminta: 3, terkumpul: 1, dibuka: null })).toBe('antre'); expect(tahapMarga({ peminta: 5, terkumpul: 5, dibuka: '2027-01-01' })).toBe('terbuka'); });
  it('ajakan memuat marga dan tautan', () => { expect(ajakan('Lim', 'https://x/marga/lim', { terkumpul: 3, dibuka: null })).toMatch(/Lim.*sudah 3.*x\/marga\/lim/); expect(namaDariSlug('karo-karo')).toBe('Karo Karo'); });
});
