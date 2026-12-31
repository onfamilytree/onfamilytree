'use client';
import { useT } from '../bahasa';
import { useState } from 'react';
import { api, isian } from '../alat';
import { Bingkai } from '../umum';
export default function HapusData() { const tr = useT(); return <Bingkai><div className="page isiapl"><h1>{tr('Hapus dataku')}</h1><p className="lead">{tr('Untuk kamu yang dicatat oleh kerabat dan tidak punya akun. Yang punya akun bisa menghapusnya sendiri dari halaman Profil.')}</p><p className="lead">{tr('Nama lengkap, tahun lahir, dan kotamu dihapus paling lambat 3 hari setelah kami memastikan bahwa itu kamu. Nama panggilanmu tetap terlihat oleh keluarga dekat supaya garis keluarganya tidak putus.')}</p><Isian /></div></Bingkai>; }
function Isian() { const tr = useT();
  const [nomor, setNomor] = useState(''), [pesan, setPesan] = useState(''), [sibuk, setSibuk] = useState(false);
  if (nomor) return <div className="kartu penting" role="status"><h2>{tr('Permintaanmu tercatat')}</h2><p>{tr('Nomornya')}{' '}<b className="emas">{nomor}</b>{tr('. Simpan nomor ini. Kami menghubungimu lewat kontak yang kamu tulis untuk memastikan orangnya.')}</p></div>;
  return <form className="isian" onSubmit={async (e) => { const d = isian(e); setSibuk(true); setPesan(''); try { setNomor((await api('POST', 'publik/hapus', d)).nomor); } catch (x: any) { setPesan(tr.s(x.message)); } finally { setSibuk(false); } }}><label>{tr('Nama lengkapmu')}<input className="field" name="nama" required minLength={2} maxLength={120} autoComplete="name" /></label><label>{tr('Email atau nomor yang bisa dihubungi')}<input className="field" name="kontak" required minLength={5} maxLength={200} /></label><label>{tr('Siapa orang tuamu, atau siapa yang mencatatmu?')}<textarea className="field" name="cerita" rows={3} maxLength={1000} /></label><p className="mut sm">{tr('Kontakmu hanya dipakai untuk memastikan orangnya, lalu dihapus setelah permintaan selesai. Jangan kirim foto KTP.')}</p><div><button className="btn gold" disabled={sibuk}>{tr('Kirim permintaan')}</button></div><p role="alert" className="note">{pesan}</p></form>;
}
