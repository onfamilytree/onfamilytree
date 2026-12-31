import { cookies } from 'next/headers';
import Aplikasi from './aplikasi';
/** Orang yang belum masuk melihat halaman depan. Yang sudah masuk, atau datang dari undangan, langsung ke aplikasi. */
export default async function Halaman({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const punyaSesi = (await cookies()).getAll().some((k) => k.name.endsWith('better-auth.session_token')), cari = await searchParams, undangan = !!cari.undangan || !!cari.marga;
  return <Aplikasi awal={punyaSesi || undangan ? 'muat' : 'depan'} masaUji={!!process.env.EMAIL_UJI?.trim()} />;
}
