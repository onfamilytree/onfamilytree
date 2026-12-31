/** Bahasa situs. Menambah bahasa: tambahkan di sini, lalu satu kolom di src/kamus/kamus.json. */
export const BAHASA = [['id', 'Bahasa Indonesia'], ['en', 'English'], ['zh', '中文'], ['de', 'Deutsch'], ['ja', '日本語'], ['ar', 'العربية']] as const;
export type Bahasa = (typeof BAHASA)[number][0];
export const LOKAL: Record<Bahasa, string> = { id: 'id-ID', en: 'en-GB', zh: 'zh-CN', de: 'de-DE', ja: 'ja-JP', ar: 'ar' };
export const arah = (b: Bahasa) => (b === 'ar' ? 'rtl' : 'ltr');
const kenal = (x?: string | null): Bahasa | undefined => BAHASA.find(([k]) => k === x)?.[0];
/** Pilihan pengunjung lebih dulu. Kalau belum memilih, ikut bahasa perambannya. Peramban yang juga memuat bahasa Indonesia mendapat bahasa Indonesia. */
export function pilihBahasa(kuki?: string | null, terima?: string | null): Bahasa {
  const ada = kenal(kuki); if (ada) return ada; const L = (terima ?? '').split(',').map((x) => kenal(x.trim().slice(0, 2).toLowerCase())).filter((x) => x !== undefined);
  return L.includes('id') ? 'id' : L[0] ?? 'id';
}
/** Banyak HP di Indonesia memakai bahasa Inggris. Zona waktunya dipakai selama orangnya belum memilih bahasa. */
export const ZONA_INDONESIA = /^Asia\/(Jakarta|Pontianak|Makassar|Jayapura|Ujung_Pandang)$/;
export type Kamus = Record<string, string>;
const isiKe = (s: string, isi: unknown[]) => (isi.length ? s.replace(/\{(\d)\}/g, (_, n) => String(isi[+n] ?? '')) : s);
/** Kalimat yang ditulis di kode. {0}, {1}, dan seterusnya diisi berurutan. */
export const kata = (k: Kamus, s: string, ...isi: unknown[]) => isiKe(k[s] ?? s, isi);
const pola = new WeakMap<Kamus, [RegExp, string][]>();
/** Kalimat jadi dari server: dicari yang sama persis, lalu dicocokkan dengan pola berisi {0}. */
export function kataServer(k: Kamus, s: string): string {
  if (k[s]) return k[s];
  let P = pola.get(k); if (!P) { P = Object.entries(k).filter(([a]) => /\{\d\}/.test(a) && a.replace(/\{\d\}/g, '').replace(/[^\p{L}]/gu, '').length > 3).sort(([a], [b]) => b.length - a.length).map(([a, b]) => [new RegExp('^' + a.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\d\}/g, '(.+?)') + '$', 's'), b]); pola.set(k, P); }
  for (const [r, b] of P) { const m = r.exec(s); if (m) return isiKe(b, m.slice(1)); }
  return s;
}
