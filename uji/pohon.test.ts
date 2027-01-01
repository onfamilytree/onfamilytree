import { describe, expect, it } from 'vitest';
import * as fc from 'fast-check';
import { gambar, kalimatJalur, nomorGenerasi, susun, type DariServer } from '../src/gambar/gambar.ts';
import { garisAtas, jalurKe, rata, susunDatar, susunLangit, turunan } from '../src/gambar/turun.ts';
const o = (id: string, jk: 'L' | 'P', ortu: string[] = [], x: Partial<DariServer> = {}): DariServer => ({ id, nama: id, tersembunyi: false, jk, wafat: false, lahirTahun: null, terverifikasi: false, versi: 1, aku: id === 'Budi', ortu, ...x });
const keluarga = [o('Wenhai', 'L'), o('Deming', 'L', ['Wenhai']), o('Deguang', 'L', ['Wenhai']), o('Hendra', 'L', ['Deming']), o('Lina', 'P'), o('Budi', 'L', ['Lina', 'Hendra']), o('Wei', 'L', ['Deguang']), o('Mei', 'P', ['Wei'])];
describe('gambar pohon (B22, B23)', () => {
  it('ayah dan ibu tidak tertukar walau urutannya terbalik', () => { const t = susun(keluarga, [{ a: 'Hendra', b: 'Lina' }]); expect(t.fam.me.p).toEqual(['Hendra', 'Lina']); expect(t.S.rel('Lina')[0]).toBe('Ibu'); });
  it('jalur ke saudara jauh', () => { const t = susun(keluarga, []), g = gambar(t.S, t.fam, t.pairs, 3, 'me', 'Mei', 124); expect(kalimatJalur(t.S, t.fam, g.jalur!)).toEqual({ rantai: ['Kamu', 'Hendra', 'Deming', 'Wenhai', 'Deguang', 'Wei', 'Mei'], kalimat: 'Kakek kalian bersaudara. Jaraknya 6 langkah lewat Wenhai.' }); expect(g.emas).not.toBe(''); });
  it('leluhur langsung tidak disebut lewat dirinya sendiri', () => { const t = susun(keluarga, []); expect(kalimatJalur(t.S, t.fam, gambar(t.S, t.fam, t.pairs, 3, 'me', 'Deming', 124).jalur!).kalimat).toBe('Jaraknya 2 langkah.'); });
  it('satu nomor generasi dari batu nisan mengisi keturunan, leluhur, dan cabang lain', () => { const t = susun(keluarga.map((x) => (x.id === 'Deming' ? { ...x, generasiKe: 23 } : x)), []); expect(nomorGenerasi(t.fam)).toEqual({ Wenhai: 22, Deming: 23, Deguang: 23, Hendra: 24, me: 25, Wei: 24, Mei: 25 }); const s = susun(keluarga.map((x) => (x.id === 'Hendra' ? { ...x, generasiKe: 2 } : x)), []); expect(nomorGenerasi(s.fam)).toEqual({ Deming: 1, Hendra: 2, me: 3 }); });
  it('naik satu generasi membuka cabang baru', () => { const t = susun(keluarga, []); expect(Object.keys(gambar(t.S, t.fam, t.pairs, 2, 'me', '', 124).at)).not.toContain('Mei'); expect(Object.keys(gambar(t.S, t.fam, t.pairs, 3, 'me', '', 124).at)).toContain('Mei'); });
  it('tidak ada dua orang di tempat yang sama, untuk pohon acak', () => fc.assert(fc.property(fc.array(fc.tuple(fc.nat(), fc.nat(), fc.boolean()), { minLength: 1, maxLength: 60 }), (acak) => {
    const L: DariServer[] = [o('Budi', 'L', ['a', 'b']), o('a', 'L'), o('b', 'P')], N: { a: string; b: string }[] = []; acak.forEach(([i, j, laki], n) => { const id = 'n' + n, x = L[i % L.length]; if (j % 3 === 0 && x.ortu.length < 2 && x.id !== 'Budi') { x.ortu = [...x.ortu, id]; L.push(o(id, laki ? 'L' : 'P')); } else if (j % 7 === 0) { L.push(o(id, laki ? 'L' : 'P')); N.push({ a: x.id, b: id }); } else L.push(o(id, laki ? 'L' : 'P', [x.id])); });
    const t = susun(L, N), at = Object.values(gambar(t.S, t.fam, t.pairs, 12, 'me', '', 124).at); for (let i = 0; i < at.length; i++) for (let k = i + 1; k < at.length; k++) if (at[i][2] === at[k][2] && Math.abs(at[i][0] - at[k][0]) < 120) return false; return true;
  }), { numRuns: 400 }));
});

describe('bagan mendatar dan langit keluarga (B31)', () => {
  it('jalur dan garis atas, termasuk lewat ibu dan lewat pasangan', () => { const t = susun([...keluarga, o('Rita', 'P'), o('Hasan', 'L'), { ...o('Lina', 'P', ['Hasan']) }].filter((x, i, L) => L.findLastIndex((y) => y.id === x.id) === i), [{ a: 'Deguang', b: 'Rita' }]); expect(garisAtas(t.S, t.fam, 'me', new Set()).map((x) => x.id)).toEqual(['me', 'Hendra', 'Deming', 'Wenhai']); expect(garisAtas(t.S, t.fam, 'me', new Set(['me'])).map((x) => x.id)).toEqual(['me', 'Lina', 'Hasan']); expect(jalurKe(t.S, 'me', 'Rita')).toEqual({ atas: ['me', 'Hendra', 'Deming', 'Wenhai'], turun: ['Wenhai', 'Deguang'] }); expect(rata(turunan(t.S, 'Wenhai')).map((x) => [x.id, x.pas.join()])).toEqual([['Wenhai', ''], ['Deming', ''], ['Hendra', 'Lina'], ['me', ''], ['Deguang', 'Rita'], ['Wei', ''], ['Mei', '']]); });
  it('setiap orang muncul sekali dan tidak bertumpuk, untuk keluarga acak', () => fc.assert(fc.property(fc.array(fc.tuple(fc.nat(), fc.nat(), fc.boolean()), { minLength: 1, maxLength: 70 }), (acak) => {
    const L: DariServer[] = [o('Budi', 'L')], N: { a: string; b: string }[] = []; acak.forEach(([i, j, laki], n) => { const id = 'n' + n, x = L[i % L.length]; L.push(j % 5 === 0 ? o(id, laki ? 'L' : 'P') : o(id, laki ? 'L' : 'P', [x.id], j % 2 ? { latin: 'Zhang' } : {})); if (j % 5 === 0) N.push({ a: x.id, b: id }); });
    const t = susun(L, N), T = turunan(t.S, 'me'), S = rata(T), semua = S.flatMap((x) => [x.id, ...x.pas]); if (new Set(semua).size !== semua.length) return false;
    const D = susunDatar(T, t.fam, new Set(['me'])), A = S.map((x) => ({ d: x.d, y: D.at[x.id][1], h: 24 + x.pas.length * 24 })); for (const a of A) for (const b of A) if (a !== b && a.d === b.d && a.y <= b.y && a.y + a.h > b.y) return false;
    const G = susunLangit(T, t.fam); return S.every((x) => { const [u, v] = G.at[x.id]; return Number.isFinite(u + v) && u >= G.batas[0] && u <= G.batas[2] && v >= G.batas[1] && v <= G.batas[3]; });
  }), { numRuns: 300 }));
});
