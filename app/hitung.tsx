'use client';
import { useEffect } from 'react';
/** M29: memberi tahu server kita sendiri bahwa satu halaman dibuka. Tidak memakai kuki dan tidak mengirim isi alamat selain nama halamannya. */
export function hitungKunjungan(video = false) {
  void fetch('/api/publik/hitung', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jalur: location.pathname.slice(0, 200), asal: document.referrer.slice(0, 300), dari: new URLSearchParams(location.search).get('dari')?.slice(0, 30) ?? undefined, bahasa: document.documentElement.lang, video }) }).catch(() => {});
}
export default function Hitung() { useEffect(() => { const t = setTimeout(hitungKunjungan, 1000); return () => clearTimeout(t); }, []); return null; } // satu detik: bahasanya sudah terpasang dan halaman yang langsung ditutup tidak ikut
