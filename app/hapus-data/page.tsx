import HapusData from './isian';
import { bahasaPengunjung } from '../../src/kamus/permintaan.ts';
export async function generateMetadata() { return { title: (await bahasaPengunjung()).t('Hapus dataku') + ' | OnFamilyTree' }; }
export default function Halaman() { return <HapusData />; }
