import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import pg from 'pg';
import { GET, POST, PATCH, DELETE } from '../app/api/[...jalur]/route.ts';
import { tutup, kolamApp, kolamPublik } from '../src/db.ts';
import { jalankanDaftarHapus, perbaruiAngkaPublik, tugasHarian } from '../src/layanan/privasi.ts';
import { segarkan, halamanMarga } from '../src/layanan/marga.ts';
import { kirimSatu } from '../src/layanan/surat.ts';
const S = 'http://localhost:3000'; let admin: pg.Pool;
type Orang = { kuki: string; id: string; email: string };
let nomorIp = 0; const ipBaru = () => { nomorIp++; return `10.${nomorIp >> 16}.${(nomorIp >> 8) & 255}.${nomorIp & 255}`; };
const kirim = async (m: string, jalur: string, kuki = '', isi?: unknown, asal = S, ip = ipBaru()) => { const f = { GET, POST, PATCH, DELETE }[m]!; const r = await f(new Request(`${S}/api/${jalur}`, { method: m, headers: { origin: asal, 'x-forwarded-for': ip, cookie: kuki, 'content-type': 'application/json' }, ...(isi === undefined ? (m === 'GET' ? {} : { body: '{}' }) : { body: JSON.stringify(isi) }) })); const t = await r.text(); return { s: r.status, d: t ? JSON.parse(t) : null, r }; };
const kodeDari = async (email: string) => /masukmu: (\d{6})/.exec((await admin.query("select isi from surat where ke=$1 and judul like 'Kode%' order by dibuat desc limit 1", [email])).rows[0].isi)![1];
async function masukkan(email: string) {
  expect((await kirim('POST', 'auth/email-otp/send-verification-otp', '', { email, type: 'sign-in' })).s).toBe(200);
  const h = await kirim('POST', 'auth/sign-in/email-otp', '', { email, otp: await kodeDari(email) }); expect(h.s).toBe(200);
  return h.r.headers.getSetCookie().map((x) => x.split(';')[0]).join('; ');
}
async function orangBaru(n: string, lahir = '1990-05-05', lagi: object = {}): Promise<Orang> { const email = n.toLowerCase().replace(/\W/g, '') + '@contoh.test', kuki = await masukkan(email), h = await kirim('POST', 'profil', kuki, { nama: n, lahir, jk: 'L', marga: 'Uji', kota: 'Surabaya', versiTeks: '1', ...lagi }); expect(h.s, JSON.stringify(h.d)).toBe(200); return { kuki, id: h.d.orang, email }; }
/** Kerabat baru: dicatat, diundang, lalu mendaftar lewat undangan */
async function kerabat(dari: Orang, relasi: object, n: string, lahir: string, terverifikasi = true) { const t = await kirim('POST', 'orang', dari.kuki, { terhadap: dari.id, nama: n, ...relasi }); expect(t.s, JSON.stringify(t.d)).toBe(200); const u = await kirim('POST', 'undang/' + t.d.id, dari.kuki, {}); expect(u.s).toBe(200); const o = await orangBaru(n, lahir, { undangan: new URL(u.d.tautan).searchParams.get('undangan') }); expect(o.id).toBe(t.d.id); if (terverifikasi) await tua(o.id); return o; }
const tua = (id: string, hari = 30) => admin.query("update orang set terverifikasi_pada = now() - make_interval(days => $2) where id=$1", [id, hari]);
const akui = async (pemohon: Orang, pengaku: Orang) => { const m = await kirim('POST', 'permintaan', pemohon.kuki, { penerima: pengaku.id }); expect(m.s, JSON.stringify(m.d)).toBe(200); return kirim('POST', 'permintaan/' + m.d.id, pengaku.kuki, { jawaban: 'ya' }); };
beforeAll(() => { admin = new pg.Pool({ connectionString: process.env.DATABASE_ADMIN_URL }); });
afterAll(async () => { await tutup(); await admin.end(); });

describe('masuk (A1, A2, A3, M25, O9)', () => {
  it('kode salah 5 kali mengunci, termasuk untuk kode yang benar', async () => {
    const email = 'kunci@contoh.test'; await kirim('POST', 'auth/email-otp/send-verification-otp', '', { email, type: 'sign-in' }); const benar = await kodeDari(email);
    for (let i = 0; i < 5; i++) expect((await kirim('POST', 'auth/sign-in/email-otp', '', { email, otp: benar === '000000' ? '000001' : '000000' })).s).toBeGreaterThanOrEqual(400);
    expect((await kirim('POST', 'auth/sign-in/email-otp', '', { email, otp: benar })).s).toBe(429);
  });
  it('kode ke-6 dalam satu jam tidak dikirim', async () => { const email = 'banjir@contoh.test'; for (let i = 0; i < 5; i++) await kirim('POST', 'auth/email-otp/send-verification-otp', '', { email, type: 'sign-in' }); expect((await kirim('POST', 'auth/email-otp/send-verification-otp', '', { email, type: 'sign-in' })).s).toBe(429); expect((await admin.query('select count(*)::int n from surat where ke=$1', [email])).rows[0].n).toBe(5); });
  it('satu jaringan dibatasi 20 kode per menit, jaringan lain tetap bisa', async () => { let h; for (let i = 0; i < 21; i++) h = await kirim('POST', 'auth/email-otp/send-verification-otp', '', { email: `jaringan${i}@contoh.test`, type: 'sign-in' }, S, '10.200.0.1'); expect(h!.s).toBe(429); expect((await kirim('POST', 'auth/email-otp/send-verification-otp', '', { email: 'lain@contoh.test', type: 'sign-in' })).s).toBe(200); });
  it('masa uji: hanya email terdaftar yang bisa masuk', async () => {
    process.env.EMAIL_UJI = 'Tamu@contoh.test, dua@contoh.test';
    try {
      const k = await kirim('POST', 'auth/email-otp/send-verification-otp', '', { email: 'asing@contoh.test', type: 'sign-in' });
      expect(k.s).toBe(403); expect((await admin.query("select 1 from surat where ke='asing@contoh.test'")).rowCount).toBe(0);
      expect((await kirim('POST', 'auth/sign-in/email-otp', '', { email: 'asing@contoh.test', otp: '123456' })).s).toBe(403);
      await masukkan('tamu@contoh.test');
    } finally { delete process.env.EMAIL_UJI; }
  });
  it('kode disimpan sebagai hash', async () => { const email = 'hash@contoh.test'; await kirim('POST', 'auth/email-otp/send-verification-otp', '', { email, type: 'sign-in' }); const k = await kodeDari(email); expect((await admin.query('select value from verification where identifier like $1', ['%' + email])).rows[0].value).not.toContain(k); });
  it('kuki tidak dibagikan ke alamat marga', async () => { const email = 'kuki@contoh.test'; await kirim('POST', 'auth/email-otp/send-verification-otp', '', { email, type: 'sign-in' }); const h = await kirim('POST', 'auth/sign-in/email-otp', '', { email, otp: await kodeDari(email) }); for (const c of h.r.headers.getSetCookie()) { expect(c.toLowerCase()).not.toContain('domain='); expect(c.toLowerCase()).toContain('httponly'); } });
  it('usia 17 diarahkan ke akun remaja, usia 12 ditolak', async () => { const k = await masukkan('muda@contoh.test'), y = new Date().getUTCFullYear(); expect((await kirim('POST', 'profil', k, { nama: 'M', lahir: `${y - 16}-01-01`, jk: 'P', versiTeks: '1' })).d.kode).toBe('REMAJA'); expect((await kirim('POST', 'profil', k, { nama: 'M', lahir: `${y - 11}-01-01`, jk: 'P', versiTeks: '1' })).d.kode).toBe('USIA'); });
  it('tanpa masuk ditolak, dan permintaan dari situs lain ditolak', async () => { expect((await kirim('GET', 'pohon')).s).toBe(401); const a = await orangBaru('Asal'); expect((await kirim('DELETE', 'akun', a.kuki, {}, 'https://jahat.test')).s).toBe(403); });
});

describe('pohon (B1, B4, B6, B13, B18 sampai B21)', () => {
  let a: Orang, ayah: string;
  beforeAll(async () => { a = await orangBaru('Budi', '1995-01-01'); ayah = (await kirim('POST', 'orang', a.kuki, { relasi: 'ayah', terhadap: a.id, nama: 'Hendra', wafat: true, lahirTahun: 1960 })).d.id; });
  it('ayah tersambung, dan ayah kedua ditolak', async () => { const t = (await kirim('GET', 'pohon', a.kuki)).d; expect(t.orang.find((o: { id: string }) => o.id === a.id).ortu).toEqual([ayah]); expect((await kirim('POST', 'orang', a.kuki, { relasi: 'ayah', terhadap: a.id, nama: 'Lain' })).d.kode).toBe('SUDAH_ADA'); });
  it('saudara seayah hanya tersambung ke ayah', async () => { const s = (await kirim('POST', 'orang', a.kuki, { relasi: 'saudara', terhadap: a.id, nama: 'Tono', jk: 'L', lewat: 'seayah' })).d.id; expect((await admin.query('select ortu from hubungan_anak where anak=$1', [s])).rows.map((x) => x.ortu)).toEqual([ayah]); });
  it('data mustahil ditolak', async () => { expect((await kirim('POST', 'orang', a.kuki, { relasi: 'anak', terhadap: ayah, nama: 'X', lahirTahun: 1950 })).d.kode).toBe('LAHIR_MUSTAHIL'); await expect(admin.query('insert into hubungan_anak (ortu, anak) values ($1,$2)', [a.id, ayah])).rejects.toThrow('GARIS_BERPUTAR'); });
  it('nama lengkap hilang setelah diundang, dan keluarga dekat hanya melihat nama panggilan (B26)', async () => {
    const kakek = (await kirim('POST', 'orang', a.kuki, { relasi: 'ayah', terhadap: ayah, nama: 'Kakek Pohon', wafat: true, lahirTahun: 1930 })).d.id, adikKakek = (await kirim('POST', 'orang', a.kuki, { relasi: 'saudara', terhadap: kakek, nama: 'Adik Kakek', jk: 'L', wafat: true })).d.id, om = (await kirim('POST', 'orang', a.kuki, { relasi: 'anak', terhadap: adikKakek, nama: 'Om Jauh', jk: 'L', wafat: true })).d.id;
    const jauh = await kerabat({ ...a, id: om }, { relasi: 'anak', jk: 'L' }, 'Sepupu Jauh', '1994-01-01');
    const x = (await kirim('POST', 'orang', a.kuki, { relasi: 'saudara', terhadap: a.id, nama: 'Rahasia Nama', jk: 'P', lahirTahun: 1997 })).d.id, u = await kirim('POST', 'undang/' + x, a.kuki, {}), lihat = async (o: Orang) => (await kirim('GET', 'pohon?naik=4', o.kuki)).d.orang.find((q: { id: string }) => q.id === x);
    expect(await lihat(a)).toMatchObject({ nama: null, panggilan: 'Rahasia', tersembunyi: true, lahirTahun: null, terverifikasi: false }); expect(await lihat(jauh)).toMatchObject({ nama: null, panggilan: null, tersembunyi: true });
    const tk = new URL(u.d.tautan).searchParams.get('undangan'); expect((await kirim('POST', 'undangan/tolak', '', { token: tk, panggilan: 'Ani' })).s).toBe(200); expect((await kirim('POST', 'undangan/tolak', '', { token: tk })).s).toBe(410);
    expect(await lihat(a)).toMatchObject({ nama: null, panggilan: 'Ani' }); expect(await lihat(jauh)).toMatchObject({ panggilan: null }); expect((await kirim('GET', 'data', a.kuki)).d.gedcom).not.toMatch(/Ani\b|Rahasia/);
    expect((await admin.query("select count(*)::int n from orang where nama='Rahasia Nama'")).rows[0].n + (await admin.query("select count(*)::int n from riwayat where baru::text like '%Rahasia%'")).rows[0].n).toBe(0); expect((await kirim('PATCH', 'orang/' + x, a.kuki, { versi: 0, nama: 'Tebak' })).s).toBe(404);
  });
  it('anak di bawah umur tidak bisa diundang', async () => { const x = (await kirim('POST', 'orang', a.kuki, { relasi: 'anak', terhadap: a.id, nama: 'Anak Undang', lahirTahun: new Date().getUTCFullYear() - 8 })).d.id; expect((await kirim('POST', 'undang/' + x, a.kuki, {})).d.kode).toBe('ANAK'); });
  it('menunggu, menolak, dan lewat waktu tidak bisa dibedakan oleh pengundang', async () => {
    const lihat: unknown[] = []; for (const [n, akhir] of [['Satu Tunggu', ''], ['Dua Tolak', 'tolak'], ['Tiga Lewat', 'lewat']]) { const x = (await kirim('POST', 'orang', a.kuki, { relasi: 'saudara', terhadap: a.id, nama: n, jk: 'P' })).d.id, u = await kirim('POST', 'undang/' + x, a.kuki, {}); if (akhir === 'tolak') await kirim('POST', 'undangan/tolak', '', { token: new URL(u.d.tautan).searchParams.get('undangan') }); if (akhir === 'lewat') { await admin.query("update orang set diundang_pada = now() - interval '366 days' where id=$1", [x]); await tugasHarian(); }
      const { id: _, ortu: __, panggilan, ...o } = (await kirim('GET', 'pohon', a.kuki)).d.orang.find((q: { id: string }) => q.id === x); expect(panggilan).toBe(n.split(' ')[0]); lihat.push([o, (await kirim('POST', 'undang/' + x, a.kuki, {})).d, (await kirim('PATCH', 'orang/' + x, a.kuki, { versi: 0, nama: 'Tebak' })).s]); }
    expect(lihat[1]).toEqual(lihat[0]); expect(lihat[2]).toEqual(lihat[0]);
  });
  it('anak di bawah umur hanya terlihat orang tuanya', async () => { const y = new Date().getUTCFullYear(); await kirim('POST', 'orang', a.kuki, { relasi: 'anak', terhadap: a.id, nama: 'Anak Kecil', lahirTahun: y - 5 }); expect(JSON.stringify((await kirim('GET', 'pohon', a.kuki)).d)).toContain('Anak Kecil'); const s = await kerabat(a, { relasi: 'saudara', jk: 'L' }, 'Paman Kecil', '1993-01-01'); expect(JSON.stringify((await kirim('GET', 'pohon?naik=3', s.kuki)).d)).not.toContain('Anak Kecil'); });
  it('orang di luar keluarga mendapat jawaban yang sama dengan data yang tidak ada', async () => { const z = await orangBaru('Orang Luar'), x = await kirim('GET', 'pohon?pusat=' + a.id, z.kuki), y = await kirim('GET', 'pohon?pusat=00000000-0000-4000-8000-000000000000', z.kuki); expect(x.s).toBe(404); expect(x.d).toEqual(y.d); expect((await kirim('PATCH', 'orang/' + ayah, z.kuki, { versi: 1, nama: 'Diubah' })).s).toBe(404); });
  it('simpanan dari versi lama ditolak tanpa menghapus isian orang lain', async () => { const v = (await admin.query('select versi from orang where id=$1', [ayah])).rows[0].versi; expect((await kirim('PATCH', 'orang/' + ayah, a.kuki, { versi: v, nama: 'Hendra Satu' })).s).toBe(200); const h = await kirim('PATCH', 'orang/' + ayah, a.kuki, { versi: v, nama: 'Hendra Dua' }); expect(h.s).toBe(409); expect(h.d.terbaru.nama).toBe('Hendra Satu'); });
  it('profil orang hidup hanya bisa diubah dirinya', async () => { const s = await kerabat(a, { relasi: 'saudara', jk: 'L' }, 'Punya Akun', '1992-01-01'); expect((await kirim('PATCH', 'orang/' + s.id, a.kuki, { versi: 2, nama: 'Iseng' })).s).toBe(404); });
});

describe('verifikasi (C1, C2, C3, C5, C9, C11, C14, C15)', () => {
  it('dua kerabat dan satu relawan membuat terverifikasi, lalu pencabutan mengembalikannya', async () => {
    const a = await orangBaru('Pemohon', '1995-01-01'), ibu = await kerabat(a, { relasi: 'ibu' }, 'Ibu Pemohon', '1965-01-01'), kakak = await kerabat(a, { relasi: 'saudara', jk: 'L' }, 'Kakak Pemohon', '1990-01-01');
    expect((await kirim('GET', 'aku', a.kuki)).d.verifikasi.perlu).toEqual({ kerabat: 2, relawan: 1 });
    expect((await akui(a, ibu)).s).toBe(200); expect((await akui(a, kakak)).s).toBe(200); expect((await kirim('GET', 'aku', a.kuki)).d.verifikasi.terverifikasi).toBe(false);
    const r = await orangBaru('Relawan Satu'); expect((await kirim('POST', 'relawan/' + a.id, r.kuki, { setuju: true, alasan: 'Kenal ibunya' })).s).toBe(404); await jadikan(r, 'relawan');
    expect((await kirim('POST', 'relawan/' + a.id, r.kuki, { setuju: true, alasan: '' })).s).toBe(422); expect((await kirim('POST', 'relawan/' + a.id, r.kuki, { setuju: true, alasan: 'Kenal ibunya' })).s).toBe(200); expect((await kirim('GET', 'aku', a.kuki)).d.verifikasi.terverifikasi).toBe(true);
    await jadikan(ibu, 'relawan'); expect((await kirim('POST', 'relawan/' + a.id, ibu.kuki, { setuju: true, alasan: 'Anak sendiri' })).d.kode).toBe('KELUARGA_SENDIRI');
    expect((await kirim('DELETE', 'pengakuan/' + a.id, kakak.kuki, { alasan: 'Salah orang' })).s).toBe(200); expect((await kirim('GET', 'aku', a.kuki)).d.verifikasi.terverifikasi).toBe(false);
    await expect(kolamApp().query('delete from jejak_petugas')).rejects.toThrow(/permission denied/);
  });
  it('keponakan tidak bisa mengakui, dan yang belum terverifikasi tidak bisa diminta', async () => { const a = await orangBaru('Paman Uji', '1970-01-01'), s = await kerabat(a, { relasi: 'saudara', jk: 'L' }, 'Adik Uji', '1972-01-01', false), k = await kerabat(s, { relasi: 'anak', jk: 'L' }, 'Keponakan Uji', '1999-01-01'); expect((await kirim('POST', 'permintaan', a.kuki, { penerima: k.id })).s).toBe(404); expect((await kirim('POST', 'permintaan', a.kuki, { penerima: s.id })).d.kode).toBe('BELUM_BISA'); });
  it('akun baru menunggu 7 hari, pengakuan ke-11 ditahan, dan tautan email tidak mengubah data', async () => {
    const a = await orangBaru('Jeda', '1995-01-01'), k = await kerabat(a, { relasi: 'saudara', jk: 'L' }, 'Kakak Jeda', '1990-01-01'); await tua(k.id, 2); const m = await kirim('POST', 'permintaan', a.kuki, { penerima: k.id });
    const surat = (await admin.query('select judul, isi from surat where tunggal=$1', ['minta:' + m.d.id])).rows[0]; expect(surat.judul).toBe('Jeda butuh bantuan verifikasimu'); expect(surat.isi).not.toMatch(/1995|Surabaya/);
    for (let i = 0; i < 10; i++) await kirim('GET', 'permintaan', k.kuki); expect((await admin.query('select status from permintaan where id=$1', [m.d.id])).rows[0].status).toBe('menunggu');
    expect((await kirim('POST', 'permintaan/' + m.d.id, k.kuki, { jawaban: 'ya' })).d.kode).toBe('JEDA'); await tua(k.id);
    await admin.query("with o as (insert into orang (nama) select 'x' || g from generate_series(1,10) g returning id) insert into pengakuan (pemohon, pengaku, jenis) select id, $1, 'kerabat' from o", [k.id]); expect((await kirim('POST', 'permintaan/' + m.d.id, k.kuki, { jawaban: 'ya' })).d.kode).toBe('PERLU_MODERATOR');
    expect((await kirim('POST', 'permintaan/' + m.d.id, k.kuki, { jawaban: 'tidak_kenal' })).s).toBe(200); expect((await kirim('GET', 'kerabat', a.kuki)).d.find((x: { id: string }) => x.id === k.id).status).toBe('menunggu'); expect((await kirim('POST', 'permintaan', a.kuki, { penerima: k.id })).d.kode).toBe('MENUNGGU');
  });
  it('dua jawaban bersamaan hanya tercatat satu', async () => { const a = await orangBaru('Balap', '1995-01-01'), k = await kerabat(a, { relasi: 'saudara', jk: 'L' }, 'Kakak Balap', '1990-01-01'), m = await kirim('POST', 'permintaan', a.kuki, { penerima: k.id }); const h = await Promise.all([1, 2, 3].map(() => kirim('POST', 'permintaan/' + m.d.id, k.kuki, { jawaban: 'ya' }))); expect(h.filter((x) => x.s === 200)).toHaveLength(1); });
});

describe('kode keluarga dan pernikahan (B25, D1)', () => {
  it('dua orang bernama dan bertanggal lahir sama punya kode berbeda, dan yang tercatat adalah pemilik kodenya', async () => {
    const a = await orangBaru('Suami', '1990-01-01'), s1 = await orangBaru('Sari', '1992-02-02'); const kuki = await masukkan('sari2@contoh.test'), h = await kirim('POST', 'profil', kuki, { nama: 'Sari', lahir: '1992-02-02', jk: 'P', versiTeks: '1' }), s2 = { kuki, id: h.d.orang };
    const k1 = (await kirim('GET', 'aku', s1.kuki)).d.kode, k2 = (await kirim('GET', 'aku', s2.kuki)).d.kode; expect(k1).toMatch(/^[2-9A-Z]{4}-[2-9A-Z]{4}$/); expect(k1).not.toBe(k2);
    expect((await kirim('POST', 'kode', a.kuki, { kode: k2.toLowerCase().replace('-', ' ') })).d.nama).toBe('Sari'); expect((await kirim('POST', 'kode', a.kuki, { kode: 'AAAA-AAAA' })).d.kode).toBe('KODE');
    const m = await kirim('POST', 'nikah', a.kuki, { kode: k2, tanggal: '2020-02-20' }); expect(m.s).toBe(200); expect((await kirim('GET', 'nikah', a.kuki)).d.aktif).toEqual([]);
    expect((await kirim('POST', 'nikah/' + m.d.id, s1.kuki, { setuju: true })).s).toBe(404); expect((await kirim('POST', 'nikah/' + m.d.id, s2.kuki, { setuju: true })).s).toBe(200); expect((await kirim('GET', 'nikah', a.kuki)).d.aktif).toEqual([{ nama: 'Sari', tanggal: '2020-02-20' }]); expect((await kirim('GET', 'nikah', s1.kuki)).d.aktif).toEqual([]);
    expect((await kirim('POST', 'nikah', a.kuki, { kode: k1 })).d.kode).toBe('SUDAH_MENIKAH'); const m2 = await kirim('POST', 'nikah', s1.kuki, { kode: (await kirim('GET', 'aku', a.kuki)).d.kode }); expect((await kirim('POST', 'nikah/' + m2.d.id, a.kuki, { setuju: true })).d.kode).toBe('PERLU_PASANGAN');
  });
  it('menebak kode berhenti setelah 20 percobaan', async () => { const a = await orangBaru('Penebak'); let h; for (let i = 0; i < 21; i++) h = await kirim('POST', 'kode', a.kuki, { kode: 'BBBB-BBB' + (i % 8 + 2) }); expect(h!.s).toBe(429); });
});

describe('halaman marga (G1, G5, G8, G14, M10, M25)', () => {
  const ikut = (o: Orang, marga: string) => kirim('POST', 'marga', o.kuki, { marga }), lihat = (s: string) => halamanMarga(kolamPublik(), s);
  const bertanya = async (d: string) => (await GET(new Request(`${S}/api/publik/alamat?domain=${d}`))).status;
  it('terbuka sendiri di orang kelima dari satu keluarga, termasuk ibu yang marganya berbeda', async () => {
    const a = await orangBaru('Marga Satu', '1995-01-01', { marga: 'Harapan' }), ayah = await kerabat(a, { relasi: 'ayah' }, 'Marga Ayah', '1962-01-01', false), ibu = await kerabat(a, { relasi: 'ibu' }, 'Marga Ibu', '1965-01-01', false), k1 = await kerabat(a, { relasi: 'saudara', jk: 'L' }, 'Marga Kakak', '1990-01-01', false), k2 = await kerabat(a, { relasi: 'saudara', jk: 'P' }, 'Marga Adik', '1998-01-01', false);
    await admin.query("update orang set marga = case when id = $1 then 'Lembayung' else 'Harapan' end where id = any($2)", [ibu.id, [ibu.id, ayah.id, k1.id, k2.id]]);
    expect((await lihat('harapan')).tahap).toBe('kosong'); expect((await ikut(ibu, 'Harapan')).d.kode).toBe('BUKAN_KERABAT');
    expect((await ikut(a, 'harapan')).s).toBe(200); await ikut(a, 'Harapan'); expect(await lihat('harapan')).toMatchObject({ nama: 'Harapan', tahap: 'diminta', peminta: 1, terkumpul: 1, terdaftar: null });
    const asing = await orangBaru('Marga Asing', '1980-01-01', { marga: 'Harapan' }); await ikut(asing, 'Harapan'); expect((await ikut(ibu, 'Harapan')).s).toBe(200); expect(await lihat('harapan')).toMatchObject({ tahap: 'antre', peminta: 3, terkumpul: 2 });
    await ikut(ayah, 'Harapan'); await ikut(k1, 'Harapan'); expect(await lihat('harapan')).toMatchObject({ tahap: 'antre', peminta: 5, terkumpul: 4 }); // lima orang, tapi satu bukan keluarganya
    await ikut(k2, 'Harapan'); const h = await lihat('harapan'); expect(h).toMatchObject({ tahap: 'terbuka', terkumpul: 5, terdaftar: '5', terverifikasi: '0', kota: [{ kota: 'Surabaya', teks: '5' }] }); expect(JSON.stringify(h)).not.toMatch(/Satu|Ibu|Ayah|Kakak/);
    expect((await admin.query("select count(*)::int n from surat where judul like 'Halaman marga Harapan%'")).rows[0].n).toBe(6); await kolamApp().query('select 1'); const c = await kolamApp().connect(); try { await segarkan(c, 'harapan'); } finally { c.release(); } expect((await admin.query("select count(*)::int n from surat where judul like 'Halaman marga Harapan%'")).rows[0].n).toBe(6);
  });
  it('kerabat melihat marga yang sedang dikumpulkan, orang lain tidak', async () => { const a = await orangBaru('Kumpul Satu', '1995-01-01', { marga: 'Senja' }), b = await kerabat(a, { relasi: 'ibu' }, 'Kumpul Ibu', '1965-01-01', false), z = await orangBaru('Kumpul Lain', '1990-01-01', { marga: 'Pagi' }); await ikut(a, 'Senja'); expect((await kirim('GET', 'marga', b.kuki)).d.daftar.map((m: { slug: string }) => m.slug)).toContain('senja'); expect((await kirim('GET', 'marga', z.kuki)).d.daftar.map((m: { slug: string }) => m.slug)).toEqual(['pagi']); });
  it('batal ikut dan hapus akun mengurangi hitungan', async () => { const a = await orangBaru('Batal Satu', '1995-01-01', { marga: 'Embun' }); await ikut(a, 'Embun'); expect((await kirim('DELETE', 'marga', a.kuki, { slug: 'embun' })).s).toBe(200); expect((await lihat('embun')).tahap).toBe('kosong'); await ikut(a, 'Embun'); await kirim('DELETE', 'akun', a.kuki); expect((await lihat('embun')).tahap).toBe('kosong'); });
  it('sertifikat hanya untuk marga yang diminta atau umum', async () => { const situs = process.env.SITUS_URL; process.env.SITUS_URL = 'https://contoh.test'; try { expect(await bertanya('harapan.contoh.test')).toBe(200); expect(await bertanya('nasution.contoh.test')).toBe(200); for (const d of ['admin.contoh.test', 'acakacak.contoh.test', 'a.harapan.contoh.test', 'nasution.lain.test', 'contoh.test', '']) expect(await bertanya(d), d).toBe(403); await admin.query("insert into alamat_aktif (slug) select 'isi' || g from generate_series(1,24) g"); expect(await bertanya('lubis.contoh.test')).toBe(403); expect(await bertanya('nasution.contoh.test')).toBe(200); expect(await bertanya('senja.contoh.test')).toBe(200); } finally { process.env.SITUS_URL = situs; } });
  it('cerita tayang setelah dibaca orang lain, tanpa nama lengkap orang hidup, dan hilang saat dilaporkan (G13)', async () => {
    const p = async (o: Orang, isi: object) => kirim('POST', 'cerita', o.kuki, { slug: 'harapan', judul: 'Dari kampung ke kota', isi: 'Kakek buyut merantau pada umur 19 tahun dan membuka toko kain di kota.', sumber: 'Cerita nenek', ...isi }), tayang = async () => (await kolamPublik().query("select judul from cerita_tayang where slug='harapan'")).rowCount;
    const o = async (n: string) => { const r = (await admin.query('select o.id, u.email from orang o join "user" u on u.id=o.akun_id where o.nama=$1', [n])).rows[0]; return { id: r.id, email: r.email, kuki: await masukkan(r.email) } as Orang; };
    const a = await o('Marga Satu'), b = await o('Marga Kakak'), z = await orangBaru('Cerita Luar', '1990-01-01', { marga: 'Lain' });
    expect((await p(z, {})).d.kode).toBe('BELUM_IKUT'); expect((await p(a, { isi: 'Toko kain itu sekarang diteruskan oleh Marga Kakak, cucu tertuanya, sampai hari ini.' })).d.kode).toBe('ORANG_HIDUP');
    const c = await p(a, {}); expect(c.s).toBe(200); expect(await tayang()).toBe(0); expect((await kirim('POST', 'cerita/' + c.d.id, a.kuki, { aksi: 'setuju' })).d.kode).toBe('PENULIS'); expect((await kirim('POST', 'cerita/' + c.d.id, z.kuki, { aksi: 'setuju' })).s).toBe(404);
    expect((await kirim('POST', 'cerita/' + c.d.id, b.kuki, { aksi: 'setuju' })).s).toBe(200); expect(await tayang()).toBe(1); expect((await kirim('DELETE', 'cerita/' + c.d.id, b.kuki)).s).toBe(404);
    expect((await kirim('POST', 'lapor', b.kuki, { jenis: 'cerita', sasaran: c.d.id, alasan: 'palsu' })).s).toBe(200); expect(await tayang()).toBe(0); expect((await kirim('POST', 'cerita/' + c.d.id, b.kuki, { aksi: 'setuju' })).d.kode).toBe('DITAHAN');
    await expect(kolamPublik().query('select * from cerita')).rejects.toThrow(/permission denied/); expect((await kirim('DELETE', 'cerita/' + c.d.id, a.kuki)).s).toBe(200);
  });
  it('nama milik situs tidak bisa diminta', async () => { const a = await orangBaru('Nakal', '1990-01-01', { marga: 'Admin' }); expect((await ikut(a, 'Admin')).d.kode).toBe('MARGA'); });
});

describe('privasi dan operasional (J2, J3, J7, M5, O2, O3, B4)', () => {
  it('unduhan memuat JSON dan GEDCOM tanpa nama yang belum setuju', async () => { const a = await orangBaru('Unduh', '1995-01-01'); await kirim('POST', 'orang', a.kuki, { relasi: 'ayah', terhadap: a.id, nama: 'Ayah Wafat', wafat: true }); const x = (await kirim('POST', 'orang', a.kuki, { relasi: 'saudara', terhadap: a.id, nama: 'Belum Setuju', jk: 'L' })).d.id; await kirim('POST', 'undang/' + x, a.kuki, {}); const d = (await kirim('GET', 'data', a.kuki)).d; expect(d.gedcom).toContain('1 NAME Ayah Wafat'); expect(d.gedcom).toMatch(/1 FAMC @F1@/); expect(d.gedcom.trim().endsWith('0 TRLR')).toBe(true); expect(JSON.stringify(d)).not.toContain('Belum Setuju'); });
  it('hapus akun menghilangkan nama di semua tabel, dan cadangan lama tidak memunculkannya lagi', async () => {
    const a = await orangBaru('Nama Unik Sekali', '1995-01-01'); await kirim('PATCH', 'orang/' + a.id, a.kuki, { versi: 1, nama: 'Nama Unik Sekali Dua' }); const cadangan = (await admin.query('select * from orang where id=$1', [a.id])).rows[0];
    expect((await kirim('DELETE', 'akun', a.kuki)).s).toBe(200); expect((await kirim('GET', 'aku', a.kuki)).s).toBe(401);
    const cari = async () => { let n = 0; const di: string[] = []; for (const t of (await admin.query("select format('%I.%I', schemaname, tablename) t from pg_tables where schemaname='public'")).rows) { const k = (await admin.query(`select x::text v from ${t.t} x where x::text ilike '%Nama Unik Sekali%' or x::text ilike '%namauniksekali@%'`)).rows; n += k.length; if (k.length) di.push(t.t + k[0].v); } if (n > 1 || di.some((x) => !x.startsWith("public.orang"))) console.log(di); return n; };
    expect(await cari()).toBe(0);
    const daftar = (await admin.query('select jenis, nomor from daftar_hapus where nomor=$1', [a.id])).rows; await admin.query("update orang set nama=$2, izin='setuju' where id=$1", [a.id, cadangan.nama]); expect(await cari()).toBe(1); await jalankanDaftarHapus(daftar); expect(await cari()).toBe(0);
  });
  it('hapus akun yang sudah tersambung menyisakan nama panggilan untuk keluarga dekat (J3, B26)', async () => {
    const ibu = await orangBaru('Ibu Tersambung', '1965-01-01'), anak = await kerabat(ibu, { relasi: 'anak', jk: 'L' }, 'Bintang Tersambung', '1995-01-01', false); expect((await kirim('GET', 'aku', anak.kuki)).d.terhubung).toBe(true);
    const h = await kirim('DELETE', 'akun', anak.kuki, { panggilan: 'Bin' }); expect(h.d).toEqual({ terhapus: true, panggilanTetapAda: true }); expect((await kirim('GET', 'aku', anak.kuki)).s).toBe(401);
    const o = (await kirim('GET', 'pohon', ibu.kuki)).d.orang.find((x: { id: string }) => x.id === anak.id); expect(o).toMatchObject({ nama: null, panggilan: 'Bin', tersembunyi: true, lahirTahun: null, terverifikasi: false });
    expect((await admin.query("select nama, marga, kota, lahir_tahun, akun_id from orang where id=$1", [anak.id])).rows[0]).toEqual({ nama: null, marga: null, kota: null, lahir_tahun: null, akun_id: null }); expect((await admin.query('select 1 from "user" where email=$1', [anak.email])).rowCount).toBe(0);
    const s = await orangBaru('Sendiri Saja', '1990-01-01'); await kirim('POST', 'orang', s.kuki, { relasi: 'ibu', terhadap: s.id, nama: 'Ibu Tercatat' }); expect((await kirim('GET', 'aku', s.kuki)).d.terhubung).toBe(false); expect((await kirim('DELETE', 'akun', s.kuki)).d.panggilanTetapAda).toBe(false); expect((await admin.query('select panggilan from orang where id=$1', [s.id])).rows[0].panggilan).toBeNull();
  });
  it('akun database publik tidak bisa membaca tabel orang', async () => { for (const t of ['orang', 'akun', '"user"', 'surat', 'riwayat']) await expect(kolamPublik().query(`select * from ${t} limit 1`)).rejects.toThrow(/permission denied/); await perbaruiAngkaPublik(); const h = await kirim('GET', 'publik/angka'); expect(h.s).toBe(200); for (const x of h.d) expect(Object.keys(x)).toEqual(['marga', 'kota', 'teks']); });
  it('surat yang gagal dicoba 3 kali, dan surat yang sama tidak dikirim dua kali', async () => { await admin.query('delete from surat'); await admin.query("insert into surat (ke, judul, isi) select 'x' || g || '@contoh.test', 'j', 'i' from generate_series(1,100) g"); const kena: string[] = [], pengirim = async (s: { ke: string }) => { kena.push(s.ke); }; await Promise.all([1, 2, 3, 4].map(async () => { while (await kirimSatu(kolamApp(), pengirim)); })); expect(kena).toHaveLength(100); expect(new Set(kena).size).toBe(100); await admin.query("insert into surat (ke, judul, isi) values ('gagal@contoh.test','j','i')"); let n = 0; while (await kirimSatu(kolamApp(), async () => { n++; throw new Error(); })); expect(n).toBe(3); });
  it('nama terhapus di hari ke-366 dan tidak lebih cepat', async () => { const a = await orangBaru('Setahun', '1990-01-01'), x = (await kirim('POST', 'orang', a.kuki, { relasi: 'saudara', terhadap: a.id, nama: 'Lama Menunggu', jk: 'L' })).d.id; await kirim('POST', 'undang/' + x, a.kuki, {}); const ada = async () => (await admin.query('select nama from orang where id=$1', [x])).rows[0].nama; await admin.query("update orang set diundang_pada = now() - interval '364 days' where id=$1", [x]); await tugasHarian(); expect(await ada()).toBe('Lama Menunggu'); await admin.query("update orang set diundang_pada = now() - interval '366 days' where id=$1", [x]); await tugasHarian(); expect(await ada()).toBeNull(); });
});

/** Memberi peran langsung di database, seperti yang dilakukan admin dari server */
const jadikan = async (o: Orang, peran: string, marga: string[] = ['']) => { await admin.query('update akun set peran=$2 where id=(select akun_id from orang where id=$1)', [o.id, peran]); if (peran === 'relawan') for (const m of marga) await admin.query('insert into tugas_relawan select akun_id, $2 from orang where id=$1', [o.id, m]); };
describe('petugas (I1 sampai I5, J6)', () => {
  let a: Orang, b: Orang, mod: Orang;
  beforeAll(async () => { a = await orangBaru('Pelapor', '1980-01-01'); b = await kerabat(a, { relasi: 'saudara', jk: 'L' }, 'Terlapor', '1982-01-01'); mod = await orangBaru('Moderator Satu', '1980-01-01'); await jadikan(mod, 'moderator'); });
  it('anggota tidak bisa membuka satu pun halaman petugas', async () => { for (const j of ['laporan', 'banding', 'petugas', 'penghapusan', 'relawan']) expect((await kirim('GET', j, a.kuki)).s, j).toBe(404); expect((await kirim('GET', 'petugas', mod.kuki)).s).toBe(404); });
  it('laporan ancaman di urutan atas, pelapor tidak terbuka, akun beku keluar saat itu juga, dan banding hanya sekali', async () => {
    const satu = await kirim('POST', 'lapor', a.kuki, { jenis: 'orang', sasaran: b.id, alasan: 'palsu' }), dua = await kirim('POST', 'lapor', a.kuki, { jenis: 'orang', sasaran: b.id, alasan: 'ancaman', isi: 'mengancam lewat telepon' }); expect(satu.d.nomor).toMatch(/^L-\d{5}$/);
    const l = await kirim('GET', 'laporan', mod.kuki); expect(l.d[0].nomor).toBe(dua.d.nomor); expect(l.d[0].lewat).toBe(false); expect(JSON.stringify(l.d)).not.toContain('Pelapor');
    expect((await kirim('POST', 'laporan/' + l.d[0].id, mod.kuki, { alasan: 'ok' })).s).toBe(422); const buka = await kirim('POST', 'laporan/' + l.d[0].id, mod.kuki, { alasan: 'memeriksa ancaman' }); expect(buka.d.orang.nama).toBe('Terlapor'); expect(JSON.stringify(buka.d)).not.toContain('Pelapor');
    expect((await kirim('POST', 'putusan/' + l.d[0].id, mod.kuki, { putusan: 'bekukan', alasan: 'ancaman terbukti' })).s).toBe(200); expect((await kirim('GET', 'aku', b.kuki)).s).toBe(401);
    expect((await admin.query('select count(*)::int n from jejak_petugas where berkas=$1', [l.d[0].id])).rows[0].n).toBe(2); await expect(kolamApp().query('delete from jejak_petugas')).rejects.toThrow(/permission denied/);
    const k = await masukkan(b.email); expect((await kirim('GET', 'aku', k)).d.kode).toBe('DIBEKUKAN'); expect((await kirim('POST', 'banding', k, { isi: 'Saya tidak pernah mengancam siapa pun.' })).s).toBe(200); expect((await kirim('POST', 'banding', k, { isi: 'Saya minta diperiksa lagi.' })).d.kode).toBe('SUDAH_BANDING');
    const m2 = await orangBaru('Moderator Dua', '1980-01-01'); await jadikan(m2, 'moderator'); const g = (await kirim('GET', 'banding', m2.kuki)).d[0]; expect((await kirim('POST', 'banding/' + g.id, mod.kuki, { terima: true, alasan: 'saya sendiri' })).d.kode).toBe('PETUGAS_LAIN'); expect((await kirim('POST', 'banding/' + g.id, m2.kuki, { terima: true, alasan: 'bukti kurang' })).s).toBe(200); expect((await kirim('GET', 'aku', k)).s).toBe(200);
    expect((await kirim('GET', 'kabar', a.kuki)).d.some((x: { teks: string }) => x.teks.includes(dua.d.nomor))).toBe(true);
  });
  it('orang di luar pohon tidak bisa dilaporkan lewat nomornya', async () => { const z = await orangBaru('Asing Lapor'); expect((await kirim('POST', 'lapor', z.kuki, { jenis: 'orang', sasaran: a.id, alasan: 'lain' })).s).toBe(404); });
  it('relawan hanya melihat marga tugasnya, dan admin bisa mencabutnya', async () => {
    const r = await orangBaru('Relawan Marga', '1980-01-01'), boss = await orangBaru('Admin Situs', '1980-01-01'), x = await orangBaru('Baru Satu', '1990-01-01', { marga: 'Senyap' }), y = await orangBaru('Baru Dua', '1990-01-01', { marga: 'Lainnya' }), kode = (await kirim('GET', 'aku', r.kuki)).d.kode; await jadikan(boss, 'admin');
    expect((await kirim('POST', 'petugas', boss.kuki, { kode, peran: 'relawan', marga: ['Senyap'], alasan: 'penjaga marga' })).s).toBe(200); const daftar = (await kirim('GET', 'relawan', r.kuki)).d.map((o: { id: string }) => o.id); expect(daftar).toContain(x.id); expect(daftar).not.toContain(y.id); expect((await kirim('POST', 'relawan/' + y.id, r.kuki, { setuju: true, alasan: 'kenal baik' })).s).toBe(404); expect((await kirim('POST', 'relawan/' + x.id, r.kuki, { setuju: true, alasan: 'kenal baik' })).s).toBe(200);
    await kirim('POST', 'petugas', boss.kuki, { kode, peran: 'anggota', alasan: 'sudah selesai' }); expect((await kirim('GET', 'relawan', r.kuki)).s).toBe(404);
  });
  it('minta dihapus tanpa akun mendapat nomor, dan namanya hilang setelah diproses', async () => {
    const x = (await kirim('POST', 'orang', a.kuki, { relasi: 'saudara', terhadap: a.id, nama: 'Tidak Mau', jk: 'L' })).d.id, h = await kirim('POST', 'publik/hapus', '', { nama: 'Tidak Mau', kontak: 'mau@contoh.test' }); expect(h.d.nomor).toMatch(/^H-\d{5}$/);
    const p = (await kirim('GET', 'penghapusan', mod.kuki)).d.find((y: { nomor: string }) => y.nomor === h.d.nomor), c = await kirim('POST', 'penghapusan/' + p.id, mod.kuki, { cari: 'tidak m', alasan: 'mencocokkan' }); expect(c.d.map((y: { id: string }) => y.id)).toContain(x); expect((await kirim('POST', 'penghapusan/' + p.id, mod.kuki, { orang: x, alasan: 'identitas cocok' })).s).toBe(200);
    expect((await admin.query("select 1 from orang where nama='Tidak Mau' union all select 1 from permintaan_hapus where nama='Tidak Mau'")).rowCount).toBe(0);
  });
});
describe('isi pohon dan privasi lanjutan (B2, B5, B7, B12, B14, B17, J1, J4, N1, A11, C7)', () => {
  let a: Orang, kakak: Orang, ayah: string;
  beforeAll(async () => { a = await orangBaru('Lengkap Satu', '1990-01-01'); ayah = (await kirim('POST', 'orang', a.kuki, { relasi: 'ayah', terhadap: a.id, nama: 'Ayah Lengkap', wafat: true, lahirTahun: 1950 })).d.id; kakak = await kerabat(a, { relasi: 'saudara', jk: 'L' }, 'Kakak Lengkap', '1988-01-01'); });
  const isi = async (o: Orang, id: string) => (await kirim('GET', 'orang/' + id, o.kuki)).d;
  it('perubahan bisa dilihat dan dikembalikan', async () => {
    const v = (await isi(a, ayah)).versi; expect((await kirim('PATCH', 'orang/' + ayah, a.kuki, { versi: v, nama: 'Salah Ketik', gelar: 'Sutan', wafatTahun: 2001, makam: 'Padang' })).s).toBe(200); expect((await isi(a, ayah)).gelar).toBe('Sutan');
    const r = (await kirim('GET', 'riwayat/' + ayah, a.kuki)).d; expect(r[0]).toMatchObject({ tindakan: 'ubah', oleh: 'Kamu', bisa: true }); expect((await kirim('POST', 'riwayat/' + ayah, a.kuki, { nomor: r[0].id, versi: v + 1 })).s).toBe(200); const s = await isi(a, ayah); expect(s.nama).toBe('Ayah Lengkap'); expect(s.gelar).toBeNull(); expect(s.wafatTahun).toBeNull();
    expect((await kirim('PATCH', 'orang/' + ayah, a.kuki, { versi: s.versi, wafatTahun: 1940 })).d.kode).toBe('WAFAT');
  });
  it('anak kandung orang wafat boleh mengubah, cucu keponakan hanya mengusulkan', async () => {
    expect((await isi(kakak, ayah)).bolehUbah).toBe(true); const buyut = (await kirim('POST', 'orang', a.kuki, { relasi: 'ayah', terhadap: ayah, nama: 'Kakek L', wafat: true })).d.id, adik = (await kirim('POST', 'orang', a.kuki, { relasi: 'saudara', terhadap: buyut, nama: 'Adik Kakek L', jk: 'L', wafat: true })).d.id;
    expect((await isi(kakak, adik)).bolehUbah).toBe(false); expect((await kirim('PATCH', 'orang/' + adik, kakak.kuki, { versi: 1, nama: 'X' })).s).toBe(404); expect((await kirim('POST', 'koreksi/' + adik, kakak.kuki, { nama: 'Adik Kakek Lengkap', catatan: 'dari nisan' })).s).toBe(200);
    const k = (await isi(a, adik)).koreksi[0]; expect(k.isi.nama).toBe('Adik Kakek Lengkap'); expect((await kirim('POST', 'usulan/' + k.id, kakak.kuki, { terima: true })).s).toBe(404); expect((await kirim('POST', 'usulan/' + k.id, a.kuki, { terima: true })).s).toBe(200); expect((await isi(a, adik)).nama).toBe('Adik Kakek Lengkap');
  });
  it('jenis hubungan hanya terlihat orang itu dan orang tuanya', async () => { const x = (await kirim('POST', 'orang', a.kuki, { relasi: 'anak', terhadap: ayah, nama: 'Anak Angkat', jenis: 'angkat', jk: 'L', lahirTahun: 1985 })).d.id; expect((await isi(a, x)).jenis).toEqual([]); expect((await isi(a, a.id)).jenis).toHaveLength(1); });
  it('orang yang salah dicatat bisa dihapus, kecuali memutus kerabat lain', async () => { const x = (await kirim('POST', 'orang', a.kuki, { relasi: 'saudara', terhadap: a.id, nama: 'Salah Orang', jk: 'L' })).d.id; expect((await kirim('DELETE', 'orang/' + ayah, a.kuki)).d.kode).toBe('MASIH_TERSAMBUNG'); expect((await kirim('DELETE', 'orang/' + x, kakak.kuki)).s).toBe(404); expect((await kirim('DELETE', 'orang/' + x, a.kuki)).s).toBe(200); });
  it('yang disembunyikan tampak seperti belum menjawab undangan', async () => {
    const lihat = async () => (await kirim('GET', 'pohon', a.kuki)).d.orang.find((o: { id: string }) => o.id === kakak.id), kode = (await kirim('GET', 'aku', kakak.kuki)).d.kode; expect((await lihat()).nama).toBe('Kakak Lengkap');
    await kirim('POST', 'sembunyi', kakak.kuki, { dari: a.id, ya: true }); const s = await lihat(), z = (await kirim('POST', 'orang', a.kuki, { relasi: 'saudara', terhadap: a.id, nama: 'Belum Jawab', jk: 'L' })).d.id; await kirim('POST', 'undang/' + z, a.kuki, {}); const w = (await kirim('GET', 'pohon', a.kuki)).d.orang.find((o: { id: string }) => o.id === z);
    expect({ ...s, id: 0, panggilan: 0, ortu: 0 }).toEqual({ ...w, id: 0, panggilan: 0, ortu: 0 }); expect(s.panggilan).toBe('Kakak'); expect((await kirim('POST', 'undang/' + kakak.id, a.kuki, {})).d).toEqual((await kirim('POST', 'undang/' + z, a.kuki, {})).d); expect((await kirim('POST', 'kode', a.kuki, { kode })).d.kode).toBe('KODE'); expect((await kirim('GET', 'kerabat', a.kuki)).d.some((x: { id: string }) => x.id === kakak.id)).toBe(false);
    await kirim('POST', 'sembunyi', kakak.kuki, { dari: a.id, ya: false }); expect((await lihat()).nama).toBe('Kakak Lengkap');
  });
  it('profil kenangan setelah tiga kerabat, dan pemiliknya bisa membatalkan', async () => {
    const d = await kerabat(a, { relasi: 'saudara', jk: 'L' }, 'Kabar Dua', '1987-01-01'), e = await kerabat(a, { relasi: 'saudara', jk: 'L' }, 'Kabar Tiga', '1986-01-01'); await tua(a.id);
    expect((await kirim('POST', 'wafat/' + kakak.id, a.kuki)).d).toMatchObject({ kabar: 1, wafat: false }); expect((await kirim('POST', 'wafat/' + kakak.id, a.kuki)).d.kabar).toBe(1); await kirim('POST', 'wafat/' + kakak.id, d.kuki); expect((await kirim('POST', 'wafat/' + kakak.id, e.kuki)).d.wafat).toBe(true); expect((await kirim('GET', 'aku', kakak.kuki)).d.wafat).toBe(true);
    await kirim('POST', 'hidup', kakak.kuki); expect((await kirim('GET', 'aku', kakak.kuki)).d.wafat).toBe(false);
  });
  it('marga anak mengikuti budaya: Minangkabau dari ibu, Batak dari ayah', async () => {
    for (const [budaya, harap] of [['minang', 'Koto'], ['batak', 'Sinaga']]) { const o = await orangBaru('Budaya ' + budaya, '1970-01-01', { marga: 'Sinaga' }), istri = (await kirim('POST', 'orang', o.kuki, { relasi: 'pasangan', terhadap: o.id, nama: 'Istri', jk: 'P', marga: 'Koto' })).d.id; await kirim('PATCH', 'orang/' + o.id, o.kuki, { versi: 1, budaya }); const x = (await kirim('POST', 'orang', o.kuki, { relasi: 'anak', terhadap: o.id, pasangan: istri, nama: 'Anak', jk: 'L', lahirTahun: 1990 })).d.id; expect((await admin.query('select marga from orang where id=$1', [x])).rows[0].marga).toBe(harap); }
  });
  it('email yang hilang diganti setelah dua kerabat dan 72 jam, dan bisa dibatalkan pemiliknya', async () => {
    const d = await kerabat(a, { relasi: 'saudara', jk: 'L' }, 'Hilang Email', '1984-01-01'), kode = (await kirim('GET', 'aku', d.kuki)).d.kode, baru = await masukkan('emailbaru@contoh.test'); expect((await kirim('POST', 'pulih', baru, { kode })).d).toEqual((await kirim('POST', 'pulih', baru, { kode: 'AAAA-AAAA' })).d);
    const g = (await kirim('GET', 'pemulihan', a.kuki)).d.find((x: { nama: string }) => x.nama === 'Hilang Email'); expect((await kirim('POST', 'pemulihan/' + g.id, a.kuki, { ya: true })).d.berlaku).toBe(false); expect((await kirim('POST', 'pemulihan/' + g.id, a.kuki, { ya: true })).s).toBe(404); expect((await kirim('POST', 'pemulihan/' + g.id, kakak.kuki, { ya: true })).d.berlaku).toBe(true);
    await tugasHarian(); expect((await kirim('GET', 'aku', d.kuki)).s).toBe(200); await admin.query("update ganti_email set berlaku=now() - interval '1 minute' where id=$1", [g.id]); await tugasHarian(); expect((await kirim('GET', 'aku', d.kuki)).s).toBe(401); expect((await kirim('GET', 'aku', await masukkan('emailbaru@contoh.test'))).d.orang).toBe(d.id);
    const lagi = await masukkan('emaillagi@contoh.test'), k2 = await masukkan('emailbaru@contoh.test'); await kirim('POST', 'pulih', lagi, { kode }); expect((await kirim('GET', 'aku', k2)).d.pulih).not.toBeNull(); expect((await kirim('DELETE', 'pulih', k2)).s).toBe(200); expect((await kirim('GET', 'aku', k2)).d.pulih).toBeNull();
  });
  it('pengingat mingguan digabung, paling banyak dua kali, dan bisa dimatikan', async () => {
    const x = await orangBaru('Ingat Penerima', '1980-01-01'), y = await kerabat(x, { relasi: 'saudara', jk: 'L' }, 'Ingat Satu', '1981-01-01', false), w = await kerabat(x, { relasi: 'saudara', jk: 'L' }, 'Ingat Dua', '1982-01-01', false); await tua(x.id); for (const o of [y, w]) await kirim('POST', 'permintaan', o.kuki, { penerima: x.id });
    const n = async () => (await admin.query("select count(*)::int n from surat where ke=$1 and judul like 'Ada kerabat%'", [x.email])).rows[0].n, mundur = (h: number) => admin.query('update permintaan set dibuat = now() - make_interval(days => $2) where penerima=$1', [x.id, h]); await tugasHarian(); expect(await n()).toBe(0); await mundur(8); await tugasHarian(); expect(await n()).toBe(1); await admin.query("update surat set tunggal=tunggal || ':lama' where ke=$1", [x.email]); await mundur(15); await tugasHarian(); expect(await n()).toBe(2); await admin.query("update surat set tunggal=tunggal || ':lama2' where ke=$1", [x.email]); await mundur(40); await tugasHarian(); expect(await n()).toBe(2);
  });
});

describe('foto dan isi situs (A10, G7, M4, M22)', () => {
  const gambar = async (w = 40, h = 30) => (await import('sharp')).default({ create: { width: w, height: h, channels: 3, background: '#a33' } }).withExif({ IFD0: { ImageDescription: 'rahasia-lokasi' }, IFD3: { GPSLatitudeRef: 'N' } }).jpeg().toBuffer();
  const unggah = async (jalur: string, o: Orang, b: Buffer, lagi: Record<string, string> = {}) => { const f = new FormData(); f.set('foto', new Blob([new Uint8Array(b)])); for (const [k, v] of Object.entries(lagi)) f.set(k, v); const r = await POST(new Request(`${S}/api/${jalur}`, { method: 'POST', headers: { origin: S, cookie: o.kuki, 'x-forwarded-for': ipBaru() }, body: f })); return { s: r.status, d: await r.json() }; };
  const buka = async (id: string, o: Orang) => { const r = await GET(new Request(`${S}/api/foto/${id}`, { headers: { cookie: o.kuki } })); return { s: r.status, b: Buffer.from(await r.arrayBuffer()) }; };
  it('foto disusun ulang tanpa data kamera, dan hanya terlihat yang boleh melihat namanya', async () => {
    const a = await orangBaru('Foto Satu'), b = await kerabat(a, { relasi: 'saudara', jk: 'L' }, 'Foto Dua', '1991-01-01'), z = await orangBaru('Foto Asing'), g = await gambar(); expect(g.toString('latin1')).toContain('rahasia-lokasi');
    const f = await unggah('foto/' + a.id, a, g); expect(f.s, JSON.stringify(f.d)).toBe(200); const l = await buka(f.d.foto, b); expect(l.s).toBe(200); expect(l.b.toString('latin1')).not.toContain('rahasia-lokasi'); expect(l.b.subarray(8, 12).toString()).toBe('WEBP'); expect((await buka(f.d.foto, z)).s).toBe(404);
    await kirim('POST', 'sembunyi', a.kuki, { dari: b.id, ya: true }); expect((await buka(f.d.foto, b)).s).toBe(404); expect((await unggah('foto/' + a.id, b, g)).s).toBeGreaterThanOrEqual(400);
    expect((await unggah('foto/' + a.id, a, Buffer.from('bukan gambar'))).d.kode).toBe('BUKAN_FOTO'); expect((await unggah('foto/' + a.id, a, Buffer.alloc(5 * 1024 * 1024 + 1))).d.kode).toBe('FOTO_BESAR'); await kirim('DELETE', 'akun', a.kuki, {}); expect((await admin.query('select 1 from foto where id=$1', [f.d.foto])).rowCount).toBe(0);
  });
  it('foto cerita baru terlihat umum setelah ceritanya tayang', async () => {
    const o = await orangBaru('Foto Cerita', '1980-01-01', { marga: 'Gambar' }), b = await kerabat(o, { relasi: 'saudara', jk: 'L' }, 'Pembaca Foto', '1982-01-01'); for (const x of [o, b]) await kirim('POST', 'marga', x.kuki, { marga: 'Gambar' }); await admin.query("update marga set dibuka=now() where slug='gambar'"); const c = (await kirim('POST', 'cerita', o.kuki, { slug: 'gambar', judul: 'Rumah lama', isi: 'Rumah ini dibangun sekitar tahun lima puluhan oleh kakek.', sumber: 'Cerita nenek' })).d.id;
    expect((await unggah('fotocerita/' + c, o, await gambar())).d.kode).toBe('KETERANGAN'); const f = (await unggah('fotocerita/' + c, o, await gambar(), { keterangan: 'Rumah lama', sumber: 'Album' })).d.foto, umum = async () => (await kolamPublik().query('select 1 from foto_tayang where id=$1', [f])).rowCount; expect(await umum()).toBe(0); await kirim('POST', 'cerita/' + c, b.kuki, { aksi: 'setuju' }); expect(await umum()).toBe(1); await expect(kolamPublik().query('select * from foto')).rejects.toThrow(/permission denied/);
    await unggah('fotocerita/' + c, o, await gambar(), { keterangan: 'Halaman', sumber: 'Album' }); expect(await umum()).toBe(0);
  });
  it('admin mengubah tulisan tanpa kode, perubahannya bisa dikembalikan, dan yang belum tayang tidak terbaca umum', async () => {
    const b = await orangBaru('Admin Isi'), z = await orangBaru('Bukan Admin'); await jadikan(b, 'admin'); const d = { judul: 'Marga dan kampung asal', kategori: 'Budaya', ringkas: '', isi: 'Isi pertama yang cukup panjang untuk disimpan di sini.', sumber: 'Buku contoh', pemeriksa: '', urut: 1, tayang: false }; expect((await kirim('POST', 'tulisan', z.kuki, d)).s).toBe(404); const s = (await kirim('POST', 'tulisan', b.kuki, d)).d.slug, umum = async () => (await kolamPublik().query('select isi from tulisan_tayang where slug=$1', [s])).rows[0]?.isi; expect(await umum()).toBeUndefined();
    await kirim('POST', 'tulisan', b.kuki, { ...d, slug: s, tayang: true }); expect(await umum()).toContain('pertama'); await kirim('POST', 'tulisan', b.kuki, { ...d, slug: s, tayang: true, isi: 'Isi kedua yang juga cukup panjang untuk disimpan di sini.' }); expect(await umum()).toContain('kedua'); const r = (await kirim('GET', 'isi', b.kuki)).d.riwayat; await kirim('POST', 'riwayatisi', b.kuki, { nomor: Number(r[0].id) }); expect(await umum()).toContain('pertama'); await expect(kolamPublik().query('select * from tulisan')).rejects.toThrow(/permission denied/);
  });
});
