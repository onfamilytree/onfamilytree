import type { OlmMachine } from '@matrix-org/matrix-sdk-crypto-wasm';
import { api, GalatApi } from '../../app/alat';
import { bacaKode, tulisKode } from '../aturan/pesan';
/** Enkripsi di perangkat, memakai pustaka enkripsi Matrix. Kunci pribadi disimpan di peramban ini dan tidak pernah dikirim. */
type Pustaka = typeof import('@matrix-org/matrix-sdk-crypto-wasm');
export type Ruang = { menikah?: boolean; id: string; jenis: 'saudara' | 'jodoh'; nama: string; hubungan: string; sasaran: string; sejak: string; lawan: string | null; siap: boolean; akhir: number; baru: number };
export type Pesan = { id: number; dari: string; waktu: string; teks: string | null; kunci?: string; sebab?: 'kunci' | 'cap' };
export type Daftar = { aku: string; ruang: Ruang[]; cadangan: { versi: number; kunci_publik: string } | null };
const b64 = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b))), dari64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function cap(kunci: string, teks: string) { const k = await crypto.subtle.importKey('raw', dari64(kunci), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return b64(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(teks))); }
const simpan = { baca: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } }, tulis: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* tanpa penyimpanan, perangkat dianggap baru setiap kali */ } } };
export class Mesin {
  private antre: Promise<unknown> = Promise.resolve(); private sampai = 0; private versi: Record<string, string> = {}; private versiCadangan = 0; hidup = true;
  private constructor(private P: Pustaka, private olm: OlmMachine, readonly aku: string, readonly alat: string) {}
  static async buka(aku: string): Promise<Mesin> {
    const P = await import('@matrix-org/matrix-sdk-crypto-wasm'); await P.initAsync();
    for (let i = 0; i < 2; i++) {
      const tempat = 'oft-gawai:' + aku, lama = i === 0 ? simpan.baca(tempat) : null, alat = lama ?? Array.from(crypto.getRandomValues(new Uint8Array(10)), (x) => 'ABCDEFGHJKMNPQRSTVWXYZ23456789'[x % 30]).join('');
      const olm = await P.OlmMachine.initialize(new P.UserId(aku), new P.DeviceId(alat), `oft-${aku}-${alat}`), m = new Mesin(P, olm, aku, alat);
      try { await m.jalankan(); simpan.tulis(tempat, alat); return m; } catch (e) { olm.close(); if (!(e instanceof GalatApi && e.kode === 'PERANGKAT_LAIN')) throw e; } // penyimpanan peramban terhapus sebagian: mulai sebagai perangkat baru
    }
    throw new Error('Chat belum bisa dibuka di perangkat ini.');
  }
  /** Satu pekerjaan pada satu waktu, supaya keadaan kunci tidak pernah berebut. */
  private urut<T>(f: () => Promise<T>): Promise<T> { const h = this.antre.then(f, f); this.antre = h.catch(() => {}); return h; }
  private async kirimkan(r: { id?: string | undefined; type: number; body?: string; event_type?: string }) {
    const { RequestType: R } = this.P, isi = JSON.parse(r.body ?? '{}'); let j: unknown = {};
    if (r.type === R.KeysUpload) j = await api('POST', 'kunciunggah', { perangkat: this.alat, isi }); else if (r.type === R.KeysQuery) j = await api('POST', 'kuncitanya', { isi }); else if (r.type === R.KeysClaim) j = await api('POST', 'kunciambil', { isi }); else if (r.type === R.ToDevice) j = await api('POST', 'titip', { jenis: r.event_type, isi }); else if (r.type === R.KeysBackup) j = await api('PATCH', 'cadangan', { versi: this.versiCadangan, isi });
    if (r.id) await this.olm.markRequestAsSent(r.id, r.type, JSON.stringify(j));
  }
  private async jalankan() { for (const r of await this.olm.outgoingRequests()) await this.kirimkan(r as never); }
  sinkron() {
    return this.urut(async () => {
      for (let putaran = 0; putaran < 5; putaran++) {
        const d = await api('POST', 'sinkron', { perangkat: this.alat, sampai: this.sampai }), { P } = this; if (d.asing) { await this.olm.markAllTrackedUsersAsDirty(); throw new Error('Perangkat ini sudah dikeluarkan dari chat.'); }
        const berubah = Object.keys(d.versi).filter((u) => this.versi[u] !== d.versi[u]); this.versi = d.versi;
        await this.olm.receiveSyncChanges(JSON.stringify(d.titipan), new P.DeviceLists(berubah.map((u) => new P.UserId(u))), new Map(Object.entries(d.jumlah as Record<string, number>)), new Set(d.cadanganUtuh ? ['signed_curve25519'] : []));
        this.sampai = d.sampai; await this.jalankan(); if (d.titipan.length < 100) break;
      }
      if (this.versiCadangan) for (let i = 0; i < 20; i++) { const r = await this.olm.backupRoomKeys(); if (!r) break; await this.kirimkan(r as never); }
    });
  }
  async baca(r: Ruang, sesudah: number): Promise<Pesan[]> {
    const L = (await api('GET', `ruang/${r.id}?sesudah=${sesudah}`)) as { id: number; dari: string; isi: object; cap: string; dibuat: string }[]; if (!L.length) return [];
    return this.urut(async () => { const { P } = this, h: Pesan[] = []; for (const m of L) {
      const dasar = { id: m.id, dari: m.dari, waktu: m.dibuat };
      try { const x = await this.olm.decryptRoomEvent(JSON.stringify({ type: 'm.room.encrypted', event_id: '$' + m.id, sender: m.dari, origin_server_ts: +new Date(m.dibuat), room_id: `!${r.id}:oft`, content: m.isi }), new P.RoomId(`!${r.id}:oft`), new P.DecryptionSettings(P.TrustRequirement.Untrusted)), c = JSON.parse(x.event).content as { body: string; fk: string };
        h.push((await cap(c.fk, c.body)) === m.cap ? { ...dasar, teks: c.body, kunci: c.fk } : { ...dasar, teks: null, sebab: 'cap' }); } catch { h.push({ ...dasar, teks: null, sebab: 'kunci' }); } }
      return h; });
  }
  kirim(r: Ruang, teks: string) {
    return this.urut(async () => { const { P } = this, orang = () => [new P.UserId(r.lawan!), new P.UserId(this.aku)], ruang = () => new P.RoomId(`!${r.id}:oft`);
      await this.olm.updateTrackedUsers(orang()); await this.jalankan(); const k = await this.olm.getMissingSessions(orang()); if (k) await this.kirimkan(k as never);
      const s = new P.EncryptionSettings(); s.sharingStrategy = P.CollectStrategy.allDevices(); for (const t of await this.olm.shareRoomKey(ruang(), orang(), s)) await this.kirimkan(t as never);
      const fk = b64(crypto.getRandomValues(new Uint8Array(32))), isi = JSON.parse(await this.olm.encryptRoomEvent(ruang(), 'm.room.message', JSON.stringify({ msgtype: 'm.text', body: teks, fk })));
      return api('POST', 'ruang/' + r.id, { perangkat: this.alat, isi, cap: await cap(fk, teks) }); });
  }
  /** K9: benar saat lawan bicara memakai perangkat yang belum pernah dilihat perangkat ini. */
  perangkatBaru(lawan: string) {
    return this.urut(async () => { await this.olm.updateTrackedUsers([new this.P.UserId(lawan)]); await this.jalankan(); const d = await this.olm.getUserDevices(new this.P.UserId(lawan)), kini = d.devices().map((x) => x.deviceId.toString() + ':' + (x.ed25519Key?.toBase64() ?? '')).sort(), tempat = `oft-kenal:${this.aku}:${lawan}`, lama = simpan.baca(tempat); simpan.tulis(tempat, JSON.stringify([...new Set([...(lama ? JSON.parse(lama) : []), ...kini])])); return lama !== null && kini.some((x) => !(JSON.parse(lama) as string[]).includes(x)); });
  }
  async punyaKode() { const k = await this.urut(() => this.olm.getBackupKeys()); return !!k.decryptionKey; }
  /** Menyambungkan cadangan yang sudah ada di perangkat ini. */
  async sambungCadangan(c: Daftar['cadangan']) { if (!c) return; await this.urut(async () => { const k = await this.olm.getBackupKeys(); if (!k.decryptionKey) return; if (k.decryptionKey.megolmV1PublicKey.publicKeyBase64 !== c.kunci_publik) return; this.versiCadangan = c.versi; await this.olm.enableBackupV1(c.kunci_publik, String(c.versi)); }); }
  async buatKode(): Promise<string> { const k = this.P.BackupDecryptionKey.createRandomKey(), publik = k.megolmV1PublicKey.publicKeyBase64, kode = tulisKode(dari64(k.toBase64())), { versi } = await api('POST', 'cadangan', { kunciPublik: publik }); await this.urut(async () => { this.versiCadangan = versi; await this.olm.saveBackupDecryptionKey(k, String(versi)); await this.olm.enableBackupV1(publik, String(versi)); }); await this.sinkron(); return kode; }
  async pulihkan(kode: string, c: NonNullable<Daftar['cadangan']>): Promise<number> {
    const b = bacaKode(kode); if (!b) throw new Error('Kode pemulihan terdiri dari 52 huruf dan angka. Periksa lagi.'); const k = this.P.BackupDecryptionKey.fromBase64(b64(b).replace(/=+$/, '')); if (k.megolmV1PublicKey.publicKeyBase64 !== c.kunci_publik) throw new Error('Kode pemulihan ini tidak cocok.');
    const L = (await api('GET', 'cadangan')) as { ruang: string; sesi: string; isi: { session_data: { ephemeral: string; mac: string; ciphertext: string } } }[], R = new Map<string, Map<string, unknown>>(); for (const x of L) { const s = x.isi.session_data; try { if (!R.has(x.ruang)) R.set(x.ruang, new Map()); R.get(x.ruang)!.set(x.sesi, JSON.parse(k.decryptV1(s.ephemeral, s.mac, s.ciphertext))); } catch { /* satu kunci rusak tidak menggagalkan yang lain */ } }
    await this.urut(async () => { await this.olm.importBackedUpRoomKeys(new Map([...R].map(([r, s]) => [new this.P.RoomId(r), s])), () => {}, String(c.versi)); this.versiCadangan = c.versi; await this.olm.saveBackupDecryptionKey(k, String(c.versi)); await this.olm.enableBackupV1(c.kunci_publik, String(c.versi)); }); return L.length;
  }
  tutup() { this.hidup = false; void this.urut(async () => this.olm.close()); }
}
let satu: Promise<Mesin> | undefined, lepas: (() => void) | undefined;
/** Satu mesin untuk satu tab. Tab kedua menunggu sampai tab pertama ditutup, karena keduanya memakai kunci yang sama. */
export function mesin(d: Daftar): Promise<Mesin> {
  return (satu ??= (async () => { if (navigator.locks) { const dapat = await new Promise<boolean>((ya) => { void navigator.locks.request('oft-chat', { ifAvailable: true }, (k) => { ya(!!k); return k ? new Promise<void>((s) => { lepas = s; }) : undefined; }); }); if (!dapat) throw new Error('Chat sedang terbuka di tab lain. Tutup tab itu dulu.'); } const m = await Mesin.buka(d.aku); await m.sambungCadangan(d.cadangan); await m.sinkron(); return m; })().catch((e) => { satu = undefined; lepas?.(); throw e; }));
}
