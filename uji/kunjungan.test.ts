import { afterAll, describe, expect, it } from 'vitest';
import { kolamApp, kolamPublik, tutup } from '../src/db.ts';
import { catatKunjungan, namaAsal, namaHalaman, ringkasanKunjungan, tempat } from '../src/layanan/kunjungan.ts';
const HP = 'Mozilla/5.0 (Linux; Android 15) Chrome/140 Mobile Safari/537.36', PC = 'Mozilla/5.0 (Windows NT 10.0) Chrome/140 Safari/537.36', S = 'onfamilytree.com';
const admin = { akun: 'x', orang: 'x', peran: 'admin' } as never;
afterAll(tutup);
describe('hitungan pengunjung (M29)', () => {
  it('alamat yang tidak dikenal tidak disalin', () => {
    expect(namaHalaman('/')).toEqual({ halaman: 'depan' }); expect(namaHalaman('/tulisan/ceng-beng')).toEqual({ halaman: 'tulisan/ceng-beng' }); expect(namaHalaman('/marga/wu')).toEqual({ halaman: 'marga', marga: 'wu' });
    expect(namaHalaman('/', 'nasution')).toEqual({ halaman: 'marga', marga: 'nasution' }); for (const x of ['/undangan/RAHASIA123', '/apa?token=x', '/marga/<b>']) expect(namaHalaman(x)).toEqual({ halaman: 'lain' });
  });
  it('asal pengunjung', () => {
    expect(namaAsal('https://l.threads.com/?u=x', undefined, HP, S)).toBe('Threads'); expect(namaAsal('https://www.google.co.id/', undefined, HP, S)).toBe('Google'); expect(namaAsal('', 'whatsapp', HP, S)).toBe('WhatsApp'); expect(namaAsal('', undefined, HP + ' Barcelona 1', S)).toBe('Threads');
    expect(namaAsal('https://haddad.onfamilytree.com/', undefined, HP, S)).toBe('langsung'); expect(namaAsal('rusak', '<b>', HP, S)).toBe('langsung'); expect(namaAsal('https://blog.contoh.id/a?rahasia=1', undefined, HP, S)).toBe('blog.contoh.id'); expect(namaAsal('https://notgoogle.com/', undefined, HP, S)).toBe('notgoogle.com');
  });
  it('kota ditebak dari alamat internet, dan alamat lokal tidak diketahui', async () => { expect((await tempat('72.61.208.143')).negara).toBe('ID'); expect((await tempat('::ffff:8.8.8.8')).negara).toBe('US'); expect((await tempat('2001:4860:4860::8888')).negara).not.toBe(''); expect(await tempat('172.18.0.1')).toEqual({ negara: '', kota: '' }); expect(await tempat('rusak')).toEqual({ negara: '', kota: '' }); });
  it('satu orang dihitung sekali per hari, robot tidak dihitung, dan alamatnya tidak tersimpan', async () => {
    const k = kolamApp(), x = (ip: string, ua = HP, l = {}) => ({ ip, ua, situs: S, masuk: false, ...l }), H1 = '2026-01-10', H2 = '2026-01-11'; await k.query('delete from kunjungan');
    await catatKunjungan(k, { jalur: '/', bahasa: 'id' }, x('36.66.1.1'), H1); await catatKunjungan(k, { jalur: '/marga/wu', bahasa: 'id' }, x('36.66.1.1'), H1); await catatKunjungan(k, { jalur: '/', bahasa: 'en' }, x('8.8.8.8', PC), H1);
    await catatKunjungan(k, { jalur: '/', bahasa: 'en' }, x('8.8.8.8', 'Googlebot/2.1'), H1); await catatKunjungan(k, { jalur: '/', bahasa: 'en' }, x('8.8.8.8', ''), H1); await catatKunjungan(k, { jalur: '/', bahasa: 'id', video: true }, x('36.66.1.1'), H1);
    await Promise.all(Array.from({ length: 20 }, (_, i) => catatKunjungan(k, { jalur: '/', bahasa: 'id' }, x('36.66.1.' + (i + 1), HP, { masuk: true }), H2)));
    const r = await ringkasanKunjungan(k, admin, 7, H2); expect(r.harian).toHaveLength(7); expect(r.harian.slice(-2)).toEqual([{ hari: H1, orang: 2, lihat: 3 }, { hari: H2, orang: 20, lihat: 20 }]); expect(r.video).toBe(1); expect(r.sejak).toBe(H1);
    expect(r.negara).toEqual([{ nilai: 'ID', jumlah: 21 }, { nilai: 'US', jumlah: 1 }]); expect(r.halaman).toEqual([{ nilai: 'aplikasi', jumlah: 20 }, { nilai: 'depan', jumlah: 2 }, { nilai: 'marga', jumlah: 1 }]); expect(r.marga).toEqual([{ nilai: 'wu', jumlah: 1 }]);
    expect(JSON.stringify((await k.query('select * from kunjungan')).rows)).not.toMatch(/36\.66|8\.8\.8/); expect((await ringkasanKunjungan(k, admin, 1, H1)).harian).toHaveLength(1);
  });
  it('hanya admin yang bisa membaca', async () => { for (const peran of ['anggota', 'relawan', 'moderator']) await expect(ringkasanKunjungan(kolamApp(), { akun: 'x', orang: 'x', peran } as never, 7)).rejects.toThrow(); await expect(kolamPublik().query('select * from kunjungan')).rejects.toThrow(/permission denied/); });
});
