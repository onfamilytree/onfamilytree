'use client';
import { useState } from 'react';
import { api, isian } from '../alat';
export default function Isian() {
  const [nomor, setNomor] = useState(''), [pesan, setPesan] = useState(''), [sibuk, setSibuk] = useState(false);
  if (nomor) return <div className="kartu penting" role="status"><h2>Permintaanmu tercatat</h2><p>Nomornya <b className="emas">{nomor}</b>. Simpan nomor ini. Kami menghubungimu lewat kontak yang kamu tulis untuk memastikan orangnya.</p></div>;
  return <form onSubmit={async (e) => { const d = isian(e); setSibuk(true); setPesan(''); try { setNomor((await api('POST', 'publik/hapus', d)).nomor); } catch (x: any) { setPesan(x.message); } finally { setSibuk(false); } }}><label>Nama lengkapmu<input name="nama" required minLength={2} maxLength={120} autoComplete="name" /></label><label>Email atau nomor yang bisa dihubungi<input name="kontak" required minLength={5} maxLength={200} /></label><label>Siapa orang tuamu, atau siapa yang mencatatmu?<textarea name="cerita" rows={3} maxLength={1000} /></label><p className="redup kecil">Kontakmu hanya dipakai untuk memastikan orangnya, lalu dihapus setelah permintaan selesai. Jangan kirim foto KTP.</p><div><button className="utama" disabled={sibuk}>Kirim permintaan</button></div><p role="alert">{pesan}</p></form>;
}
