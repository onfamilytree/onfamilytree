import { createHmac } from 'node:crypto';
import type { Klien } from '../db.ts';
import { transaksi } from '../db.ts';
import { Galat, tidakAda } from '../galat.ts';
import { jaga } from './batas.ts';
import { daftarKenal, fiturNyala } from './jodoh.ts';
import { beri } from './kabar.ts';
import type { Pelaku } from './pohon.ts';
import { daftarKenalan } from './saudara.ts';
/** Server meneruskan dan menyimpan data tersandi. Tidak ada kunci pribadi yang pernah sampai ke sini. */
const nama = (kode: string) => `@${kode}:oft`, kodeDari = (u: string) => /^@([0-9a-f-]{36}):oft$/.exec(u)?.[1] ?? '';
async function akunChat(k: Klien, akun: string): Promise<string> { await k.query('insert into chat_akun (akun_id) values ($1) on conflict do nothing', [akun]); return (await k.query('select kode from chat_akun where akun_id=$1', [akun])).rows[0].kode; }
/** Lawan bicara di satu ruang, selama perkenalannya masih berlaku. */
async function lawan(k: Klien, p: Pelaku, ruang: string) {
  const s = (await k.query("select 'saudara' jenis, n.dijawab sejak, o.id orang, o.akun_id akun from kenalan n join orang o on o.id = case when n.dari=$2 then n.ke else n.dari end join akun a on a.id=o.akun_id where n.id=$1 and n.status='ya' and $2 in (n.dari, n.ke) and not terblokir(n.dari, n.ke) and a.dibekukan is null", [ruang, p.orang])).rows[0]; if (s) return s;
  if (await fiturNyala(k, 'jodoh')) { const j = (await k.query("select 'jodoh' jenis, n.dijawab sejak, o.id orang, o.akun_id akun from jodoh_kenal n join jodoh_profil m on m.orang=$2 and m.id in (n.dari, n.ke) join jodoh_profil l on l.id = case when n.dari=m.id then n.ke else n.dari end join orang o on o.id=l.orang join akun a on a.id=o.akun_id where n.id=$1 and n.status='ya' and not terblokir(o.id, $2) and a.dibekukan is null", [ruang, p.orang])).rows[0]; if (j) return j; }
  throw tidakAda();
}
/** Semua lawan bicara yang sah, ditambah perangkat sendiri. Kunci dan titipan hanya bisa menuju ke sini. */
async function boleh(k: Klien, p: Pelaku): Promise<Map<string, string>> {
  const r = (await k.query(`select c.kode, c.akun_id from chat_akun c where c.akun_id=$1 or c.akun_id in (select o.akun_id from kenalan n join orang o on o.id in (n.dari, n.ke) and o.id<>$2 where n.status='ya' and $2 in (n.dari, n.ke) and not terblokir(n.dari, n.ke)
    union select o.akun_id from jodoh_profil m join jodoh_kenal n on m.id in (n.dari, n.ke) join jodoh_profil l on l.id in (n.dari, n.ke) and l.id<>m.id join orang o on o.id=l.orang where m.orang=$2 and n.status='ya' and not terblokir(o.id, $2) and exists (select 1 from fitur where nama='jodoh' and nyala))`, [p.akun, p.orang])).rows;
  return new Map(r.map((x) => [x.kode as string, x.akun_id as string]));
}
export async function ruangku(k: Klien, p: Pelaku) {
  const aku = await akunChat(k, p.akun), S = (await daftarKenalan(k, p)).filter((x) => x.status === 'ya').map((x) => ({ id: x.id as string, jenis: 'saudara' as const, nama: x.nama as string, hubungan: x.hubungan, sasaran: x.orang as string }));
  const J = (await fiturNyala(k, 'jodoh')) ? (await daftarKenal(k, p)).filter((x) => x.status === 'ya' && !x.saudara).map((x) => { const y = x as unknown as { permintaan: string; nama: string; id: string; menikah: boolean }; return { id: y.permintaan, jenis: 'jodoh' as const, nama: y.nama, hubungan: x.hubungan, sasaran: y.id, menikah: y.menikah }; }) : [];
  const isi = []; for (const x of [...S, ...J]) { const l = await lawan(k, p, x.id).catch(() => null); if (!l) continue; const n = (await k.query('select coalesce(max(m.id), 0)::int akhir, count(*) filter (where m.akun_id<>$2 and m.id > coalesce((select sampai from chat_dibaca where akun_id=$2 and ruang=$1), 0))::int baru from chat_pesan m where m.ruang=$1', [x.id, p.akun])).rows[0], q = (await k.query('select kode from chat_akun where akun_id=$1', [l.akun])).rows[0];
    isi.push({ ...x, sejak: l.sejak, lawan: q ? nama(q.kode) : null, siap: !!(await k.query('select 1 from chat_perangkat where akun_id=$1', [l.akun])).rowCount, ...n }); }
  return { aku: nama(aku), ruang: isi, cadangan: (await k.query('select versi, kunci_publik from chat_cadangan where akun_id=$1', [p.akun])).rows[0] ?? null };
}
type Kunci = Record<string, unknown>;
type Muatan = { device_keys?: Kunci & { user_id?: string; device_id?: string; keys?: Record<string, string> }; one_time_keys?: Record<string, Kunci>; fallback_keys?: Record<string, Kunci> };
const jumlah = async (k: Klien, akun: string, alat: string) => ({ signed_curve25519: (await k.query('select count(*)::int n from chat_kunci where akun_id=$1 and perangkat=$2 and not cadangan', [akun, alat])).rows[0].n as number });
export async function unggahKunci(p: Pelaku, alat: string, d: Muatan) {
  return transaksi(async (k) => { const aku = await akunChat(k, p.akun);
    if (d.device_keys) { const v = d.device_keys; if (v.user_id !== nama(aku) || v.device_id !== alat) throw new Galat(422, 'PERANGKAT', 'Perangkat ini tidak dikenali.');
      const lama = (await k.query('select kunci from chat_perangkat where akun_id=$1 and perangkat=$2 for update', [p.akun, alat])).rows[0]; if (lama && lama.kunci.keys?.[`ed25519:${alat}`] !== v.keys?.[`ed25519:${alat}`]) throw new Galat(409, 'PERANGKAT_LAIN', 'Nomor perangkat ini sudah dipakai.');
      if (!lama && (await k.query('select count(*)::int n from chat_perangkat where akun_id=$1', [p.akun])).rows[0].n >= 10) await k.query('delete from chat_perangkat where akun_id=$1 and perangkat=(select perangkat from chat_perangkat where akun_id=$1 order by terakhir limit 1)', [p.akun]);
      await k.query('insert into chat_perangkat (akun_id, perangkat, kunci) values ($1,$2,$3) on conflict (akun_id, perangkat) do update set kunci=excluded.kunci, terakhir=now()', [p.akun, alat, v]); }
    if (!(await k.query('select 1 from chat_perangkat where akun_id=$1 and perangkat=$2', [p.akun, alat])).rowCount) throw tidakAda();
    for (const [x, y] of Object.entries(d.one_time_keys ?? {}).slice(0, 100)) await k.query('insert into chat_kunci (akun_id, perangkat, nomor, isi) values ($1,$2,$3,$4) on conflict do nothing', [p.akun, alat, x, y]);
    const c = Object.entries(d.fallback_keys ?? {}); if (c.length) { await k.query('delete from chat_kunci where akun_id=$1 and perangkat=$2 and cadangan', [p.akun, alat]); for (const [x, y] of c.slice(0, 2)) await k.query('insert into chat_kunci (akun_id, perangkat, nomor, isi, cadangan) values ($1,$2,$3,$4,true) on conflict do nothing', [p.akun, alat, x, y]); }
    return { one_time_key_counts: await jumlah(k, p.akun, alat) }; });
}
export async function tanyaKunci(k: Klien, p: Pelaku, d: { device_keys: Record<string, unknown> }) {
  const B = await boleh(k, p), h: Record<string, Record<string, unknown>> = {};
  for (const u of Object.keys(d.device_keys).slice(0, 200)) { h[u] = {}; const a = B.get(kodeDari(u)); if (a) for (const x of (await k.query('select perangkat, kunci from chat_perangkat where akun_id=$1', [a])).rows) h[u][x.perangkat] = x.kunci; }
  return { device_keys: h, failures: {} };
}
/** Satu kunci sekali pakai hanya diberikan satu kali. Kalau habis, kunci cadangannya yang dipakai. */
export async function ambilKunci(p: Pelaku, d: { one_time_keys: Record<string, Record<string, string>> }) {
  return transaksi(async (k) => { await jaga(k, 'kuncichat:' + p.akun, 300, 60, 'Terlalu banyak permintaan. Tunggu sebentar.'); const B = await boleh(k, p), h: Record<string, Record<string, Kunci>> = {};
    for (const [u, A] of Object.entries(d.one_time_keys).slice(0, 50)) { const a = B.get(kodeDari(u)); if (!a) continue; for (const alat of Object.keys(A).slice(0, 20)) {
      const r = (await k.query('delete from chat_kunci where (akun_id, perangkat, nomor) in (select akun_id, perangkat, nomor from chat_kunci where akun_id=$1 and perangkat=$2 and not cadangan limit 1 for update skip locked) returning nomor, isi', [a, alat])).rows[0] ?? (await k.query('update chat_kunci set terpakai=true where akun_id=$1 and perangkat=$2 and cadangan returning nomor, isi', [a, alat])).rows[0];
      if (r) (h[u] ??= {})[alat] = { [r.nomor]: r.isi }; } }
    return { one_time_keys: h, failures: {} }; });
}
export async function titipkan(p: Pelaku, jenis: string, d: { messages: Record<string, Record<string, unknown>> }) {
  return transaksi(async (k) => { const B = await boleh(k, p), dari = nama(await akunChat(k, p.akun)); await jaga(k, 'titipchat:' + p.akun, 600, 60, 'Terlalu banyak permintaan. Tunggu sebentar.');
    for (const [u, A] of Object.entries(d.messages).slice(0, 50)) { const a = B.get(kodeDari(u)); if (!a) continue; for (const [alat, isi] of Object.entries(A).slice(0, 20)) await k.query('insert into chat_titipan (akun_id, perangkat, jenis, dari, isi) select akun_id, perangkat, $3, $4, $5 from chat_perangkat where akun_id=$1 and ($2=\'*\' or perangkat=$2)', [a, alat, jenis, dari, isi]); }
    return {}; });
}
/** Titipan dihapus setelah perangkatnya mengatakan sudah menyimpan sampai nomor itu. */
export async function sinkron(k: Klien, p: Pelaku, alat: string, sampai: number) {
  if (!(await k.query('update chat_perangkat set terakhir=now() where akun_id=$1 and perangkat=$2', [p.akun, alat])).rowCount) return { asing: true };
  if (sampai) await k.query('delete from chat_titipan where akun_id=$1 and perangkat=$2 and id<=$3', [p.akun, alat, sampai]);
  const t = (await k.query('select id::int, jenis type, dari sender, isi content from chat_titipan where akun_id=$1 and perangkat=$2 order by id limit 100', [p.akun, alat])).rows, B = await boleh(k, p);
  const v = (await k.query("select c.kode, count(d.*) || ':' || coalesce(extract(epoch from max(d.dibuat))::text, '') v from chat_akun c left join chat_perangkat d on d.akun_id=c.akun_id where c.akun_id = any($1) group by c.kode", [[...B.values()]])).rows;
  return { titipan: t.map(({ id: _, ...x }) => x), sampai: t.at(-1)?.id ?? sampai, jumlah: await jumlah(k, p.akun, alat), cadanganUtuh: !!(await k.query('select 1 from chat_kunci where akun_id=$1 and perangkat=$2 and cadangan and not terpakai', [p.akun, alat])).rowCount, versi: Object.fromEntries(v.map((x) => [nama(x.kode), x.v])) };
}
export async function bacaRuang(k: Klien, p: Pelaku, ruang: string, sesudah: number) {
  await lawan(k, p, ruang);
  const r = (await k.query('select * from (select m.id::int, c.kode, m.isi, m.cap, m.dibuat from chat_pesan m join chat_akun c on c.akun_id=m.akun_id where m.ruang=$1 and m.id>$2 order by m.id desc limit 300) x order by id', [ruang, sesudah])).rows;
  return r.map(({ kode, ...x }) => ({ ...x, dari: nama(kode) }));
}
export async function kirimPesanChat(p: Pelaku, ruang: string, d: { perangkat: string; isi: Record<string, unknown>; cap: string }) {
  return transaksi(async (k) => { const l = await lawan(k, p, ruang); if (l.jenis === 'jodoh' && (await daftarKenal(k, p)).some((x) => (x as unknown as { permintaan: string }).permintaan === ruang && x.saudara)) throw new Galat(409, 'SAUDARA', 'Kalian tercatat masih saudara. Lanjutkan lewat Saudara jauh.');
    if (JSON.stringify(d.isi).length > 24000 || d.isi.algorithm !== 'm.megolm.v1.aes-sha2') throw new Galat(422, 'ISIAN', 'Pesan ini terlalu panjang.'); await jaga(k, 'chat:' + p.akun, 60, 1, 'Terlalu banyak pesan. Tunggu satu menit.');
    const id = (await k.query('insert into chat_pesan (ruang, akun_id, perangkat, isi, cap) values ($1,$2,$3,$4,$5) returning id::int, dibuat', [ruang, p.akun, d.perangkat, d.isi, d.cap])).rows[0];
    const s = (await k.query('select coalesce(max(sampai), 0)::text s from chat_dibaca where akun_id=$1 and ruang=$2', [l.akun, ruang])).rows[0].s; await beri(k, l.akun, 'Ada pesan baru untukmu.', l.jenis === 'jodoh' ? 'jodoh:chat' : 'saudara:chat', `chat:${ruang}:${l.akun}:${s}`); return id; });
}
export async function tandaiDibaca(k: Klien, p: Pelaku, ruang: string, sampai: number) { await lawan(k, p, ruang); await k.query('insert into chat_dibaca (akun_id, ruang, sampai) values ($1,$2,$3) on conflict (akun_id, ruang) do update set sampai=greatest(chat_dibaca.sampai, excluded.sampai)', [p.akun, ruang, sampai]); return { tercatat: true }; }
/** K6: kunci riwayat disandikan di perangkat dengan kode pemulihan. Kodenya tidak pernah dikirim. */
export async function mulaiCadangan(p: Pelaku, kunciPublik: string) { return transaksi(async (k) => { await k.query('delete from chat_cadangan_isi where akun_id=$1', [p.akun]); return { versi: (await k.query('insert into chat_cadangan (akun_id, kunci_publik) values ($1,$2) on conflict (akun_id) do update set kunci_publik=excluded.kunci_publik, versi=chat_cadangan.versi+1 returning versi', [p.akun, kunciPublik])).rows[0].versi as number }; }); }
export async function simpanCadangan(p: Pelaku, versi: number, d: { rooms: Record<string, { sessions: Record<string, Kunci> }> }) {
  return transaksi(async (k) => { if (!(await k.query('select 1 from chat_cadangan where akun_id=$1 and versi=$2 for update', [p.akun, versi])).rowCount) throw new Galat(409, 'CADANGAN_LAMA', 'Cadangan ini sudah diganti di perangkat lain.');
    for (const [r, x] of Object.entries(d.rooms)) { const id = /^!([0-9a-f-]{36}):oft$/.exec(r)?.[1]; if (!id || !(await lawan(k, p, id).catch(() => null))) continue; for (const [s, isi] of Object.entries(x.sessions).slice(0, 500)) if (JSON.stringify(isi).length < 4000) await k.query('insert into chat_cadangan_isi (akun_id, ruang, sesi, isi) values ($1,$2,$3,$4) on conflict (akun_id, ruang, sesi) do update set isi=excluded.isi', [p.akun, id, s, isi]); }
    return { etag: String(Date.now()), count: (await k.query('select count(*)::int n from chat_cadangan_isi where akun_id=$1', [p.akun])).rows[0].n }; });
}
export const ambilCadangan = async (k: Klien, p: Pelaku) => (await k.query("select '!' || ruang || ':oft' ruang, sesi, isi from chat_cadangan_isi where akun_id=$1 limit 5000", [p.akun])).rows;
export type Bukti = { pesan: number; teks: string; kunci: string };
/** K5 dan K9: pelapor mengirim teks pilihannya beserta kunci capnya. Cap yang cocok berarti teksnya memang yang dikirim orang itu. */
export async function periksaBukti(k: Klien, p: Pelaku, terlapor: string | null, B: Bukti[]) {
  const h = []; for (const b of B) { const m = (await k.query('select ruang, akun_id, cap, dibuat from chat_pesan where id=$1', [b.pesan])).rows[0]; const sah = m && m.akun_id === terlapor && (await lawan(k, p, m.ruang).catch(() => null)); h.push({ teks: b.teks, waktu: sah ? m.dibuat : null, pasti: !!sah && createHmac('sha256', Buffer.from(b.kunci, 'base64')).update(b.teks).digest('base64') === m.cap }); }
  return h;
}
export async function bersihkanChat(k: Klien) { await k.query("delete from chat_titipan where dibuat < now() - interval '60 days'"); await k.query("delete from chat_perangkat where terakhir < now() - interval '180 days'"); }
