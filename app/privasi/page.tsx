import { Privasi } from '../umum';
import { bahasaPengunjung } from '../../src/kamus/permintaan.ts';
export async function generateMetadata() { return { title: (await bahasaPengunjung()).t('Privasi dan syarat') + ' | OnFamilyTree' }; }
export default function Halaman() { return <Privasi />; }
