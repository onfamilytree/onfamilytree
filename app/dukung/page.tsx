import { Dukung } from '../umum';
import { bahasaPengunjung } from '../../src/kamus/permintaan.ts';
export async function generateMetadata() { return { title: (await bahasaPengunjung()).t('Dukung kami') + ' | OnFamilyTree' }; }
export default function Halaman() { return <Dukung />; }
