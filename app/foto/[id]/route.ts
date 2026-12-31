import { kolamPublik } from '../../../src/db.ts';
import { fotoTayang } from '../../../src/layanan/foto.ts';
export const dynamic = 'force-dynamic';
/** Foto di cerita yang sudah tayang. Memakai akun database publik, jadi foto lain tidak bisa keluar dari sini. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, f = /^[0-9a-f-]{36}$/.test(id) ? await fotoTayang(kolamPublik(), id).catch(() => undefined) : undefined;
  return f ? new Response(new Uint8Array(f), { headers: { 'content-type': 'image/webp', 'cache-control': 'public, max-age=3600' } }) : new Response('Tidak ada', { status: 404 });
}
