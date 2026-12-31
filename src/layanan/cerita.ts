import type { Klien } from '../db.ts';
import { transaksi } from '../db.ts';
import { Galat, tidakAda } from '../galat.ts';
import { alamatMarga } from './marga.ts';
import { jaga } from './batas.ts';
import type { Pelaku } from './pohon.ts';
import { tulisSurat } from './surat.ts';
import { beriOrang } from './kabar.ts';
const ikut = async (k: Klien, p: Pelaku, slug: string) => !!(await k.query('select 1 from marga_ikut where slug = $1 and orang = $2', [slug, p.orang])).rowCount;
export const ceritaTayang = async (k: Klien, slug: string) => (await k.query('select id, judul, isi, sumber, tayang from cerita_tayang where slug = $1 order by tayang limit 50', [slug])).rows as { id: string; judul: string; isi: string; sumber: string; tayang: Date }[];
export const satuCerita = async (k: Klien, slug: string, id: string) => (await k.query('select id, judul, isi, sumber, tayang from cerita_tayang where slug = $1 and id = $2', [slug, id])).rows[0] as Awaited<ReturnType<typeof ceritaTayang>>[number] | undefined;
/** Cerita di marga yang diikuti pembaca, termasuk yang masih menunggu dibaca. */
export async function daftarCerita(k: Klien, p: Pelaku) {
  return (await k.query(`select c.id, c.slug, c.judul, c.isi, c.sumber, c.penulis = $1 milikku, coalesce((select json_agg(json_build_object('id', f.id, 'keterangan', f.keterangan, 'sumber', f.sumber) order by f.id) from foto f where f.cerita=c.id), '[]') foto, case when c.ditahan is not null then 'ditahan' when c.tayang is not null then 'tayang' else 'menunggu' end keadaan
    from cerita c join marga_ikut i on i.slug = c.slug and i.orang = $1 order by c.dibuat desc limit 100`, [p.orang])).rows;
}
/** Nama lengkap orang hidup di pohon penulis tidak boleh ikut terbit (G13). */
async function sebutOrangHidup(k: Klien, p: Pelaku, teks: string) {
  return !!(await k.query("select 1 from orang where id in (select jangkauan($1, 14)) and not wafat and nama like '% %' and position(lower(nama) in lower($2)) > 0 limit 1", [p.orang, teks])).rowCount;
}
export async function tulisCerita(p: Pelaku, d: { slug: string; judul: string; isi: string; sumber: string }) {
  return transaksi(async (k) => {
    if (!(await ikut(k, p, d.slug))) throw new Galat(403, 'BELUM_IKUT', 'Ikut dulu di marga ini sebelum menulis ceritanya.');
    if (await sebutOrangHidup(k, p, `${d.judul}\n${d.isi}\n${d.sumber}`)) throw new Galat(422, 'ORANG_HIDUP', 'Cerita ini memuat nama lengkap kerabat yang masih hidup. Pakai sebutan saja, misalnya "cucunya".');
    await jaga(k, 'cerita:' + p.akun, 5, 1440, 'Kamu sudah menulis 5 cerita hari ini. Coba lagi besok.');
    const id = (await k.query('insert into cerita (slug, penulis, judul, isi, sumber) values ($1,$2,$3,$4,$5) returning id', [d.slug, p.orang, d.judul, d.isi, d.sumber])).rows[0].id as string;
    for (const o of (await k.query('select o.id, u.email from marga_ikut i join orang o on o.id = i.orang join "user" u on u.id = o.akun_id where i.slug = $1 and i.orang in (select kerabat_dekat($2)) limit 10', [d.slug, p.orang])).rows)
      await tulisSurat(k, { tunggal: `cerita:${id}:${o.id}`, ke: o.email, judul: 'Ada cerita leluhur yang perlu kamu baca', isi: `Kerabatmu menulis cerita leluhur. Cerita itu tayang setelah satu orang lain membacanya dan setuju.\n\n${process.env.SITUS_URL ?? 'http://localhost:3000'}/?marga=${d.slug}` });
    return { id };
  });
}
export async function nilaiCerita(p: Pelaku, id: string, aksi: 'setuju') {
  return transaksi(async (k) => {
    const c = (await k.query('select slug, penulis, tayang, ditahan from cerita where id = $1 for update', [id])).rows[0];
    const petugas = ['moderator', 'admin'].includes(p.peran);
    if (!c || !(petugas || (await ikut(k, p, c.slug)))) throw tidakAda();
    if (c.penulis === p.orang) throw new Galat(403, 'PENULIS', 'Ceritamu perlu dibaca orang lain dulu.');
    if (c.ditahan && !petugas) throw new Galat(403, 'DITAHAN', 'Cerita ini sedang diperiksa moderator.');
    await k.query('update cerita set penyetuju = $2, tayang = coalesce(tayang, now()), ditahan = null where id = $1', [id, p.orang]);
    if (!c.tayang) await beriOrang(k, c.penulis, 'Ceritamu sudah dibaca dan disetujui.', 'marga');
    return { keadaan: 'tayang', alamat: `${alamatMarga(c.slug)}/cerita/${id}` };
  });
}
export async function hapusCerita(p: Pelaku, id: string) {
  return transaksi(async (k) => { if (!(await k.query('delete from cerita where id = $1 and (penulis = $2 or $3)', [id, p.orang, p.peran === 'moderator'])).rowCount) throw tidakAda(); return { terhapus: true }; });
}
