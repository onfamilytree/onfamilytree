/** Kesalahan yang boleh dilihat pengguna. Jawaban untuk "tidak ada" dan "tidak boleh" selalu sama (O1). */
export class Galat extends Error {
  status: number; kode: string;
  constructor(status: number, kode: string, pesan: string) { super(pesan); this.status = status; this.kode = kode; }
}
export const tidakAda = () => new Galat(404, 'TIDAK_ADA', 'Tidak punya akses');
export const bacaGalat = (e: unknown): Galat | null => {
  if (e instanceof Galat) return e;
  const p = e instanceof Error ? e.message : '';
  if (p.includes('GARIS_BERPUTAR')) return new Galat(422, 'GARIS_BERPUTAR', 'Orang ini tidak bisa menjadi leluhurnya sendiri.');
  if (p.includes('LAHIR_MUSTAHIL')) return new Galat(422, 'LAHIR_MUSTAHIL', 'Anak tidak bisa lahir sebelum orang tuanya.');
  return null;
};
