import { describe, expect, it } from 'vitest';
import * as fc from 'fast-check';
import * as A from '../src/aturan/index.ts';
describe('14 contoh bab 8', () => {
  const tampil = (jarak: number | null) => A.bolehTampilDiJodoh({ jarak, keluargaKawin: false, semarga: false, aMauSemarga: false, bMauSemarga: false });
  it('sepupu satu disembunyikan', () => expect(tampil(2 + 2)).toBe(false));
  it('kakek bersaudara boleh, dengan penjelasan', () => { expect(tampil(6)).toBe(true); expect(A.golongan(6)).toBe('jauh'); });
  it('sepupu tingkat tiga boleh, dengan penjelasan', () => { expect(tampil(8)).toBe(true); expect(A.golongan(8)).toBe('jauh'); });
  it('anak sepupu disembunyikan', () => expect(tampil(5)).toBe(false));
  it('13 langkah tidak disebut saudara', () => { expect(tampil(13)).toBe(true); expect(A.golongan(13)).toBe('bukan'); });
  it('12 kerabat, 5 pengakuan', () => expect(A.terverifikasi({ kerabat: 12, mengakui: 5, relawan: 0 })).toBe(true));
  it('3 kerabat, 3 pengakuan dan 1 relawan', () => { expect(A.terverifikasi({ kerabat: 3, mengakui: 3, relawan: 1 })).toBe(true); expect(A.terverifikasi({ kerabat: 3, mengakui: 3, relawan: 0 })).toBe(false); });
  it('1 kerabat, 1 pengakuan dan 2 relawan', () => expect(A.terverifikasi({ kerabat: 1, mengakui: 1, relawan: 2 })).toBe(true));
  it('ibu serta kakek nenek dari ibu cukup', () => expect(A.pohonCukup(['ibu', 'kakekIbu', 'nenekIbu'])).toBe(true));
  it('ayah dan ibu saja belum cukup', () => expect(A.pohonCukup(['ayah', 'ibu'])).toBe(false));
  it('kota 87 tampil 85', () => expect(A.tampilanKota(87)?.teks).toBe('85'));
  it('kota 1 tampil kurang dari 5', () => expect(A.tampilanKota(1)?.teks).toBe('kurang dari 5'));
  it('lajang 1 Maret 2027 berlaku sampai 28 Agustus 2027', () => { expect(A.lajangSampai('2027-03-01')).toBe('2027-08-28'); expect(A.lajangBerlaku('2027-03-01', '2027-08-29')).toBe(false); });
  it('140 laki-laki dan 96 perempuan belum terbuka', () => expect(A.kotaTerbuka(140, 96)).toBe(false));
});
describe('sifat yang selalu benar', () => {
  it('kebutuhan tidak pernah melebihi kerabat yang ada', () => fc.assert(fc.property(fc.nat(500), (n) => A.kebutuhan(n).kerabat <= n)));
  it('kerabat dekat tidak pernah tampil di jodoh, apa pun pilihannya', () => fc.assert(fc.property(fc.integer({ min: 0, max: 5 }), fc.boolean(), fc.boolean(), fc.boolean(), (jarak, semarga, a, b) => !A.bolehTampilDiJodoh({ jarak, keluargaKawin: false, semarga, aMauSemarga: a, bMauSemarga: b }))));
  it('angka kota tidak pernah lebih besar dari aslinya', () => fc.assert(fc.property(fc.nat(100000), (n) => (A.tampilanKota(n)?.angka ?? 0) <= n)));
  it('ulang tahun ke-18 tepat di harinya', () => { expect(A.jenisAkun('2009-01-01', '2026-12-31')).toBe('remaja'); expect(A.jenisAkun('2009-01-01', '2027-01-01')).toBe('penuh'); });
});
