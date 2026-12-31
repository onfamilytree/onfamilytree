import { JodohUmum } from '../umum';
import { bahasaPengunjung } from '../../src/kamus/permintaan.ts';
export async function generateMetadata() { return { title: (await bahasaPengunjung()).t('Dia jodohmu atau saudaramu?') + ' | OnFamilyTree' }; }
export default function Halaman() { return <JodohUmum />; }
