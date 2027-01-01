import { afterAll, beforeAll, expect, it } from 'vitest';
import pg from 'pg';
import { kolamApp, kolamPublik, tutup } from '../src/db.ts';
import { jumlahTampil } from '../src/aturan/index.ts';
import { pendamping } from '../src/aturan/nama.ts';
import { bacaLatin, latinOrang } from '../src/latin.ts';
import { pohon, tambah } from '../src/layanan/pohon.ts';
import { kodeBaru } from '../src/layanan/nikah.ts';
import { rincian } from '../src/layanan/rincian.ts';
import { perbaruiAngkaPublik } from '../src/layanan/privasi.ts';
let admin: pg.Pool; beforeAll(() => { admin = new pg.Pool({ connectionString: process.env.DATABASE_ADMIN_URL }); }); afterAll(async () => { await admin.end(); await tutup(); });
it('nama beraksara Han mendapat cara baca, nama lain tidak', () => {
  expect(bacaLatin('林文福')).toBe('Lin Wen Fu'); expect(bacaLatin('單文福')).toBe('Shan Wen Fu'); expect(bacaLatin('Budi Lim')).toBe(''); expect(latinOrang('Budi Lim', 'mandarin|林文福')).toBe('Lin Wen Fu'); expect(latinOrang('Siti', null)).toBe(null);
});
it('tulisan keluarga mengalahkan cara baca otomatis', () => {
  const o = { nama: '林文福', latin: 'Lin Wen Fu' }; expect(pendamping(o)).toBe('Lin Wen Fu'); expect(pendamping({ ...o, namaLain: 'latin|Lim Boen Hok' }, false)).toBe('Lim Boen Hok'); expect(pendamping(o, false)).toBe(''); expect(pendamping({ nama: 'Budi', namaLain: 'mandarin|林文福', latin: 'Lin Wen Fu' })).toBe('林文福');
});
it('M5: jumlah kerabat muncul mulai 100 dan dibulatkan ke bawah', () => { expect(jumlahTampil(99, 99)).toBe(null); expect(jumlahTampil(100, 3)).toEqual({ tercatat: 100, terverifikasi: 0 }); expect(jumlahTampil(1234, 57)).toEqual({ tercatat: 1230, terverifikasi: 55 }); });
it('B22: 30 generasi tercatat, terbaca, dan sebagian anaknya angkat', async () => {
  await admin.query(`insert into "user" (id, name, email, "emailVerified", "createdAt", "updatedAt") values ('latin1','x','latin1@contoh.test',true,now(),now())`); await admin.query("insert into akun (id, lahir, kode) values ('latin1','1990-01-01',$1)", [kodeBaru()]);
  const aku = (await admin.query("insert into orang (akun_id, nama, jk, izin, dibuat_oleh) values ('latin1','林一','L','setuju','latin1') returning id")).rows[0].id, p = { akun: 'latin1', orang: aku, peran: 'anggota' }; let atas = aku;
  for (let i = 0; i < 29; i++) atas = (await tambah(p, { relasi: 'ayah', terhadap: atas, nama: '林文福', wafat: true })).id;
  const istri = (await tambah(p, { relasi: 'pasangan', terhadap: atas, nama: '黃氏', jk: 'P', wafat: true })).id, anak = async (jenis: 'angkat' | 'tiri') => (await rincian(kolamApp(), p, (await tambah(p, { relasi: 'anak', terhadap: atas, pasangan: istri, nama: '林' + jenis, jk: 'L', wafat: true, jenis })).id)).jenis as { ortu: string; jenis: string }[];
  expect((await anak('angkat')).map((x) => x.jenis)).toEqual(['angkat', 'angkat']); const T = await anak('tiri'); expect(T.find((x) => x.ortu === atas)?.jenis).toBe('tiri'); expect(T.find((x) => x.ortu === istri)?.jenis).toBe('kandung');
  const t = await pohon(kolamApp(), p, aku, 60); expect(t.orang.length).toBe(33); expect(t.orang.find((o) => o.id === atas)?.latin).toBe('Lin Wen Fu');
  await perbaruiAngkaPublik(); const n = (await kolamPublik().query("select angka from jumlah_publik where kunci='tercatat'")).rows[0].angka; expect(n).toBeGreaterThanOrEqual(33);
});
