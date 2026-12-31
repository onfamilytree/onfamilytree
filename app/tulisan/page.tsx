import Kaki from '../kaki';
import Kembali from '../kembali';
import { kolamPublik } from '../../src/db.ts';
import { tulisanTayang } from '../../src/layanan/isi.ts';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Tulisan di OnFamilyTree', description: 'Budaya, sejarah marga, dan cara mencatat silsilah.' };
export default async function DaftarTulisan() {
  const t = await tulisanTayang(kolamPublik()), K = [...new Set(t.map((x) => x.kategori))];
  return <><header><Kembali /><a className="merek" href="/">OnFamilyTree</a></header><main className="bacaan"><h1>Tulisan</h1>{K.map((k) => <section key={k}><h2>{k}</h2><ul>{t.filter((x) => x.kategori === k).map((x) => <li key={x.slug}><span><a href={'/tulisan/' + x.slug}>{x.judul}</a><br /><span className="redup">{x.ringkas}</span></span></li>)}</ul></section>)}{!t.length && <p className="redup">Belum ada tulisan.</p>}<Kaki /></main></>;
}
