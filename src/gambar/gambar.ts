import { Rumpun, Silsilah, type Keluarga, type S } from './silsilah.js';
import { pendamping } from '../aturan/nama';
export type DariServer = { id: string; nama: string | null; panggilan?: string | null; tersembunyi: boolean; jk: 'L' | 'P' | null; wafat: boolean; lahirTahun: number | null; terverifikasi: boolean; versi: number; aku: boolean; ortu: string[]; gelar?: string | null; namaLain?: string | null; aksara?: string | null; latin?: string | null; generasiKe?: number | null; punyaAkun?: boolean; foto?: string | null };
export const BELUM = 'Belum ditampilkan';
/** Mengubah jawaban server menjadi bentuk yang dipakai penyusun pohon. Diri sendiri selalu bernama "me". */
export function susun(orang: DariServer[], pasangan: { a: string; b: string }[], otomatis = true): { fam: Keluarga; pairs: string[][]; S: S; asli: (k: string) => string; kunci: (id: string) => string } {
  const aku = orang.find((o) => o.aku)?.id ?? '', kunci = (id: string) => (id === aku ? 'me' : id), jk = new Map(orang.map((o) => [o.id, o.jk])), fam: Keluarga = {};
  for (const o of orang) {
    const ayah = o.ortu.find((x) => jk.get(x) === 'L'), ibu = o.ortu.find((x) => jk.get(x) === 'P'), sisa = o.ortu.filter((x) => x !== ayah && x !== ibu);
    fam[kunci(o.id)] = { n: o.nama ?? o.panggilan ?? (o.tersembunyi ? BELUM : ''), g: o.jk ?? '', d: o.wafat, h: o.tersembunyi, lahir: o.lahirTahun, v: o.versi, sah: o.terverifikasi, akun: o.punyaAkun, foto: o.foto, gen: o.generasiKe, dua: pendamping(o, otomatis), lain: [o.gelar, o.aksara, o.latin, o.namaLain?.replace(/^\w+\|/gm, '')].filter(Boolean).join(' '), p: [ayah ?? sisa.shift() ?? '', ibu ?? sisa.shift() ?? ''].map((x) => (x ? kunci(x) : '')) };
  }
  const pairs = pasangan.map((p) => [kunci(p.a), kunci(p.b)]);
  return { fam, pairs, S: Silsilah(fam, pairs), asli: (k) => (k === 'me' ? aku : k), kunci };
}
export const TINGGI = 158;
export function gambar(S: S, fam: Keluarga, pairs: string[][], naik: number, akar: string, pilih: string, U: number) {
  const mentah = Rumpun(S, fam, naik, akar), kiri = Math.min(...mentah.map((a) => a[1])), r0 = Math.min(...mentah.map((a) => a[2])), at: Record<string, [number, number, number]> = {};
  for (const [id, x, r] of mentah) at[id] = [Math.round((x - kiri + 0.5) * U), 24 + (r - r0) * TINGGI, r];
  const baris: Record<number, number[]> = {}; for (const [x, , r] of Object.values(at)) (baris[r] ??= []).push(x);
  const lega = (a: string, b: string) => { if (at[a][2] !== at[b][2]) return false; const l = Math.min(at[a][0], at[b][0]), h = Math.max(at[a][0], at[b][0]); return !baris[at[a][2]].some((x) => x > l && x < h); };
  const kel: Record<string, { ps: string[]; ks: string[]; hub: number[]; y: number }> = {}, jalan: Record<number, [number, number, number][]> = {}, garis: string[] = [], emas: string[] = [], nikah: string[] = [];
  for (const k of Object.keys(at)) { const ps = S.par(k).filter((x) => at[x]); if (ps.length) (kel[ps.join('|')] ??= { ps, ks: [], hub: [], y: 0 }).ks.push(k); }
  for (const f of Object.values(kel)) {
    const [a, b] = f.ps; f.hub = b && lega(a, b) ? [(at[a][0] + at[b][0]) / 2] : f.ps.map((x) => at[x][0]);
    const xs = [...f.hub, ...f.ks.map((k) => at[k][0])], x1 = Math.min(...xs), x2 = Math.max(...xs), T = (jalan[at[a][2]] ??= []), y = at[a][1]; let n = 0;
    if (x2 > x1) { while (T.some((t) => t[0] === n && t[1] < x2 + 10 && t[2] > x1 - 10)) n++; T.push([n, x1, x2]); }
    f.y = y + 108 + n * 9;
    if (b && lega(a, b)) nikah.push(`M${at[a][0]} ${y}H${at[b][0]}`);
    for (const x of f.hub) garis.push(`M${x} ${y}V${f.y}`);
    if (x2 > x1) garis.push(`M${x1} ${f.y}H${x2}`);
    for (const k of f.ks) garis.push(`M${at[k][0]} ${f.y}V${at[k][1]}`);
  }
  for (const [a, b] of pairs) if (at[a] && at[b] && !kel[a + '|' + b] && !kel[b + '|' + a] && lega(a, b)) nikah.push(`M${at[a][0]} ${at[a][1]}H${at[b][0]}`);
  const J = pilih && pilih !== 'me' && S.has(pilih) ? S.jauh(pilih) : null;
  const langkah = (anak: string, ortu: string) => { const f = Object.values(kel).find((x) => x.ks.includes(anak) && x.ps.includes(ortu)); if (f) emas.push(`M${at[anak][0]} ${at[anak][1]}V${f.y}H${f.hub.length === 1 ? f.hub[0] : at[ortu][0]}V${at[ortu][1]}H${at[ortu][0]}`); };
  J?.path.slice(1).forEach((x, i) => { const w = J.path[i]; if (at[w] && at[x]) S.par(w).includes(x) ? langkah(w, x) : langkah(x, w); });
  return { at, jalur: J, garis: garis.join(''), nikah: nikah.join(''), emas: emas.join(''), lebar: (Math.max(...mentah.map((a) => a[1])) - kiri + 1) * U, tinggi: (Math.max(...mentah.map((a) => a[2])) - r0 + 1) * TINGGI - 30 };
}
export function kalimatJalur(S: S, fam: Keluarga, J: NonNullable<ReturnType<S['jauh']>>) {
  const n = J.a + J.b, laki = [J.path[J.a - 1], J.path[J.a + 1]].every((x) => x && fam[x]?.g === 'L'), awal = J.a === 3 && J.b === 3 ? (laki ? 'Kakek kalian bersaudara. ' : 'Kakek nenek kalian bersaudara. ') : J.a === 4 && J.b === 4 ? 'Buyut kalian bersaudara. ' : '';
  return { rantai: J.path.filter(S.has).map((k) => (k === 'me' ? 'Kamu' : fam[k].n)), kalimat: `${awal}Jaraknya ${n} langkah${J.a && J.b && S.has(J.via) && fam[J.via].n !== BELUM ? ' lewat ' + fam[J.via].n : ''}.` };
}
export const tertinggi = (S: S, id: string, n = 0): number => Math.max(n, ...S.par(id).map((x) => tertinggi(S, x, S.has(x) ? n + 1 : n)));
/** B12: nomor generasi dihitung dari orang yang nomornya diisi, misalnya dari batu nisan, ke keturunannya dan ke garis ayah di atasnya. */
export function nomorGenerasi(fam: Keluarga): Record<string, number> {
  const hasil: Record<string, number> = {}, atas: Record<string, number> = {}, jalan = (id: string, lihat: Set<string>): number => { const o = fam[id]; if (!o || lihat.has(id)) return 0; if (o.gen ?? atas[id]) return (o.gen ?? atas[id])!; if (hasil[id]) return hasil[id]; lihat.add(id); const n = o.p.filter(Boolean).map((x) => jalan(x, lihat)).find((x) => x > 0) ?? 0; return n ? n + 1 : 0; };
  for (const id of Object.keys(fam)) { let n = jalan(id, new Set()), x = id; while (n > 1 && (x = fam[x].p[0]) && fam[x] && !fam[x].gen && !atas[x] && !jalan(x, new Set())) atas[x] = --n; }
  for (const id of Object.keys(fam)) { const n = jalan(id, new Set()); if (n) hasil[id] = n; } return hasil;
}
