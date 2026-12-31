import Kaki from '../kaki';
import Kembali from '../kembali';
export const metadata = { title: 'Tentang OnFamilyTree', description: 'Kenapa situs ini dibuat dan bagaimana datanya dijaga.' };
export default function Tentang() {
  return <><header><Kembali /><a className="merek" href="/">OnFamilyTree</a></header><main className="bacaan"><h1>Tentang OnFamilyTree</h1>
    <p>Banyak keluarga dulu punya catatan silsilah. Setelah anak cucunya tinggal di kota yang berbeda, catatannya tercecer dan yang hafal tinggal satu dua orang. OnFamilyTree dibuat supaya catatan itu bisa dikumpulkan lagi oleh keluarganya sendiri.</p>
    <h2>Siapa yang menentukan isinya benar</h2><p>Keluarganya. Satu orang menulis, lalu kerabatnya mengakui atau membetulkan. Situs ini tidak menebak hubungan keluarga dan tidak menggabungkan dua orang tanpa persetujuan.</p>
    <h2>Data orang yang masih hidup</h2><p>Nama lengkap orang hidup tampil ke kerabatnya setelah ia setuju. Halaman yang bisa dibuka umum hanya memuat angka, kota, dan cerita leluhur yang sudah wafat. Kamu bisa mengunduh datamu atau menghapus akunmu kapan saja.</p>
    <h2>Untuk semua budaya</h2><p>Ada keluarga yang mengikuti garis ayah, ada yang mengikuti garis ibu, dan ada yang tidak memakai marga. Semuanya bisa dicatat di sini.</p>
    <h2>Kodenya terbuka</h2><p>Siapa saja bisa memeriksa, memakai, dan memperbaiki kodenya di <a href="https://github.com/onfamilytree/onfamilytree" rel="noreferrer">GitHub</a> dengan lisensi AGPL-3.0.</p><Kaki /></main></>;
}
