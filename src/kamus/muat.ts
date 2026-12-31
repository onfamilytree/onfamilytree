import isi from './kamus.json' with { type: 'json' };
import type { Bahasa, Kamus } from '../bahasa.ts';
const URUT: Exclude<Bahasa, 'id'>[] = ['en', 'zh', 'de', 'ja', 'ar'], jadi = new Map<Bahasa, Kamus>();
/** Bagian yang belum diterjemahkan tampil dalam bahasa Inggris (M6). */
export function kamusUntuk(b: Bahasa): Kamus {
  if (b === 'id') return {}; const ada = jadi.get(b); if (ada) return ada; { const n = URUT.indexOf(b); const k: Kamus = Object.fromEntries(Object.entries(isi as Record<string, string[]>).map(([a, x]) => [a, x[n] || x[0]]).filter(([, x]) => x)); jadi.set(b, k); return k; }
}
