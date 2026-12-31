import { SaudaraUmum } from '../umum';
import { bahasaPengunjung } from '../../src/kamus/permintaan.ts';
export async function generateMetadata() { return { title: (await bahasaPengunjung()).t('Temukan saudara jauh di kota tujuanmu') + ' | OnFamilyTree' }; }
export default function Halaman() { return <SaudaraUmum />; }
