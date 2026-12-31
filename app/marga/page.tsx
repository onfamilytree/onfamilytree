import { kolamPublik } from '../../src/db.ts';
import { bahasaPengunjung } from '../../src/kamus/permintaan.ts';
import { margaContoh } from '../../src/layanan/isi.ts';
import { margaDiGalaksi } from '../../src/layanan/marga.ts';
import DaftarMarga from './daftar';
export const dynamic = 'force-dynamic';
export async function generateMetadata() { return { title: (await bahasaPengunjung()).t('Semua marga') + ' | OnFamilyTree' }; }
export default async function Halaman() { const [g, u] = await Promise.all([margaDiGalaksi(kolamPublik()), margaContoh(kolamPublik())]); return <DaftarMarga buka={g.buka} ubahan={u} />; }
