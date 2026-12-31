import sharp from 'sharp';
import type { Klien } from '../db.ts';
import { transaksi } from '../db.ts';
import { Galat, tidakAda } from '../galat.ts';
import { jaga } from './batas.ts';
import { ambil, bolehUbah, ortuDari, saring, type Pelaku } from './pohon.ts';
export const BATAS_FOTO = 5 * 1024 * 1024;
sharp.cache(false); sharp.concurrency(1);
/** Gambar dibaca lalu ditulis ulang. Yang bukan gambar gagal di sini, dan data lokasi dari kamera tidak ikut tersimpan. */
export async function olah(mentah: Buffer, sisi: number, kotak: boolean) {
  if (mentah.length > BATAS_FOTO) throw new Galat(413, 'FOTO_BESAR', 'Fotonya lebih dari 5 MB. Pilih yang lebih kecil.');
  try {
    const m = await sharp(mentah, { limitInputPixels: 50_000_000 }).metadata(); if (!['jpeg', 'png', 'webp', 'heif', 'gif'].includes(m.format ?? '')) throw new Error('format');
    const h = await sharp(mentah, { limitInputPixels: 50_000_000 }).rotate().resize({ width: sisi, height: sisi, fit: kotak ? 'cover' : 'inside', withoutEnlargement: !kotak }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true }); return { isi: h.data, lebar: h.info.width, tinggi: h.info.height };
  } catch (e) { if (e instanceof Galat) throw e; throw new Galat(422, 'BUKAN_FOTO', 'File ini bukan foto yang bisa dibaca. Pakai JPG, PNG, atau WebP.'); }
}
const batasi = (k: Klien, p: Pelaku) => jaga(k, 'foto:' + p.akun, 30, 1440, 'Kamu sudah mengunggah 30 foto hari ini. Coba lagi besok.');
export async function fotoOrang(p: Pelaku, orang: string, mentah: Buffer) {
  const f = await olah(mentah, 512, true);
  return transaksi(async (k) => { const o = await ambil(k, p, orang, true); if (!(await bolehUbah(k, p, o)) || (!o.wafat && o.id !== p.orang)) throw new Galat(403, 'BUKAN_FOTOMU', 'Foto orang yang masih hidup hanya bisa dipasang oleh orangnya sendiri.'); await batasi(k, p);
    await k.query('delete from foto where orang=$1', [orang]); return { foto: (await k.query('insert into foto (orang, isi, lebar, tinggi) values ($1,$2,$3,$4) returning id', [orang, f.isi, f.lebar, f.tinggi])).rows[0].id as string }; });
}
export async function hapusFotoOrang(p: Pelaku, orang: string) { return transaksi(async (k) => { const o = await ambil(k, p, orang, true); if (!(await bolehUbah(k, p, o))) throw tidakAda(); await k.query('delete from foto where orang=$1', [orang]); return { terhapus: true }; }); }
/** Foto lama di cerita. Penulisnya menyatakan tidak ada orang hidup di dalamnya, atau semuanya sudah setuju (G7). */
export async function fotoCerita(p: Pelaku, cerita: string, mentah: Buffer, keterangan: string, sumber: string) {
  if (keterangan.trim().length < 3 || sumber.trim().length < 3) throw new Galat(422, 'KETERANGAN', 'Isi keterangan dan sumber fotonya.');
  const f = await olah(mentah, 1600, false);
  return transaksi(async (k) => { if (!(await k.query('select 1 from cerita where id=$1 and penulis=$2 for update', [cerita, p.orang])).rowCount) throw tidakAda(); if ((await k.query('select count(*)::int n from foto where cerita=$1', [cerita])).rows[0].n >= 6) throw new Galat(409, 'CUKUP', 'Satu cerita memuat paling banyak 6 foto.'); await batasi(k, p);
    await k.query('update cerita set tayang=null, penyetuju=null where id=$1', [cerita]); // foto baru perlu dilihat orang lain dulu
    return { foto: (await k.query('insert into foto (cerita, isi, lebar, tinggi, keterangan, sumber) values ($1,$2,$3,$4,$5,$6) returning id', [cerita, f.isi, f.lebar, f.tinggi, keterangan.trim().slice(0, 300), sumber.trim().slice(0, 300)])).rows[0].id as string }; });
}
export async function lihatFoto(k: Klien, p: Pelaku, id: string): Promise<Buffer> {
  const f = (await k.query('select isi, orang, cerita from foto where id=$1', [id])).rows[0]; if (!f) throw tidakAda();
  if (f.orang) {
    if (f.orang !== p.orang && !(await k.query("select 1 from permintaan where pemohon=$1 and penerima=$2 and status='menunggu'", [f.orang, p.orang])).rowCount) { const o = await ambil(k, p, f.orang), s = saring(o, p, (await ortuDari(k, f.orang)).map((x) => x.id)); if (!s || s.tersembunyi || !s.nama) throw tidakAda(); }
  } else if (!(await k.query('select 1 from cerita c where c.id=$1 and (c.penulis=$2 or $3 or exists (select 1 from marga_ikut i where i.slug=c.slug and i.orang=$2))', [f.cerita, p.orang, ['moderator', 'admin'].includes(p.peran)])).rowCount) throw tidakAda();
  return f.isi;
}
export const fotoTayang = async (k: Klien, id: string) => (await k.query('select isi from foto_tayang where id=$1', [id])).rows[0]?.isi as Buffer | undefined;
export const daftarFotoTayang = async (k: Klien, cerita: string) => (await k.query('select id, lebar, tinggi, keterangan, sumber from foto_tayang where cerita=$1 order by id', [cerita])).rows as { id: string; lebar: number; tinggi: number; keterangan: string; sumber: string }[];
