import { BAHASA, type Bahasa } from '../../../src/bahasa.ts';
import { kamusUntuk } from '../../../src/kamus/muat.ts';
export async function GET(_: Request, { params }: { params: Promise<{ kode: string }> }) { const { kode } = await params; return BAHASA.some(([k]) => k === kode) ? Response.json(kamusUntuk(kode as Bahasa), { headers: { 'cache-control': 'public, max-age=300' } }) : new Response('Tidak ada', { status: 404 }); }
