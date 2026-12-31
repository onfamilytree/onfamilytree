import Kaki from '../kaki';
import Kembali from '../kembali';
import Isian from './isian';
export const metadata = { title: 'Hapus dataku dari OnFamilyTree', description: 'Untuk orang yang dicatat kerabatnya dan tidak mau datanya disimpan.' };
export default function HapusData() {
  return <><header><Kembali /><a className="merek" href="/">OnFamilyTree</a></header><main className="bacaan"><h1>Hapus dataku</h1><p>Untuk kamu yang dicatat oleh kerabat dan tidak punya akun. Yang punya akun bisa menghapusnya sendiri dari halaman Profil.</p><p>Nama lengkap, tahun lahir, dan kotamu dihapus paling lambat 3 hari setelah kami memastikan bahwa itu kamu. Nama panggilanmu tetap terlihat oleh keluarga dekat supaya garis keluarganya tidak putus.</p><Isian /><Kaki /></main></>;
}
