/** Bahasa situs. Menambah bahasa: tambahkan di sini, lalu satu kolom di src/kamus/kamus.json. */
export const BAHASA = [['id', 'Bahasa Indonesia'], ['en', 'English'], ['zh', '中文'], ['de', 'Deutsch'], ['ja', '日本語'], ['ar', 'العربية']] as const;
export type Bahasa = (typeof BAHASA)[number][0];
export const LOKAL: Record<Bahasa, string> = { id: 'id-ID', en: 'en-GB', zh: 'zh-CN', de: 'de-DE', ja: 'ja-JP', ar: 'ar' };
export const arah = (b: Bahasa) => (b === 'ar' ? 'rtl' : 'ltr');
const kenal = (x?: string | null): Bahasa | undefined => BAHASA.find(([k]) => k === x)?.[0];
/** Zona waktu di HP atau komputernya menunjukkan negaranya, tanpa melacak alamat internet. */
export const ZONA_INDONESIA = /^Asia\/(Jakarta|Pontianak|Makassar|Jayapura|Ujung_Pandang)$/;
const ZONA: [RegExp, Bahasa][] = [[/^Europe\/(Berlin|Busingen|Vienna|Zurich|Vaduz)$/, 'de'], [/^Asia\/Tokyo$/, 'ja'], [/^Asia\/(Shanghai|Urumqi|Chongqing|Hong_Kong|Macau|Taipei)$/, 'zh'],
  [/^(Asia\/(Riyadh|Dubai|Qatar|Kuwait|Bahrain|Muscat|Aden|Baghdad|Amman|Damascus|Beirut|Gaza|Hebron)|Africa\/(Cairo|Tripoli|Tunis|Algiers|Casablanca|Khartoum))$/, 'ar']];
/**
 * Urutannya: 1. bahasa yang dipilih sendiri. 2. Di Indonesia selalu bahasa Indonesia, karena banyak HP di sini memakai bahasa Inggris.
 * 3. Bahasa HP atau perambannya. 4. Kalau bahasanya belum ada di sini, bahasa negara tempatnya berada. 5. Inggris.
 * Kunjungan pertama belum membawa zona waktu, jadi peramban yang memuat bahasa Indonesia dianggap di Indonesia. Setelah itu dibetulkan di app/bahasa.tsx.
 */
export function pilihBahasa(kuki?: string | null, terima?: string | null, zona?: string | null): Bahasa {
  const ada = kenal(kuki); if (ada) return ada; if (zona && ZONA_INDONESIA.test(zona)) return 'id';
  const isi = (terima ?? '').split(',').map((x) => x.trim().slice(0, 2).toLowerCase()).filter(Boolean), L = isi.map(kenal).filter((x) => x !== undefined);
  if (!isi.length && !zona) return 'id'; if (!zona && L.includes('id')) return 'id';
  return L[0] ?? ZONA.find(([r]) => r.test(zona ?? ''))?.[1] ?? 'en';
}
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
