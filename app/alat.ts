import type { FormEvent } from 'react';
export class GalatApi extends Error { status: number; kode?: string; constructor(p: string, s: number, k?: string) { super(p); this.status = s; this.kode = k; } }
export async function api<T = any>(m: string, j: string, isi?: unknown): Promise<T> {
  let r: Response; try { r = await fetch('/api/' + j, { method: m, headers: { 'content-type': 'application/json' }, ...(m === 'GET' ? {} : { body: JSON.stringify(isi ?? {}) }) }); } catch { throw new GalatApi('Koneksi putus. Perubahan belum tersimpan.', 0); }
  const d = await r.json().catch(() => ({})); if (!r.ok) throw new GalatApi(d.pesan ?? 'Kode salah atau sudah kedaluwarsa.', r.status, d.kode); return d;
}
export async function kirimFoto(jalur: string, d: FormData) { let r: Response; try { r = await fetch('/api/' + jalur, { method: 'POST', body: d }); } catch { throw new GalatApi('Koneksi putus. Foto belum terkirim.', 0); } const h = await r.json().catch(() => ({})); if (!r.ok) throw new GalatApi(h.pesan ?? 'Foto tidak bisa dikirim.', r.status, h.kode); return h; }
export const isian = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); return Object.fromEntries([...new FormData(e.currentTarget)].filter(([, v]) => v !== '')) as Record<string, string>; };
export type Jalan = (f: () => Promise<unknown>, selesai?: string) => () => Promise<void>;
