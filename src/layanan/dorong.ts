import * as webpush from 'web-push';
import type { Pool } from 'pg';
import type { Klien } from '../db.ts';
import { kataServer, type Bahasa } from '../bahasa.ts';
import { Galat } from '../galat.ts';
import { kamusUntuk } from '../kamus/muat.ts';
import type { Pelaku } from './pohon.ts';
/** Hanya layanan notifikasi milik pembuat perambannya, supaya server tidak bisa disuruh menghubungi alamat lain. */
const DIKENAL = /^(fcm\.googleapis\.com|android\.googleapis\.com|jmt\d+\.google\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/;
export const kunciDorong = async (k: Klien) => ({ kunci: ((await k.query('select publik from kunci_dorong')).rows[0]?.publik ?? null) as string | null });
export async function langgananDorong(k: Klien, p: Pelaku, d: { alamat: string; p256dh: string; auth: string }) {
  const u = new URL(d.alamat); if (u.protocol !== 'https:' || u.port || !DIKENAL.test(u.hostname)) throw new Galat(422, 'PERAMBAN', 'Peramban ini belum bisa menerima notifikasi.');
  await k.query('insert into langganan_dorong (akun_id, alamat, p256dh, auth) values ($1,$2,$3,$4) on conflict (alamat) do update set akun_id=excluded.akun_id, p256dh=excluded.p256dh, auth=excluded.auth', [p.akun, d.alamat, d.p256dh, d.auth]);
  await k.query('delete from langganan_dorong where akun_id=$1 and id not in (select id from langganan_dorong where akun_id=$1 order by dibuat desc limit 10)', [p.akun]); return { tercatat: true };
}
export async function berhentiDorong(k: Klien, p: Pelaku, alamat: string) { await k.query('delete from langganan_dorong where akun_id=$1 and alamat=$2', [p.akun, alamat]); return { tercatat: true }; }
/** Layar kunci bisa dibaca orang lain, jadi kabar tentang jodoh dan chat tidak menyebut isinya. */
export const isiDorongan = (teks: string, tuju: string, b: Bahasa) => kataServer(kamusUntuk(b), /^(jodoh|chat)/.test(tuju) ? 'Ada kabar baru untukmu.' : teks);
export type Kurir = (l: { alamat: string; p256dh: string; auth: string }, isi: string) => Promise<number>;
export const kurirDorong = async (k: Klien): Promise<Kurir | null> => {
  const c = (await k.query('select publik, pribadi from kunci_dorong')).rows[0]; if (!c) return null;
  return async (l, isi) => { try { return (await webpush.sendNotification({ endpoint: l.alamat, keys: { p256dh: l.p256dh, auth: l.auth } }, isi, { TTL: 86400, timeout: 10000, vapidDetails: { subject: 'mailto:halo@onfamilytree.com', publicKey: c.publik, privateKey: c.pribadi } })).statusCode; } catch (e) { return (e as { statusCode?: number }).statusCode ?? 0; } };
};
/** Mengirim kabar yang belum didorong. Ditandai lebih dulu, supaya satu kabar tidak pernah muncul dua kali. */
export async function dorongKabar(k: Pool, kurir: Kurir): Promise<number> {
  const r = (await k.query(`with n as (update notifikasi set didorong = now() where id in (select id from notifikasi where didorong is null order by id limit 20 for update skip locked) returning id, akun_id, teks, tuju, dibuat, dibaca)
    select n.id, n.teks, n.tuju, a.bahasa, l.id langganan, l.alamat, l.p256dh, l.auth from n join akun a on a.id = n.akun_id join langganan_dorong l on l.akun_id = n.akun_id where n.dibaca is null and n.dibuat > now() - interval '1 day' and a.dibekukan is null`)).rows;
  await Promise.all(r.map(async (x) => { const s = await kurir(x, JSON.stringify({ isi: isiDorongan(x.teks, x.tuju, x.bahasa), tuju: x.tuju.split(':')[0], tanda: String(x.id) })); if (s === 404 || s === 410) await k.query('delete from langganan_dorong where id=$1', [x.langganan]); }));
  return r.length;
}
