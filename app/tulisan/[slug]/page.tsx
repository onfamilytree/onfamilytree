import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Kaki from '../../kaki';
import Kembali from '../../kembali';
import { kolamPublik } from '../../../src/db.ts';
import { satuTulisan } from '../../../src/layanan/isi.ts';
export const dynamic = 'force-dynamic';
type P = { params: Promise<{ slug: string }> };
const ambil = async (p: P) => { const t = await satuTulisan(kolamPublik(), (await p.params).slug); if (!t) notFound(); return t; };
export async function generateMetadata(p: P): Promise<Metadata> { const t = await ambil(p), description = t.ringkas || t.isi.slice(0, 150); return { title: t.judul, description, openGraph: { title: t.judul, description, images: ['/sampul.jpg'] } }; }
/** Baris yang diawali "## " menjadi judul bagian. Selain itu teks biasa, jadi tidak ada HTML yang bisa disisipkan. */
export default async function HalamanTulisan(p: P) {
  const t = await ambil(p);
  return <><header><Kembali /><a className="merek" href="/">OnFamilyTree</a></header><main className="bacaan"><p className="alamat"><a href="/tulisan">{t.kategori}</a></p><h1>{t.judul}</h1>{t.isi.split(/\r?\n\s*\r?\n/).map((x, i) => (x.startsWith('## ') ? <h2 key={i}>{x.slice(3)}</h2> : <p key={i} style={{ whiteSpace: 'pre-line' }}>{x}</p>))}<h2>Sumber</h2>{t.sumber.split(/\r?\n/).filter((x) => x.trim()).map((x, i) => <p key={i} className="redup tautan">{/^https:\/\/\S+$/.test(x.trim()) ? <a href={x.trim()} rel="noreferrer nofollow">{x.trim()}</a> : x}</p>)}<p className="redup kecil">{t.pemeriksa ? `Diperiksa oleh ${t.pemeriksa}. ` : 'Belum diperiksa orang lain. '}Terakhir diubah {t.diubah.toLocaleDateString('id-ID', { dateStyle: 'long', timeZone: 'Asia/Jakarta' })}.</p><Kaki /></main></>;
}
