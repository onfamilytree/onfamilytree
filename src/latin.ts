import { pinyin } from 'pinyin-pro';
import { bacaNamaLain } from './aturan/nama.ts';
/** Pustakanya mengenal bacaan marga hanya untuk aksara sederhana. */
const MARGA: Record<string, string> = { 單: '单', 區: '区', 紀: '纪' };
/** Cara baca Latin dari aksara Han, satu suku kata per aksara. Kosong kalau tidak ada aksara Han. */
export const bacaLatin = (nama?: string | null): string => { const han = (nama ?? '').replace(/[^\p{Script=Han}]/gu, ''); return han && pinyin(han.length > 2 ? (MARGA[han[0]] ?? han[0]) + han.slice(1) : han, { toneType: 'none', type: 'array', surname: han.length > 2 ? 'head' : 'off' }).map((x) => x[0].toUpperCase() + x.slice(1)).join(' '); };
/** Dari nama utamanya, atau dari nama Mandarinnya kalau nama utamanya sudah Latin. */
export const latinOrang = (nama: string | null, namaLain: string | null): string | null => bacaLatin(nama) || bacaLatin(bacaNamaLain(namaLain).find((n) => n.jenis === 'mandarin')?.nama) || null;
