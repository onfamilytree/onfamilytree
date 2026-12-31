'use client';
import { useEffect, useState } from 'react';
import { api, type Jalan } from './alat';
import { useT } from './bahasa';
const byte = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
/** Notifikasi di perangkat ini. iPhone baru mengizinkannya setelah situs ditambahkan ke layar utama. */
export default function Dorong({ jalan, sibuk }: { jalan: Jalan; sibuk: boolean }) {
  const t = useT(), [keadaan, setKeadaan] = useState<'muat' | 'mati' | 'nyala' | 'pasang' | 'tidak'>('muat');
  useEffect(() => { void (async () => {
    const apel = /iPhone|iPad/.test(navigator.userAgent), terpasang = matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return setKeadaan(apel && !terpasang ? 'pasang' : 'tidak');
    try { const r = await navigator.serviceWorker.register('/sw.js'); setKeadaan((await r.pushManager.getSubscription()) && Notification.permission === 'granted' ? 'nyala' : 'mati'); } catch { setKeadaan('tidak'); }
  })(); }, []);
  const tekan = jalan(async () => {
    const r = await navigator.serviceWorker.ready, ada = await r.pushManager.getSubscription();
    if (keadaan === 'nyala') { if (ada) { await api('POST', 'dorong', { alamat: ada.endpoint, ya: false }); await ada.unsubscribe(); } setKeadaan('mati'); return; }
    if ((await Notification.requestPermission()) !== 'granted') throw new Error('Izinkan notifikasi untuk situs ini di pengaturan perambanmu dulu.');
    const { kunci } = await api('GET', 'dorong'); if (!kunci) throw new Error('Notifikasi belum siap di server.');
    await ada?.unsubscribe(); const s = (await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: byte(kunci) })).toJSON();
    await api('POST', 'dorong', { alamat: s.endpoint, p256dh: s.keys!.p256dh, auth: s.keys!.auth, ya: true }); setKeadaan('nyala');
  }, t('Tersimpan.'));
  if (keadaan === 'muat') return null;
  return <li><div><h2>{t('Notifikasi di perangkat ini')}</h2><p className="mut">{keadaan === 'pasang' ? t('Di iPhone, tekan tombol Bagikan di Safari, pilih Tambah ke Layar Utama, lalu buka OnFamilyTree dari sana.') : keadaan === 'tidak' ? t('Peramban ini belum bisa menerima notifikasi.') : t('Kabar permintaan dan jawaban kerabat muncul di layar walau situsnya ditutup.')}</p></div>{(keadaan === 'mati' || keadaan === 'nyala') && <button type="button" role="switch" className="saklar" aria-checked={keadaan === 'nyala'} aria-label={t('Notifikasi di perangkat ini')} disabled={sibuk} onClick={tekan}><i /></button>}</li>;
}
