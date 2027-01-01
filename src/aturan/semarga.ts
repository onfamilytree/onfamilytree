import { kunciKota } from './kota.ts';
import { sederhana } from './huruf.ts';
import { ambilHan, bandingMarga } from './marga.ts';
import { bacaNamaLain } from './nama.ts';
/** Orang wafat yang dibandingkan antara dua keluarga semarga. */
export type Wafat = { id: string; nama: string; nama_lain: string | null; aksara: string | null; lahir_tahun: number | null; wafat_tahun: number | null };
export type Petunjuk = { jenis: 'nama'; kita: string; mereka: string; nama: string; tahun: boolean } | { jenis: 'kampung' | 'generasi'; isi: string };
const latin = (x: string) => x.replace(/\p{Script=Han}+/gu, ' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
/** Nama Han dibandingkan tanpa huruf marganya. Nama Latin satu kata, seperti Ali, terlalu umum kalau berdiri sendiri. */
export function kunciNama(o: Wafat, huruf: string): { kunci: string; umum: boolean }[] {
  const m = sederhana(huruf), L = [o.nama, o.aksara ?? '', ...bacaNamaLain(o.nama_lain).map((n) => n.nama)], h = new Map<string, boolean>();
  for (const x of L) { let a = sederhana(ambilHan(x)); if (m && a.startsWith(m)) a = a.slice(m.length); a = a.replace(/公$/, ''); if ([...a].length >= 2) h.set(a, false); const b = latin(x); if (b.length >= 3) h.set(b, b.split(' ').length < 2); }
  return [...h].map(([kunci, umum]) => ({ kunci, umum }));
}
const dekat = (a: number | null, b: number | null) => (a && b ? Math.abs(a - b) : null);
/** Potongan huruf generasi terpanjang yang sama. Tiga huruf berurutan jarang kebetulan. */
export function potonganSama(a: string, b: string): string { const A = [...ambilSemuaHan(a)], B = [...ambilSemuaHan(b)]; let r = ''; for (let i = 0; i < A.length; i++) for (let j = 0; j < B.length; j++) { let n = 0; while (i + n < A.length && j + n < B.length && sederhana(A[i + n]) === sederhana(B[j + n])) n++; if (n > [...r].length) r = A.slice(i, i + n).join(''); } return [...r].length >= 3 ? r : ''; }
const ambilSemuaHan = (x: string) => (x.match(/\p{Script=Han}/gu) ?? []).join('');
type Sisi = { huruf: string; kampung: string | null; generasi: string | null; wafat: Wafat[] };
/** G18: hanya petunjuk. Situs tidak pernah menyatukan pohon sendiri. */
export function petunjuk(kita: Sisi, mereka: Sisi): { isi: Petunjuk[]; kuat: boolean } {
  const isi: Petunjuk[] = [], peta = new Map<string, { o: Wafat; umum: boolean }[]>(), sudah = new Set<string>();
  for (const o of mereka.wafat) for (const { kunci, umum } of kunciNama(o, mereka.huruf)) peta.set(kunci, [...(peta.get(kunci) ?? []), { o, umum }]);
  for (const o of kita.wafat) for (const { kunci } of kunciNama(o, kita.huruf)) for (const { o: z, umum } of peta.get(kunci) ?? []) {
    const l = dekat(o.lahir_tahun, z.lahir_tahun), w = dekat(o.wafat_tahun, z.wafat_tahun), cocok = [l, w].filter((x) => x !== null), tahun = cocok.length > 0 && cocok.every((x) => x! <= 2);
    if (cocok.some((x) => x! > 5) || (umum && !tahun) || sudah.has(o.id + z.id)) continue; sudah.add(o.id + z.id); isi.push({ jenis: 'nama', kita: o.id, mereka: z.id, nama: o.nama === z.nama ? o.nama : `${o.nama} / ${z.nama}`, tahun });
  }
  isi.sort((a, b) => Number(b.jenis === 'nama' && b.tahun) - Number(a.jenis === 'nama' && a.tahun)); isi.splice(6);
  const nama = isi.length > 0, k = (x: string | null) => sederhana(kunciKota(x ?? '')), kampung = !!k(kita.kampung) && k(kita.kampung) === k(mereka.kampung), g = potonganSama(kita.generasi ?? '', mereka.generasi ?? '');
  if (kampung) isi.push({ jenis: 'kampung', isi: mereka.kampung! }); if (g) isi.push({ jenis: 'generasi', isi: g });
  return { isi, kuat: nama || (kampung && !!g) };
}
export type Orangtua = { id: string; jk: string | null; marga: string | null };
/** Marga diikuti dari orang tua yang semarga. Kalau marganya belum ditulis, ikut ayah, atau ibu untuk garis ibu seperti Minangkabau. */
export function penerusKeAtas(ortu: Orangtua[], marga: string, ibu: boolean): Orangtua | undefined { const s = ortu.filter((o) => o.marga && bandingMarga(o.marga, marga) !== 'beda'); if (s.length) return s.find((o) => o.jk === (ibu ? 'P' : 'L')) ?? s[0]; const o = ortu.find((x) => x.jk === (ibu ? 'P' : 'L')); return o && !o.marga ? o : undefined; }
