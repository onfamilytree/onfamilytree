import { cookies } from 'next/headers';
import { kolamPublik } from '../src/db.ts';
import { margaDiGalaksi } from '../src/layanan/marga.ts';
import { margaContoh, tulisanTayang } from '../src/layanan/isi.ts';
import { jumlahTampil } from '../src/aturan/index.ts';
import Aplikasi from './aplikasi';
/** Orang yang belum masuk melihat halaman depan. Yang sudah masuk, atau datang dari undangan, langsung ke aplikasi. Logo memakai ?depan=1 supaya halaman depan tetap bisa dibuka setelah masuk. */
export default async function Halaman({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const punyaSesi = (await cookies()).getAll().some((k) => k.name.endsWith('better-auth.session_token')), cari = await searchParams, undangan = !!cari.undangan || !!cari.marga || !!cari.ajak;
  const g = await margaDiGalaksi(kolamPublik()).catch(() => ({ buka: [], sambung: [] })), ubahan = await margaContoh(kolamPublik()).catch(() => []), tulisan = await tulisanTayang(kolamPublik()).catch(() => []);
  const remajaBuka = await kolamPublik().query("select 1 from fitur where nama='remaja' and nyala").then((r) => !!r.rowCount, () => false);
  const jumlah = await kolamPublik().query('select kunci, angka from jumlah_publik').then((r) => { const n = Object.fromEntries(r.rows.map((x) => [x.kunci, x.angka])); return jumlahTampil(n.tercatat ?? 0, n.terverifikasi ?? 0); }, () => null);
  return <Aplikasi jumlah={jumlah} sesi={punyaSesi} awal={cari.depan ? 'depan' : punyaSesi || undangan ? 'muat' : cari.masuk || cari.permintaan || cari.hal || cari.google ? 'masuk' : 'depan'} google={!!process.env.GOOGLE_CLIENT_ID} masaUji={!!process.env.EMAIL_UJI?.trim()} {...g} ubahan={ubahan} tulisan={tulisan} remajaBuka={remajaBuka} />;
}
