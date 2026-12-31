import { Developer } from '../umum';
import { bahasaPengunjung } from '../../src/kamus/permintaan.ts';
export async function generateMetadata() { return { title: (await bahasaPengunjung()).t('Bantu kami membangun ini') + ' | OnFamilyTree' }; }
export default function Halaman() { return <Developer />; }
