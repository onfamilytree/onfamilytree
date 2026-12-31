import { kolamPublik } from '../../src/db.ts';
import { bahasaPengunjung } from '../../src/kamus/permintaan.ts';
import { tulisanTayang } from '../../src/layanan/isi.ts';
import { DaftarTulisan } from './isi';
export const dynamic = 'force-dynamic';
export async function generateMetadata() { return { title: (await bahasaPengunjung()).t('Tulisan budaya') + ' | OnFamilyTree' }; }
export default async function Halaman() { return <DaftarTulisan isi={await tulisanTayang(kolamPublik())} />; }
