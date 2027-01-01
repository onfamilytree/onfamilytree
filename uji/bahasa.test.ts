import { describe, expect, it } from 'vitest';
import { pilihBahasa } from '../src/bahasa.ts';
describe('bahasa pengunjung (M6)', () => {
  it.each([
    ['pilihan sendiri menang', 'de', 'id', 'Asia/Jakarta', 'de'], ['HP Inggris di Jakarta', null, 'en-US,en;q=0.9', 'Asia/Jakarta', 'id'], ['HP Inggris di London', null, 'en-GB,en', 'Europe/London', 'en'],
    ['HP Inggris dan Indonesia di London', null, 'en-GB,id;q=0.8', 'Europe/London', 'en'], ['HP Indonesia di London', null, 'id-ID,en', 'Europe/London', 'id'], ['HP Prancis di Berlin', null, 'fr-FR,fr', 'Europe/Berlin', 'de'],
    ['HP Prancis di Paris', null, 'fr-FR,fr', 'Europe/Paris', 'en'], ['HP Turki di Dubai', null, 'tr', 'Asia/Dubai', 'ar'], ['HP Inggris di Tokyo', null, 'en-US', 'Asia/Tokyo', 'en'],
    ['kunjungan pertama, ada bahasa Indonesia', null, 'en-US,id;q=0.7', null, 'id'], ['kunjungan pertama, Prancis', null, 'fr-FR', null, 'en'], ['tanpa keterangan apa pun', null, '', null, 'id'],
  ])('%s', (_, kuki, terima, zona, mau) => { expect(pilihBahasa(kuki, terima, zona)).toBe(mau); });
});
