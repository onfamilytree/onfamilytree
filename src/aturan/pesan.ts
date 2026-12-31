/** Pemeriksaan isi pesan. Semuanya berjalan di perangkat, isi pesan tidak pernah dikirim ke server (K4). */
const SITUS = /(?:https?:\/\/|www\.)[^\s<>"']+|\b(?:[a-z0-9-]+\.)+(?:com|net|org|id|io|me|co|app|xyz|info|site|online|shop|store|link|click|live|top|ly|gg|ru|cn|vip|club|dev|ai|to)\b(?:\/[^\s<>"']*)?/gi;
export const tautanDi = (x: string) => [...x.matchAll(SITUS)].map((m) => ({ teks: m[0], mulai: m.index }));
export const adaTautan = (x: string) => tautanDi(x.replace(/\s*(?:\(dot\)|\[dot\]|\(titik\)|\[titik\])\s*/gi, '.')).length > 0;
const UANG = /\b(otp|kode (?:verifikasi|rahasia)|transfer(?:kan|in)?|no(?:mor)? ?rek(?:ening)?|rekening|investasi|trading|kripto|crypto|bitcoin|usdt|deposit|pinjam(?:i|kan)?|pinjaman|top ?up|pulsa|gift ?card|wire|bank account|money|invest(?:ment)?|western union|ongkir|bea cukai|dana darurat|kirim(?:kan|in)? uang)\b|转账|汇款|投资|银行卡|验证码|überweis|geld|konto|振込|送金|投資|口座|暗証|تحويل|استثمار|حساب بنكي|رمز التحقق/i;
export const mencurigakan = (x: string) => UANG.test(x);
export const HARI_TANPA_TAUTAN = 7;
/** K2 dan K8: selama 7 hari pertama di chat jodoh, tautan tidak dikirim dan tidak ditampilkan. */
export const tautanDitahan = (jenis: 'saudara' | 'jodoh', sejak: string | Date, waktu: string | Date | number = Date.now()) => jenis === 'jodoh' && +new Date(waktu) - +new Date(sejak) < HARI_TANPA_TAUTAN * 864e5;
/** Kode pemulihan: 32 bita ditulis dengan huruf dan angka yang tidak mirip satu sama lain. */
const ABJAD = '023456789ABCDEFGHJKMNPQRSTUVWXYZ';
export function tulisKode(b: Uint8Array): string { let n = 0, v = 0, h = ''; for (const x of b) { v = (v << 8) | x; n += 8; while (n >= 5) { h += ABJAD[(v >>> (n - 5)) & 31]; n -= 5; } v &= (1 << n) - 1; } if (n) h += ABJAD[(v << (5 - n)) & 31]; return h.match(/.{1,4}/g)!.join('-'); }
export function bacaKode(x: string): Uint8Array | null { const s = x.toUpperCase().replace(/[^0-9A-Z]/g, ''); if (s.length !== 52) return null; const h: number[] = []; let n = 0, v = 0; for (const c of s) { const i = ABJAD.indexOf(c); if (i < 0) return null; v = (v << 5) | i; n += 5; if (n >= 8) { h.push((v >>> (n - 8)) & 255); n -= 8; } v &= (1 << n) - 1; } return new Uint8Array(h.slice(0, 32)); }
