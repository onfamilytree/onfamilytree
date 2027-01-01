import Faq from './isi';
import { bahasaPengunjung } from '../../src/kamus/permintaan.ts';
export async function generateMetadata() { const { t } = await bahasaPengunjung(); return { title: t('Pertanyaan umum') + ' | OnFamilyTree', description: t('Cara terverifikasi, mengajak kerabat, dan siapa yang bisa melihat namamu.') }; }
export default function Halaman() { return <Faq />; }
