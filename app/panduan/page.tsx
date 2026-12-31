import { Panduan } from '../umum';
import { bahasaPengunjung } from '../../src/kamus/permintaan.ts';
export async function generateMetadata() { return { title: (await bahasaPengunjung()).t('Mulai mencatat keluargamu') + ' | OnFamilyTree' }; }
export default function Halaman() { return <Panduan />; }
