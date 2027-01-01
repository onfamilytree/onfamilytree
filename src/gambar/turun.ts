import type { Keluarga, S } from './silsilah.js';
/** `atas`: jalur dari `akar` ke leluhur bersama. `turun`: orang yang cabangnya perlu dibuka supaya orang itu terlihat. Pasangan tanpa hubungan darah dicari lewat pasangannya. */
export function jalurKe(S: S, akar: string, id: string): { atas: string[]; turun: string[] } | null {
  const naik = (a: string) => { const M: Record<string, string[]> = { [a]: [a] }, Q = [a]; while (Q.length) { const x = Q.shift()!; S.par(x).forEach((y) => { if (!M[y]) { M[y] = [...M[x], y]; Q.push(y); } }); } return M; }, A = naik(akar);
  const cari = (a: string) => { const B = naik(a), c = Object.keys(A).filter((k) => B[k]).sort((x, y) => A[x].length + B[x].length - A[y].length - B[y].length)[0]; return c ? { atas: A[c], turun: B[c].slice(1) } : null; };
  const J = cari(id); if (J) return J; for (const m of S.mates(id)) { const K = S.has(m) && cari(m); if (K) return { atas: K.atas, turun: [...K.turun, m] }; } return null;
}
/** Garis ayah dari `akar` ke atas. Orang di `ibu` mengikuti garis ibunya. */
export function garisAtas(S: S, fam: Keluarga, akar: string, ibu: Set<string>): { id: string; dari: string }[] {
  const L = [{ id: akar, dari: '' }], lihat = new Set([akar]);
  for (let x = akar; ;) { const [a, b] = ibu.has(x) ? [fam[x].p[1], fam[x].p[0]] : fam[x].p, y = [a, b].find((k) => k && S.has(k) && !lihat.has(k)); if (!y) return L; L.push({ id: y, dari: x }); lihat.add(y); x = y; }
}
export type Cabang = { id: string; pas: string[]; anak: Cabang[]; d: number; daun: number };
/** Semua keturunan satu orang. Setiap orang hanya muncul sekali, walau sepupu saling menikah. */
export function turunan(S: S, puncak: string): Cabang {
  const lihat = new Set([puncak]), jalan = (id: string, d: number): Cabang => { const pas = S.mates(id).filter((k) => S.has(k) && !lihat.has(k)); pas.forEach((k) => lihat.add(k)); const a = S.kids(id).filter((k) => S.has(k) && !lihat.has(k)); a.forEach((k) => lihat.add(k)); const anak = a.map((k) => jalan(k, d + 1)); return { id, pas, anak, d, daun: anak.reduce((n, k) => n + k.daun, 0) || 1 }; };
  return jalan(puncak, 0);
}
export const rata = (T: Cabang): Cabang[] => [T, ...T.anak.flatMap(rata)];
/** Perkiraan lebar tulisan, supaya garis tidak menimpa nama. */
export const lebarTeks = (x: string, u = 16) => [...x].reduce((n, c) => n + (/[\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff]/.test(c) ? 1 : 0.56), 0) * u;
export const MAKS_NAMA = 230;
/** C: generasi berjajar ke kanan, saudara bersusun ke bawah. */
export function susunDatar(T: Cabang, fam: Keluarga, emas: Set<string>) {
  const semua = rata(T), kolom: number[] = [], x: number[] = [0], nama = (k: string) => Math.min(MAKS_NAMA, lebarTeks(fam[k].n)), lebarnya = (o: Cabang) => Math.max(nama(o.id), lebarTeks(fam[o.id].dua ?? '', 14), ...o.pas.map((k) => lebarTeks('& ' + fam[k].n + ' ' + (fam[k].dua ?? ''), 14))), tinggi = (o: Cabang) => 36 + (fam[o.id].dua ? 20 : 0) + o.pas.length * 24;
  for (const o of semua) kolom[o.d] = Math.max(kolom[o.d] ?? 0, Math.min(MAKS_NAMA + 30, lebarnya(o)) + 18); kolom.forEach((w, i) => { x[i + 1] = x[i] + w + 52; });
  const at: Record<string, [number, number]> = {}, garis: string[] = [], jalurEmas: string[] = []; let y = 14;
  const taruh = (o: Cabang) => { const t = y; at[o.id] = [x[o.d] + 8, t]; o.anak.forEach(taruh); y = Math.max(y, t + tinggi(o)); }; taruh(T); // orang tua sebaris dengan anak pertamanya, jadi leluhurnya selalu terlihat di atas
  for (const o of semua) for (const k of o.anak) { const [a, b] = at[o.id], [c, d] = at[k.id], m = c - 24; (emas.has(o.id) && emas.has(k.id) ? jalurEmas : garis).push(`M${Math.min(a + 20 + nama(o.id), m)} ${b}H${m}V${d}H${c}`); }
  return { at, garis: garis.join(''), emas: jalurEmas.join(''), lebar: x[kolom.length], tinggi: y + 6 };
}
/** D: leluhur di tengah, setiap generasi satu lingkaran. Jari-jarinya melebar kalau satu lingkaran terlalu padat. */
export function susunLangit(T: Cabang, fam: Keluarga) {
  const semua = rata(T), sudut: Record<string, number> = {}, lingkar: Cabang[][] = []; let n = 0;
  const putar = (o: Cabang): number => (sudut[o.id] = o.anak.length ? o.anak.map(putar).reduce((a, b, i, L) => (i === 0 || i === L.length - 1 ? a + b / (L.length === 1 ? 1 : 2) : a), 0) : ((n++ + 0.5) / T.daun) * 2 * Math.PI - Math.PI / 2); putar(T); for (const o of semua) (lingkar[o.d] ??= []).push(o);
  const r = [0]; for (let d = 1; d < lingkar.length; d++) { let butuh = 0; const L = lingkar[d]; if (L.length > 1) L.forEach((o, i) => { const k = L[(i + 1) % L.length], jarak = (sudut[k.id] - sudut[o.id] + 2 * Math.PI) % (2 * Math.PI) || 2 * Math.PI, perlu = ((o.anak.length ? 84 : 26) + (k.anak.length ? 84 : 26)) / 2; butuh = Math.max(butuh, perlu / jarak); }); r[d] = Math.max(r[d - 1] + 96, Math.min(butuh, r[d - 1] + 280)); }
  const teks = (o: Cabang) => [fam[o.id].n, fam[o.id].dua ?? ''].join(' ').trim(), batas = [-70, -40, 70, 50], at: Record<string, [number, number, number]> = {};
  for (const o of semua) { const a = sudut[o.id], R = r[o.d], x = R * Math.cos(a), y = R * Math.sin(a), luar = o.anak.length || !o.d ? 0 : 16 + lebarTeks(teks(o), 15) + o.pas.reduce((w, k) => w + lebarTeks(' & ' + fam[k].n, 15), 0); at[o.id] = [x, y, a]; const u = x + luar * Math.cos(a), v = y + luar * Math.sin(a); batas[0] = Math.min(batas[0], u - 24, x - 60); batas[1] = Math.min(batas[1], v - 24); batas[2] = Math.max(batas[2], u + 24, x + 60); batas[3] = Math.max(batas[3], v + 24, y + 54); }
  return { at, r, batas };
}
