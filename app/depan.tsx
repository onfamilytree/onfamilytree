import { CONTOH_MARGA, MARGA_DUNIA, slugMarga } from '../src/aturan/marga';
import Kaki from './kaki';
import Galaksi, { type MargaTampil, type Ubahan } from './galaksi';
const LANGKAH = [
  ['Tulis tiga nama', 'Kamu, ayahmu, dan ibumu. Dari situ pohonnya bisa naik ke kakek nenek atau melebar ke paman, bibi, dan sepupu.'],
  ['Undang mereka', 'Kirim satu tautan. Hubungan kalian diakui setelah kerabatmu menjawab bahwa kamu keluarganya.'],
  ['Lihat hubungannya', 'Pilih siapa pun di pohon. Kamu langsung tahu dia siapamu dan lewat siapa kalian terhubung. Saudara jauh yang mau ditemukan bisa dicari per kota.'],
];
const PRIVASI = [
  ['Nama lengkap orang hidup tampil setelah ia setuju', 'Sebelum itu, atau kalau ia menolak, hanya nama panggilannya yang terlihat oleh keluarga dekat.'],
  ['Datamu bisa kamu bawa atau hapus', 'Unduh pohonmu kapan saja. Kalau kamu menghapus akun setelah tersambung ke keluarga, nama panggilanmu tetap terlihat oleh keluarga dekat.'],
  ['Kodenya terbuka', 'Siapa saja bisa memeriksa cara data keluarga disimpan.'],
];
export default function Depan({ mulai, masaUji, buka, sambung, ubahan, tulisan }: { ubahan: Ubahan[]; tulisan: { slug: string; judul: string; ringkas: string }[]; mulai: () => void; masaUji: boolean; buka: MargaTampil[]; sambung: [string, string][] }) {
  return <div className="depan"><Galaksi buka={buka} sambung={sambung} ubahan={ubahan} />
    <section className="pembuka"><h2>Pohon keluarga yang diakui keluarganya sendiri</h2><p>Catat silsilahmu, lalu biarkan kerabatmu yang memastikan isinya benar.</p>
      <div className="baris"><button className="utama besar" onClick={mulai}>Mulai dari tiga nama</button><a href="#cara">Lihat cara kerjanya</a></div>
      {masaUji && <p className="redup kecil">Masih masa uji. Baru email yang sudah didaftarkan yang bisa masuk.</p>}</section>
    <section id="cara"><h2>Cara kerjanya</h2><ol>{LANGKAH.map(([j, i]) => <li key={j}><div><h3>{j}</h3><p>{i}</p></div></li>)}</ol></section>
    <section><h2>Tiap marga bisa punya alamatnya sendiri</h2><p>Marga Nasution di nasution.onfamilytree.com, marga Wowor di wowor.onfamilytree.com. Halamannya terbuka setelah 5 orang dari satu keluarga dekat ikut.</p>
      <dl className="suku">{CONTOH_MARGA.map(([suku, m]) => <div key={suku}><dt>{suku}</dt><dd>{m.map((x) => <a key={x} href={'/marga/' + slugMarga(x)}>{x}</a>)}</dd></div>)}<div><dt>Dari negara lain</dt><dd>{MARGA_DUNIA.map(([m, n]) => <a key={m} href={'/marga/' + slugMarga(m)} title={n}>{m}</a>)}</dd></div></dl><p className="redup">Ini baru sebagian. Marga dari suku dan negara lain juga bisa diminta. Keluargamu tidak memakai marga? Pohonnya tetap bisa dibuat.</p></section>
    <section><h2>Privasi keluargamu</h2><dl>{PRIVASI.map(([j, i]) => <div key={j}><dt>{j}</dt><dd>{i}</dd></div>)}</dl></section>
    {!!tulisan.length && <section><h2>Tulisan</h2><ul>{tulisan.slice(0, 4).map((x) => <li key={x.slug}><span><a href={'/tulisan/' + x.slug}>{x.judul}</a><br /><span className="redup">{x.ringkas}</span></span></li>)}</ul><p><a href="/tulisan">Semua tulisan</a></p></section>}
    <section><h2>Sedang disiapkan</h2><p>Dari pohon yang sama, nanti kamu juga bisa mencari jodoh yang statusnya dikonfirmasi keluarganya. Bagian ini belum bisa dipakai.</p></section>
    <section className="ajakan"><h2>Mulai malam ini</h2><p>Telepon orang tertua di keluargamu, lalu tanyakan satu nama yang belum kamu tahu.</p><button className="utama besar" onClick={mulai}>Mulai dari tiga nama</button></section>
    <Kaki /></div>;
}
