import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import pg from 'pg';
import { bandingMarga, calonHuruf, cariSlug, hurufMarga, lengkapiMarga, tanpaHan } from '../src/aturan/marga.ts';
import { sederhana } from '../src/aturan/huruf.ts';
import { kolamApp, kolamPublik, transaksi, tutup } from '../src/db.ts';
import { halamanMarga, ikutMarga, segarkan } from '../src/layanan/marga.ts';
import { ceritaTayang } from '../src/layanan/cerita.ts';
import { kodeBaru } from '../src/layanan/nikah.ts';
let admin: pg.Pool; beforeAll(() => { admin = new pg.Pool({ connectionString: process.env.DATABASE_ADMIN_URL }); }); afterAll(async () => { await admin.end(); await tutup(); });
describe('huruf marga (G16, M13)', () => {
  it('tulisan lama dan sederhana adalah huruf yang sama', () => { expect(hurufMarga('Lin 陈')).toEqual(['陳']); expect(bandingMarga('Chen 陈', 'Tan 陳')).toBe('sama'); expect(sederhana('陳文福')).toBe(sederhana('陈文福')); });
  it('bunyi sama dengan huruf berbeda adalah marga yang berbeda', () => { for (const [a, b] of [['吳', '伍'], ['武', '鄔'], ['吴', '巫']]) expect(bandingMarga('Wu ' + a, 'Wu ' + b)).toBe('beda'); expect(calonHuruf('wu').map((c) => c.huruf)).toEqual(['吳', '伍', '武', '鄔', '巫']); expect(calonHuruf('Wu').find((c) => c.huruf === '吳')!.lain).toContain('Gouw'); });
  it('kalau hurufnya belum diketahui, jawabannya mungkin', () => { expect(bandingMarga('Wu', 'Wu')).toBe('mungkin'); expect(bandingMarga('Wu', 'Wu 伍')).toBe('mungkin'); expect(bandingMarga('Lim', 'Lin')).toBe('mungkin'); expect(bandingMarga('Lim', 'Tan')).toBe('beda'); });
  it('marga selain Tionghoa tetap dibandingkan dari ejaannya', () => { expect(bandingMarga('Nasution', 'nasution')).toBe('sama'); expect(bandingMarga('Nasution', 'Lubis')).toBe('beda'); expect(bandingMarga('Sato 佐藤', 'Sato')).toBe('sama'); expect(bandingMarga(null, null)).toBe('beda'); expect(bandingMarga('', 'Lim')).toBe('beda'); expect(calonHuruf('Nasution')).toEqual([]); });
  it('huruf sederhana yang berasal dari dua marga tidak ditebak', () => { expect(hurufMarga('钟')).toEqual(['鍾', '鐘']); expect(calonHuruf('Zhong 钟').map((c) => c.huruf)).toEqual(['鍾', '鐘']); expect(bandingMarga('Zhong 钟', 'Tjong 鍾')).toBe('mungkin'); expect(bandingMarga('Yu 于', 'Yu 于')).toBe('sama'); });
  it('marga yang hanya ditulis Mandarin tetap punya alamat', () => { expect(lengkapiMarga('吳')).toBe('Wu 吳'); expect(lengkapiMarga('陈')).toBe('Chen 陈'); expect(lengkapiMarga('Lim')).toBe('Lim'); expect(lengkapiMarga('佐藤')).toBe('佐藤'); expect(cariSlug('伍')).toBe('wu'); expect(cariSlug('Simanjuntak')).toBe('simanjuntak'); expect(tanpaHan('Wu 吳')).toBe('Wu'); });
  it('halaman satu ejaan memisahkan anggota dan cerita per huruf', async () => {
    const buat = async (i: number, marga: string, sah: boolean) => { const id = 'huruf' + i; await admin.query(`insert into "user" (id, name, email, "emailVerified", "createdAt", "updatedAt") values ($1,'x',$1 || '@contoh.test',true,now(),now())`, [id]); await admin.query("insert into akun (id, lahir, kode) values ($1,'1990-01-01',$2)", [id, kodeBaru()]); return (await admin.query("insert into orang (akun_id, nama, jk, marga, izin, dibuat_oleh, terverifikasi_pada) values ($1,'Uji','L',$2,'setuju',$1,case when $3 then now() end) returning id", [id, marga, sah])).rows[0].id as string; };
    const A = await buat(1, 'Ng 吳', true); for (let i = 2; i < 8; i++) await buat(i, i % 2 ? 'Ng 吴' : 'Ng 吳', i < 7); const B = await buat(8, 'Ng 伍', true); await buat(9, 'Ng', false);
    await ikutMarga({ akun: 'huruf1', orang: A, peran: 'anggota' }, 'Ng 吳'); await admin.query("update marga set dibuka=now() where slug='ng'"); for (const [o, j] of [[A, 'Satu'], [B, 'Dua']]) await admin.query("insert into cerita (slug, penulis, judul, isi, sumber, tayang) values ('ng',$1,$2,repeat('Cerita uji. ', 40),'sumber',now())", [o, j]);
    await transaksi((k) => segarkan(k, 'ng')); const m = await halamanMarga(kolamPublik(), 'ng'); expect(m.nama).toBe('Ng'); expect(m.huruf).toEqual([{ huruf: '吳', terdaftar: '5', terverifikasi: '5' }, { huruf: '伍', terdaftar: 'kurang dari 5', terverifikasi: 'kurang dari 5' }, { huruf: '', terdaftar: 'kurang dari 5', terverifikasi: '0' }]);
    expect((await ceritaTayang(kolamPublik(), 'ng')).map((c) => [c.judul, c.huruf])).toEqual([['Satu', '吳'], ['Dua', '伍']]); await expect(kolamPublik().query('select marga from orang')).rejects.toThrow(/permission denied/);
  });
});
