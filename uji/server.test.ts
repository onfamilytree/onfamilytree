import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import pg from 'pg';
import { GET, POST, PATCH, DELETE } from '../app/api/[...jalur]/route.ts';
import { tutup, kolamApp, kolamPublik } from '../src/db.ts';
import { jalankanDaftarHapus, perbaruiAngkaPublik, tugasHarian } from '../src/layanan/privasi.ts';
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
  it('nama kerabat hidup hilang dari semua orang setelah diundang, termasuk pengundang', async () => { const x = (await kirim('POST', 'orang', a.kuki, { relasi: 'saudara', terhadap: a.id, nama: 'Rahasia Nama', jk: 'P' })).d.id; expect(JSON.stringify((await kirim('GET', 'pohon', a.kuki)).d)).toContain('Rahasia Nama'); const u = await kirim('POST', 'undang/' + x, a.kuki, {}); expect(JSON.stringify((await kirim('GET', 'pohon', a.kuki)).d)).not.toContain('Rahasia Nama'); const tk = new URL(u.d.tautan).searchParams.get('undangan'); expect((await kirim('POST', 'undangan/tolak', '', { token: tk })).s).toBe(200); expect((await kirim('POST', 'undangan/tolak', '', { token: tk })).s).toBe(410); expect((await admin.query("select count(*)::int n from orang where nama='Rahasia Nama'")).rows[0].n + (await admin.query("select count(*)::int n from riwayat where baru::text like '%Rahasia Nama%'")).rows[0].n).toBe(0); });
  it('menunggu, menolak, dan lewat waktu tidak bisa dibedakan oleh pengundang', async () => {
    const lihat: unknown[] = []; for (const [n, akhir] of [['Satu Tunggu', ''], ['Dua Tolak', 'tolak'], ['Tiga Lewat', 'lewat']]) { const x = (await kirim('POST', 'orang', a.kuki, { relasi: 'saudara', terhadap: a.id, nama: n, jk: 'P' })).d.id, u = await kirim('POST', 'undang/' + x, a.kuki, {}); if (akhir === 'tolak') await kirim('POST', 'undangan/tolak', '', { token: new URL(u.d.tautan).searchParams.get('undangan') }); if (akhir === 'lewat') { await admin.query("update orang set diundang_pada = now() - interval '366 days' where id=$1", [x]); await tugasHarian(); }
      const { id: _, ortu: __, ...o } = (await kirim('GET', 'pohon', a.kuki)).d.orang.find((q: { id: string }) => q.id === x); lihat.push([o, (await kirim('POST', 'undang/' + x, a.kuki, {})).d, (await kirim('PATCH', 'orang/' + x, a.kuki, { versi: 0, nama: 'Tebak' })).s]); }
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
    const r = await orangBaru('Relawan Satu'); expect((await kirim('POST', 'relawan/' + a.id, r.kuki, { setuju: true, alasan: 'Kenal ibunya' })).s).toBe(404); await admin.query("update akun set peran='relawan' where id=(select akun_id from orang where id=$1)", [r.id]);
    expect((await kirim('POST', 'relawan/' + a.id, r.kuki, { setuju: true, alasan: '' })).s).toBe(422); expect((await kirim('POST', 'relawan/' + a.id, r.kuki, { setuju: true, alasan: 'Kenal ibunya' })).s).toBe(200); expect((await kirim('GET', 'aku', a.kuki)).d.verifikasi.terverifikasi).toBe(true);
    await admin.query("update akun set peran='relawan' where id=(select akun_id from orang where id=$1)", [ibu.id]); expect((await kirim('POST', 'relawan/' + a.id, ibu.kuki, { setuju: true, alasan: 'Anak sendiri' })).d.kode).toBe('KELUARGA_SENDIRI');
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

describe('privasi dan operasional (J2, J3, J7, M5, O2, O3, B4)', () => {
  it('unduhan memuat JSON dan GEDCOM tanpa nama yang belum setuju', async () => { const a = await orangBaru('Unduh', '1995-01-01'); await kirim('POST', 'orang', a.kuki, { relasi: 'ayah', terhadap: a.id, nama: 'Ayah Wafat', wafat: true }); const x = (await kirim('POST', 'orang', a.kuki, { relasi: 'saudara', terhadap: a.id, nama: 'Belum Setuju', jk: 'L' })).d.id; await kirim('POST', 'undang/' + x, a.kuki, {}); const d = (await kirim('GET', 'data', a.kuki)).d; expect(d.gedcom).toContain('1 NAME Ayah Wafat'); expect(d.gedcom).toMatch(/1 FAMC @F1@/); expect(d.gedcom.trim().endsWith('0 TRLR')).toBe(true); expect(JSON.stringify(d)).not.toContain('Belum Setuju'); });
  it('hapus akun menghilangkan nama di semua tabel, dan cadangan lama tidak memunculkannya lagi', async () => {
    const a = await orangBaru('Nama Unik Sekali', '1995-01-01'); await kirim('PATCH', 'orang/' + a.id, a.kuki, { versi: 1, nama: 'Nama Unik Sekali Dua' }); const cadangan = (await admin.query('select * from orang where id=$1', [a.id])).rows[0];
    expect((await kirim('DELETE', 'akun', a.kuki)).s).toBe(200); expect((await kirim('GET', 'aku', a.kuki)).s).toBe(401);
    const cari = async () => { let n = 0; const di: string[] = []; for (const t of (await admin.query("select format('%I.%I', schemaname, tablename) t from pg_tables where schemaname='public'")).rows) { const k = (await admin.query(`select x::text v from ${t.t} x where x::text ilike '%Nama Unik Sekali%' or x::text ilike '%namauniksekali@%'`)).rows; n += k.length; if (k.length) di.push(t.t + k[0].v); } if (n > 1 || di.some((x) => !x.startsWith("public.orang"))) console.log(di); return n; };
    expect(await cari()).toBe(0);
    const daftar = (await admin.query('select jenis, nomor from daftar_hapus where nomor=$1', [a.id])).rows; await admin.query("update orang set nama=$2, izin='setuju' where id=$1", [a.id, cadangan.nama]); expect(await cari()).toBe(1); await jalankanDaftarHapus(daftar); expect(await cari()).toBe(0);
  });
  it('akun database publik tidak bisa membaca tabel orang', async () => { for (const t of ['orang', 'akun', '"user"', 'surat', 'riwayat']) await expect(kolamPublik().query(`select * from ${t} limit 1`)).rejects.toThrow(/permission denied/); await perbaruiAngkaPublik(); const h = await kirim('GET', 'publik/angka'); expect(h.s).toBe(200); for (const x of h.d) expect(Object.keys(x)).toEqual(['marga', 'kota', 'teks']); });
  it('surat yang gagal dicoba 3 kali, dan surat yang sama tidak dikirim dua kali', async () => { await admin.query('delete from surat'); await admin.query("insert into surat (ke, judul, isi) select 'x' || g || '@contoh.test', 'j', 'i' from generate_series(1,100) g"); const kena: string[] = [], pengirim = async (s: { ke: string }) => { kena.push(s.ke); }; await Promise.all([1, 2, 3, 4].map(async () => { while (await kirimSatu(kolamApp(), pengirim)); })); expect(kena).toHaveLength(100); expect(new Set(kena).size).toBe(100); await admin.query("insert into surat (ke, judul, isi) values ('gagal@contoh.test','j','i')"); let n = 0; while (await kirimSatu(kolamApp(), async () => { n++; throw new Error(); })); expect(n).toBe(3); });
  it('nama terhapus di hari ke-366 dan tidak lebih cepat', async () => { const a = await orangBaru('Setahun', '1990-01-01'), x = (await kirim('POST', 'orang', a.kuki, { relasi: 'saudara', terhadap: a.id, nama: 'Lama Menunggu', jk: 'L' })).d.id; await kirim('POST', 'undang/' + x, a.kuki, {}); const ada = async () => (await admin.query('select nama from orang where id=$1', [x])).rows[0].nama; await admin.query("update orang set diundang_pada = now() - interval '364 days' where id=$1", [x]); await tugasHarian(); expect(await ada()).toBe('Lama Menunggu'); await admin.query("update orang set diundang_pada = now() - interval '366 days' where id=$1", [x]); await tugasHarian(); expect(await ada()).toBeNull(); });
});
