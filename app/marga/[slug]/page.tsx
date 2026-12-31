import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Kembali from '../../kembali';
import Kaki from '../../kaki';
import { kolamPublik } from '../../../src/db.ts';
import { alamatMarga, halamanMarga } from '../../../src/layanan/marga.ts';
import { ajakan, alamatSah, PEMBUKA_MARGA } from '../../../src/aturan/marga.ts';
import { ceritaTayang } from '../../../src/layanan/cerita.ts';
import Bagikan from './bagikan';
export const dynamic = 'force-dynamic';
type P = { params: Promise<{ slug: string }> };
const ambil = async (p: P) => { const { slug } = await p.params; if (!alamatSah(slug)) notFound(); return { slug, m: await halamanMarga(kolamPublik(), slug) }; };
export async function generateMetadata(p: P): Promise<Metadata> {
  const { slug, m } = await ambil(p), title = `Marga ${m.nama} di OnFamilyTree`, description = m.tahap === 'terbuka' ? `Silsilah keluarga ${m.nama}, dicatat dan diakui keluarganya sendiri.` : `Halaman marga ${m.nama} terbuka setelah ${PEMBUKA_MARGA} orang dari satu keluarga dekat ikut. Sekarang ${m.terkumpul} dari ${PEMBUKA_MARGA}.`;
  return { title, description, robots: m.tahap === 'terbuka' ? undefined : { index: false }, openGraph: { title, description, url: alamatMarga(slug), images: ['/sampul.jpg'] } };
}
export default async function HalamanMarga(p: P) {
  const { slug, m } = await ambil(p), cerita = m.tahap === 'terbuka' ? await ceritaTayang(kolamPublik(), slug) : [], situs = process.env.SITUS_URL ?? '', tautan = `${situs}/marga/${slug}`, kurang = PEMBUKA_MARGA - m.terkumpul, mulai = `${situs}/?marga=${slug}`, alamat = alamatMarga(slug).replace(/^https?:\/\//, ''), uji = !!process.env.EMAIL_UJI?.trim();
  return <><header><Kembali depan={situs || '/'} /><a className="merek" href={situs || '/'}>OnFamilyTree</a><a href={mulai}>Masuk</a></header><main className="luas marga">
    <p className="alamat">{alamat}</p><h1>Marga {m.nama}</h1>
    {m.tahap === 'terbuka' ? <><p className="redup">Dibuka oleh {PEMBUKA_MARGA} orang dari satu keluarga. Angka dibulatkan, dan nama orang yang masih hidup tidak tampil di sini.</p>
      <dl className="angka"><div><dt>Terdaftar</dt><dd>{m.terdaftar}</dd></div><div><dt>Terverifikasi</dt><dd>{m.terverifikasi}</dd></div></dl>
      <section><h2>Cerita leluhur</h2>{cerita.map((c) => <article key={c.id}><h3><a href={`${alamatMarga(slug)}/cerita/${c.id}`}>{c.judul}</a></h3><p>{c.isi.length > 220 ? c.isi.slice(0, 220).replace(/\s+\S*$/, '') + '…' : c.isi}</p></article>)}{!cerita.length && <p className="redup">Belum ada cerita. Yang sudah ikut di marga ini bisa menulisnya setelah masuk.</p>}</section>
      {!!m.kota.length && <section><h2>Tinggal di</h2><ul>{m.kota.map((k) => <li key={k.kota}><span>{k.kota}</span><span className="redup">{k.teks}</span></li>)}</ul></section>}
      {!!m.sambung.length && <section><h2>Tersambung lewat pernikahan</h2><p>{m.sambung.map((s, i) => <span key={s.slug}>{i ? ', ' : ''}<a href={alamatMarga(s.slug)}>{s.nama}</a></span>)}</p></section>}
      <section className="kartu penting"><h2>Kamu {m.nama}?</h2><p>Tulis tiga nama: kamu, ayahmu, dan ibumu.</p><div><a className="tombol utama" href={mulai}>Catat keluargaku</a></div></section></>
    : <><p className="besarkan">{m.tahap === 'kosong' ? 'Belum ada yang memulai. Mungkin kamu orangnya.' : m.tahap === 'antre' ? `Masuk daftar tunggu. Kurang ${kurang} orang lagi dari satu keluarga.` : `Sudah ada yang memulai. Kurang ${kurang} orang lagi dari satu keluarga.`}</p>
      <div className="lima" role="img" aria-label={`${m.terkumpul} dari ${PEMBUKA_MARGA} orang`}>{Array.from({ length: PEMBUKA_MARGA }, (_, i) => <i key={i} className={i < m.terkumpul ? 'isi' : ''} />)}</div>
      <p><b>{m.terkumpul} dari {PEMBUKA_MARGA}</b> orang dari satu keluarga dekat{m.peminta > m.terkumpul ? `. Seluruhnya ada ${m.peminta} orang yang menunggu halaman ini` : ''}.</p>
      <section className="kartu penting"><h2>Kamu {m.nama}?</h2><p>Halaman ini terbuka sendiri setelah {PEMBUKA_MARGA} orang ikut dari akunnya masing-masing. Yang dihitung orang tua, anak, saudara, paman, bibi, dan sepupu. Ibu yang marganya berbeda juga dihitung.</p><div><a className="tombol utama" href={mulai}>{m.tahap === 'kosong' ? 'Mulai marga ini' : 'Ikut membuka'}</a></div>{uji && <p className="redup kecil">Masih masa uji. Baru email yang sudah didaftarkan yang bisa masuk.</p>}</section></>}
    <section><h2>Punya teman bermarga {m.nama}?</h2><p>Kirim halaman ini. Dia yang mengajak keluarganya.</p><Bagikan teks={ajakan(m.nama, tautan, m.tahap === 'kosong' ? null : { terkumpul: m.terkumpul, dibuka: m.tahap === 'terbuka' })} /></section>
  <Kaki situs={process.env.SITUS_URL ?? ''} /></main></>;
}
