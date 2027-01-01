import { z } from 'zod';
import { kolamApp, kolamPublik } from '../../../src/db.ts';
import { masuk } from '../../../src/masuk.ts';
import { bolehMendaftar } from '../../../src/izin.ts';
import { Galat, bacaGalat, tidakAda } from '../../../src/galat.ts';
import { catat, hitung, jaga } from '../../../src/layanan/batas.ts';
import * as P from '../../../src/layanan/pohon.ts';
import * as V from '../../../src/layanan/verifikasi.ts';
import * as N from '../../../src/layanan/nikah.ts';
import * as M from '../../../src/layanan/marga.ts';
import { bacaNamaLain, tulisNamaLain } from '../../../src/aturan/nama.ts';
import { lengkapiMarga, alamatSah } from '../../../src/aturan/marga.ts';
import * as C from '../../../src/layanan/cerita.ts';
import * as T from '../../../src/layanan/petugas.ts';
import * as I from '../../../src/layanan/rincian.ts';
import * as U from '../../../src/layanan/pulih.ts';
import { bacaKabar, daftarKabar } from '../../../src/layanan/kabar.ts';
import * as F from '../../../src/layanan/foto.ts';
import * as S from '../../../src/layanan/isi.ts';
import * as H from '../../../src/layanan/sambung.ts';
import * as J from '../../../src/layanan/saudara.ts';
import * as E from '../../../src/layanan/semarga.ts';
import * as D from '../../../src/layanan/jodoh.ts';
import * as G from '../../../src/layanan/chat.ts';
import * as K from '../../../src/layanan/remaja.ts';
import * as O from '../../../src/layanan/dorong.ts';
import * as Y from '../../../src/layanan/publik.ts';
import * as R from '../../../src/layanan/privasi.ts';
import { catatKunjungan, ringkasanKunjungan } from '../../../src/layanan/kunjungan.ts';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const ALAT = z.string().regex(/^[A-Z0-9]{6,20}$/), OBJEK = z.record(z.string(), z.unknown());
const id = z.uuid(), nama = z.string().trim().min(1).max(120), tahun = z.number().int().min(1000).max(2200), alasan = z.string().trim().min(5).max(500), jk = z.enum(['L', 'P']);
const NAMA_LAIN = z.string().max(800).nullable().transform((x) => tulisNamaLain(bacaNamaLain(x))).optional(), teks = (n: number) => z.string().trim().max(n).nullable().optional(), UBAHAN = { nama: nama.optional(), lahirTahun: tahun.nullable().optional(), wafat: z.boolean().optional(), kota: teks(80), marga: teks(60).transform((x) => x && lengkapiMarga(x)), gelar: teks(80), namaLain: NAMA_LAIN, aksara: teks(80), wafatTahun: tahun.nullable().optional(), makam: teks(200), kisah: teks(2000), generasiKe: z.number().int().min(1).max(999).nullable().optional(), budaya: z.enum(['umum', 'batak', 'minang', 'tionghoa']).optional() };
const jawab = (isi: unknown, status = 200, h: Record<string, string> = {}) => Response.json(isi, { status, headers: { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...h } });
type Konteks = { akun: string; pelaku: () => Promise<P.Pelaku>; isi: <T extends z.ZodType>(s: T) => Promise<z.infer<T>>; berkas: () => Promise<{ foto: Buffer; keterangan: string; sumber: string }>; url: URL };
const RUTE: Record<string, (c: Konteks, x: string) => Promise<unknown>> = {
  'POST profil': async (c) => P.daftar(c.akun, await c.isi(z.object({ nama, lahir: z.iso.date(), jk, marga: z.string().trim().max(60).transform(lengkapiMarga).optional(), kota: z.string().trim().max(80).optional(), namaLain: NAMA_LAIN, undangan: z.string().max(80).optional(), versiTeks: z.string().min(1).max(20) }))),
  'GET aku': async (c) => { const p = await c.pelaku(); const k = (await kolamApp().query('select kode from akun where id=$1', [p.akun])).rows[0].kode; return { orang: p.orang, peran: p.peran, remaja: !!p.remaja, anak: !!(await kolamApp().query('select 1 from akun where wali=$1 and remaja limit 1', [p.orang])).rowCount, kode: N.tulis(k), terhubung: await R.terhubung(kolamApp(), p.orang), wafat: (await kolamApp().query('select wafat from orang where id=$1', [p.orang])).rows[0].wafat, pulih: await U.milikku(kolamApp(), p), jodoh: !p.remaja && (await D.fiturNyala(kolamApp(), 'jodoh')), verifikasi: await V.keadaan(kolamApp(), p.orang) }; },
  'GET pohon': async (c) => { const p = await c.pelaku(); return P.pohon(kolamApp(), p, id.parse(c.url.searchParams.get('pusat') ?? p.orang), z.coerce.number().int().min(1).max(60).parse(c.url.searchParams.get('naik') ?? 2)); },
  'POST orang': async (c) => P.tambah(await c.pelaku(), await c.isi(z.object({ relasi: z.enum(['ayah', 'ibu', 'anak', 'saudara', 'pasangan']), terhadap: id, nama, jk: jk.optional(), lahirTahun: tahun.optional(), wafat: z.boolean().optional(), marga: z.string().trim().max(60).transform(lengkapiMarga).optional(), lewat: z.enum(['kandung', 'seayah', 'seibu']).optional(), pasangan: id.optional(), jenis: z.enum(['kandung', 'tiri', 'angkat']).optional() }))),
  'PATCH orang/:': async (c, x) => { const { versi, ...d } = await c.isi(z.object({ versi: z.number().int(), ...UBAHAN })); return P.ubah(await c.pelaku(), x, versi, d); },
  'POST undang/:': async (c, x) => P.undang(await c.pelaku(), x, (await c.isi(z.object({ email: z.email().optional() }))).email),
  'GET undang/:': async (c, x) => P.tautanLama(kolamApp(), await c.pelaku(), x),
  'GET kerabat': async (c) => V.kandidat(kolamApp(), await c.pelaku()),
  'GET permintaan': async (c) => V.kotakMasuk(kolamApp(), await c.pelaku()),
  'POST permintaan': async (c) => V.minta(await c.pelaku(), (await c.isi(z.object({ penerima: id }))).penerima),
  'POST permintaan/:': async (c, x) => V.jawab(await c.pelaku(), x, (await c.isi(z.object({ jawaban: z.enum(['ya', 'salah', 'tidak_kenal', 'lapor']) }))).jawaban),
  'DELETE pengakuan/:': async (c, x) => V.cabut(await c.pelaku(), x, (await c.isi(z.object({ alasan }))).alasan),
  'POST kode': async (c) => N.cariKode(await c.pelaku(), (await c.isi(z.object({ kode: z.string().max(20) }))).kode),
  'GET nikah': async (c) => N.daftarNikah(kolamApp(), await c.pelaku()),
  'POST nikah': async (c) => { const d = await c.isi(z.object({ kode: z.string().max(20), tanggal: z.iso.date().optional() })); return N.mintaNikah(await c.pelaku(), d.kode, d.tanggal); },
  'POST nikah/:': async (c, x) => N.jawabNikah(await c.pelaku(), x, (await c.isi(z.object({ setuju: z.boolean() }))).setuju),
  'GET marga': async (c) => M.margaku(kolamApp(), await c.pelaku()),
  'POST marga': async (c) => M.ikutMarga(await c.pelaku(), (await c.isi(z.object({ marga: z.string().trim().min(1).max(60).transform(lengkapiMarga) }))).marga),
  'DELETE marga': async (c) => M.keluarMarga(await c.pelaku(), (await c.isi(z.object({ slug: z.string().max(40) }))).slug),
  'GET cerita': async (c) => C.daftarCerita(kolamApp(), await c.pelaku()),
  'POST cerita': async (c) => C.tulisCerita(await c.pelaku(), await c.isi(z.object({ slug: z.string().max(40), judul: z.string().trim().min(3).max(120), isi: z.string().trim().min(40).max(8000), sumber: z.string().trim().min(3).max(300) }))),
  'POST cerita/:': async (c, x) => C.nilaiCerita(await c.pelaku(), x, (await c.isi(z.object({ aksi: z.enum(['setuju']) }))).aksi),
  'DELETE cerita/:': async (c, x) => C.hapusCerita(await c.pelaku(), x),
  'GET relawan': async (c) => V.antrean(kolamApp(), await c.pelaku()),
  'POST relawan/:': async (c, x) => { const d = await c.isi(z.object({ setuju: z.boolean(), alasan })); return V.akuiRelawan(await c.pelaku(), x, d.setuju, d.alasan); },
  'GET data': async (c) => R.unduh(kolamApp(), await c.pelaku()),
  'GET orang/:': async (c, x) => I.rincian(kolamApp(), await c.pelaku(), x),
  'DELETE orang/:': async (c, x) => I.hapusOrang(await c.pelaku(), x),
  'GET riwayat/:': async (c, x) => I.riwayat(kolamApp(), await c.pelaku(), x),
  'POST riwayat/:': async (c, x) => { const d = await c.isi(z.object({ nomor: z.number().int().positive(), versi: z.number().int() })); return I.kembalikan(await c.pelaku(), x, d.nomor, d.versi); },
  'POST koreksi/:': async (c, x) => { const { catatan, ...d } = await c.isi(z.object({ ...UBAHAN, catatan: z.string().trim().max(500).optional() })); return I.usulkan(await c.pelaku(), x, d, catatan ?? ''); },
  'POST usulan/:': async (c, x) => I.putuskanUsulan(await c.pelaku(), x, (await c.isi(z.object({ terima: z.boolean() }))).terima),
  'POST wafat/:': async (c, x) => I.kabarkanWafat(await c.pelaku(), x),
  'POST hidup': async (c) => I.masihHidup(await c.pelaku()),
  'POST pengurus': async (c) => I.pilihPengurus(await c.pelaku(), (await c.isi(z.object({ orang: id.nullable() }))).orang),
  'GET sembunyi': async (c) => I.daftarSembunyi(kolamApp(), await c.pelaku()),
  'POST sembunyi': async (c) => { const d = await c.isi(z.object({ dari: id.nullable(), ya: z.boolean() })); return I.sembunyikan(await c.pelaku(), d.dari, d.ya); },
  'GET izin': async (c) => I.daftarIzin(kolamApp(), await c.pelaku()),
  'POST pengingat': async (c) => I.aturPengingat(kolamApp(), await c.pelaku(), (await c.isi(z.object({ ya: z.boolean() }))).ya),
  'GET kabar': async (c) => daftarKabar(kolamApp(), await c.pelaku()),
  'POST kabar': async (c) => bacaKabar(kolamApp(), await c.pelaku()),
  'POST pulih': async (c) => U.mintaPulih(c.akun, (await c.isi(z.object({ kode: z.string().max(20) }))).kode),
  'DELETE pulih': async (c) => U.batalkanPulih(kolamApp(), await c.pelaku()),
  'GET pemulihan': async (c) => U.perluKonfirmasi(kolamApp(), await c.pelaku()),
  'POST pemulihan/:': async (c, x) => { const d = await c.isi(z.object({ ya: z.boolean(), alasan: z.string().trim().max(500).optional() })); return U.konfirmasiPulih(await c.pelaku(), x, d.ya, d.alasan); },
  'POST lapor': async (c) => T.lapor(await c.pelaku(), await c.isi(z.object({ jenis: z.enum(['orang', 'cerita', 'permintaan', 'jodoh']), sasaran: id, alasan: z.enum(['ancaman', 'uang', 'palsu', 'sudah_menikah', 'lain']), isi: z.string().trim().max(2000).optional(), bukti: z.array(z.object({ pesan: z.number().int().positive(), teks: z.string().min(1).max(4000), kunci: z.string().max(60) })).max(20).optional() }))),
  'GET laporan': async (c) => T.daftarLaporan(kolamApp(), await c.pelaku()),
  'POST laporan/:': async (c, x) => T.bukaLaporan(await c.pelaku(), x, (await c.isi(z.object({ alasan }))).alasan),
  'POST putusan/:': async (c, x) => { const d = await c.isi(z.object({ putusan: z.enum(['abaikan', 'sembunyikan', 'bekukan']), alasan })); return T.putuskanLaporan(await c.pelaku(), x, d.putusan, d.alasan); },
  'POST banding': async (c) => T.ajukanBanding(c.akun, (await c.isi(z.object({ isi: z.string().trim().min(10).max(2000) }))).isi),
  'GET banding': async (c) => T.daftarBanding(kolamApp(), await c.pelaku()),
  'POST banding/:': async (c, x) => { const d = await c.isi(z.object({ terima: z.boolean(), alasan })); return T.putuskanBanding(await c.pelaku(), x, d.terima, d.alasan); },
  'GET petugas': async (c) => T.daftarPetugas(kolamApp(), await c.pelaku()),
  'POST petugas': async (c) => T.aturPetugas(await c.pelaku(), await c.isi(z.object({ kode: z.string().max(20), peran: z.enum(['anggota', 'relawan', 'moderator']), marga: z.array(z.string().trim().max(60)).max(30).optional(), alasan }))),
  'GET penghapusan': async (c) => T.daftarPermintaanHapus(kolamApp(), await c.pelaku()),
  'POST penghapusan/:': async (c, x) => { const d = await c.isi(z.object({ cari: nama.optional(), orang: id.optional(), alasan })); return d.cari ? T.cariUntukHapus(await c.pelaku(), x, d.cari, d.alasan) : T.selesaikanHapus(await c.pelaku(), x, d); },
  'GET foto/:': async (c, x) => new Response(new Uint8Array(await F.lihatFoto(kolamApp(), await c.pelaku(), x)), { headers: { 'content-type': 'image/webp', 'cache-control': 'private, max-age=600', 'x-content-type-options': 'nosniff' } }),
  'POST foto/:': async (c, x) => { const p = await c.pelaku(); return F.fotoOrang(p, x, (await c.berkas()).foto); },
  'DELETE foto/:': async (c, x) => F.hapusFotoOrang(await c.pelaku(), x),
  'POST fotocerita/:': async (c, x) => { const p = await c.pelaku(), b = await c.berkas(); return F.fotoCerita(p, x, b.foto, b.keterangan, b.sumber); },
  'GET isi': async (c) => S.daftarIsi(kolamApp(), await c.pelaku()),
  'POST tulisan': async (c) => S.simpanTulisan(await c.pelaku(), await c.isi(z.object({ slug: z.string().max(80).optional(), judul: z.string().trim().min(3).max(140), kategori: z.string().trim().min(2).max(60), ringkas: z.string().trim().max(300), isi: z.string().trim().min(40).max(40_000), sumber: z.string().trim().min(3).max(3000), pemeriksa: z.string().trim().max(120), urut: z.number().int().min(0).max(9999), tayang: z.boolean() }))),
  'POST margacontoh': async (c) => S.simpanMargaContoh(await c.pelaku(), await c.isi(z.object({ nama: z.string().trim().min(2).max(60), asal: z.string().trim().max(60), besar: z.number().int().min(5).max(20), tampil: z.boolean() }))),
  'POST riwayatisi': async (c) => S.kembalikanIsi(await c.pelaku(), (await c.isi(z.object({ nomor: z.number().int().positive() }))).nomor),
  'GET semarga': async (c) => E.titikTemu(kolamApp(), await c.pelaku()),
  'POST semarga': async (c) => E.ikutTitik(await c.pelaku(), await c.isi(z.object({ kampung: teks(120), kota: teks(80), generasi: teks(200), versiTeks: z.string().max(20) }))),
  'DELETE semarga': async (c) => E.berhentiTitik(await c.pelaku()),
  'POST semarga/:': async (c, x) => { const d = await c.isi(z.object({ kita: id, mereka: id }).or(z.object({ bicara: z.literal(true) }))); return 'bicara' in d ? E.bicara(await c.pelaku(), x) : E.samakan(await c.pelaku(), x, d); },
  'GET margakeluarga': async (c) => H.margaKeluarga(kolamApp(), await c.pelaku()),
  'POST cari': async (c) => { const d = await c.isi(z.object({ nama: z.string().trim().min(3).max(60), marga: z.string().trim().min(1).max(60) })); return H.cariTerdaftar(await c.pelaku(), d.nama, d.marga); },
  'GET hubung': async (c) => H.kotakHubung(kolamApp(), await c.pelaku()),
  'POST hubung': async (c) => H.mintaHubung(await c.pelaku(), await c.isi(z.object({ ke: id.optional(), kode: z.string().max(20).optional(), hubungan: z.enum(['ayah', 'ibu', 'anak', 'saudara', 'sepupu']), garis: id.optional(), garisnya: id.optional() }).refine((x) => !!x.ke !== !!x.kode))),
  'GET sepupu': async (c) => H.sepupuLepas(kolamApp(), await c.pelaku()),
  'POST hubung/:': async (c, x) => { const { ya, ...d } = await c.isi(z.object({ ya: z.boolean(), garis: id.optional(), sama: id.optional() })); return H.jawabHubung(await c.pelaku(), x, ya, d); },
  'GET gabung': async (c) => H.daftarGabung(kolamApp(), await c.pelaku()),
  'POST gabung': async (c) => { const d = await c.isi(z.object({ satu: id, dua: id })); return H.usulGabung(await c.pelaku(), d.satu, d.dua); },
  'POST gabung/:': async (c, x) => H.jawabGabung(await c.pelaku(), x, (await c.isi(z.object({ ya: z.boolean() }))).ya),
  'DELETE gabung/:': async (c, x) => H.pisahkan(await c.pelaku(), x),
  'GET dorong': async () => O.kunciDorong(kolamApp()),
  'POST dorong': async (c) => { const p = await c.pelaku(), d = await c.isi(z.object({ alamat: z.url().max(1000), p256dh: z.string().max(200).optional(), auth: z.string().max(100).optional(), ya: z.boolean() })); return d.ya && d.p256dh && d.auth ? O.langgananDorong(kolamApp(), p, { alamat: d.alamat, p256dh: d.p256dh, auth: d.auth }) : O.berhentiDorong(kolamApp(), p, d.alamat); },
  'POST saksi': async (c) => { const d = await c.isi(z.object({ pernikahan: id, kerabat: id })); return D.mintaSaksi(await c.pelaku(), d.pernikahan, d.kerabat); },
  'POST saksi/:': async (c, x) => D.jawabSaksi(await c.pelaku(), x, (await c.isi(z.object({ ya: z.boolean() }))).ya),
  'GET remaja': async (c) => K.keadaanRemaja(kolamApp(), c.akun),
  'POST remaja': async (c) => K.mintaRemaja(c.akun, await c.isi(z.object({ nama: z.string().trim().min(1).max(40), lahir: z.iso.date(), jk, kode: z.string().max(20) }))),
  'DELETE remaja': async (c) => K.batalRemaja(kolamApp(), c.akun),
  'GET remajaku': async (c) => K.remajaku(kolamApp(), await c.pelaku()),
  'POST dewasa': async (c) => K.jadiDewasa(await c.pelaku(), (await c.isi(z.object({ versiTeks: z.string().min(1).max(20) }))).versiTeks),
  'GET anak': async (c) => K.anakku(kolamApp(), await c.pelaku()),
  'POST anak': async (c) => { const { akun, ...d } = await c.isi(z.object({ akun: z.string().min(1).max(80), setuju: z.boolean(), orang: id.optional(), versiTeks: z.string().min(1).max(20) })); return K.putuskanRemaja(await c.pelaku(), akun, d); },
  'DELETE anak/:': async (c, x) => K.tutupRemaja(await c.pelaku(), x),
  'GET ruang': async (c) => G.ruangku(kolamApp(), await c.pelaku()),
  'GET ruang/:': async (c, x) => G.bacaRuang(kolamApp(), await c.pelaku(), x, z.coerce.number().int().min(0).parse(c.url.searchParams.get('sesudah') ?? 0)),
  'POST ruang/:': async (c, x) => G.kirimPesanChat(await c.pelaku(), x, await c.isi(z.object({ perangkat: ALAT, isi: z.record(z.string(), z.unknown()), cap: z.string().length(44) }))),
  'POST dibaca/:': async (c, x) => G.tandaiDibaca(kolamApp(), await c.pelaku(), x, (await c.isi(z.object({ sampai: z.number().int().min(0) }))).sampai),
  'POST sinkron': async (c) => { const p = await c.pelaku(), d = await c.isi(z.object({ perangkat: ALAT, sampai: z.number().int().min(0) })); return G.sinkron(kolamApp(), p, d.perangkat, d.sampai); },
  'POST kunciunggah': async (c) => { const p = await c.pelaku(), d = await c.isi(z.object({ perangkat: ALAT, isi: OBJEK })); return G.unggahKunci(p, d.perangkat, d.isi); },
  'POST kuncitanya': async (c) => G.tanyaKunci(kolamApp(), await c.pelaku(), (await c.isi(z.object({ isi: z.object({ device_keys: OBJEK }) }))).isi),
  'POST kunciambil': async (c) => G.ambilKunci(await c.pelaku(), (await c.isi(z.object({ isi: z.object({ one_time_keys: z.record(z.string(), z.record(z.string(), z.string())) }) }))).isi),
  'POST titip': async (c) => { const p = await c.pelaku(), d = await c.isi(z.object({ jenis: z.string().max(80), isi: z.object({ messages: z.record(z.string(), OBJEK) }) })); return G.titipkan(p, d.jenis, d.isi); },
  'POST cadangan': async (c) => G.mulaiCadangan(await c.pelaku(), (await c.isi(z.object({ kunciPublik: z.string().min(40).max(50) }))).kunciPublik),
  'PATCH cadangan': async (c) => { const p = await c.pelaku(), d = await c.isi(z.object({ versi: z.number().int(), isi: z.object({ rooms: z.record(z.string(), z.object({ sessions: z.record(z.string(), OBJEK) })) }) })); return G.simpanCadangan(p, d.versi, d.isi); },
  'GET cadangan': async (c) => G.ambilCadangan(kolamApp(), await c.pelaku()),
  'GET pengunjung': async (c) => ringkasanKunjungan(kolamApp(), await c.pelaku(), z.coerce.number().int().min(1).max(365).parse(c.url.searchParams.get('hari') ?? 30)),
  'GET pesan': async (c) => Y.daftarPesan(kolamApp(), await c.pelaku()),
  'DELETE pesan/:': async (c, x) => Y.selesaikanPesan(kolamApp(), await c.pelaku(), x),
  'POST bahasa': async (c) => Y.aturBahasa(kolamApp(), await c.pelaku(), (await c.isi(z.object({ bahasa: z.enum(['id', 'en', 'zh', 'de', 'ja', 'ar']) }))).bahasa),
  'GET peta': async (c) => J.peta(kolamApp(), await c.pelaku()),
  'POST ditemukan': async (c) => J.aturDitemukan(await c.pelaku(), await c.isi(z.object({ ya: z.boolean(), kontak: z.string().trim().max(200).optional(), versiTeks: z.string().min(1).max(20) }))),
  'POST kota': async (c) => J.diKota(kolamApp(), await c.pelaku(), (await c.isi(z.object({ kota: z.string().trim().min(1).max(80) }))).kota),
  'GET kenalan': async (c) => J.daftarKenalan(kolamApp(), await c.pelaku()),
  'POST kenalan': async (c) => J.ajakKenal(await c.pelaku(), (await c.isi(z.object({ ke: id }))).ke),
  'POST kenalan/:': async (c, x) => J.jawabKenal(await c.pelaku(), x, (await c.isi(z.object({ ya: z.boolean() }))).ya),
  'GET blokir': async (c) => J.daftarBlokir(kolamApp(), await c.pelaku()),
  'POST blokir/:': async (c, x) => J.blokir(await c.pelaku(), x, (await c.isi(z.object({ ya: z.boolean() }))).ya),
  'GET fitur': async (c) => D.daftarFitur(kolamApp(), await c.pelaku()),
  'POST fitur': async (c) => { const p = await c.pelaku(), d = await c.isi(z.object({ nama: z.enum(['jodoh', 'remaja']), nyala: z.boolean() })); return D.aturFitur(kolamApp(), p, d.nama, d.nyala); },
  'GET tanya': async (c) => D.tanyaUntukku(kolamApp(), await c.pelaku()),
  'POST lajang': async (c) => D.mintaLajang(await c.pelaku(), (await c.isi(z.object({ kerabat: id }))).kerabat),
  'POST lajang/:': async (c, x) => D.jawabLajang(await c.pelaku(), x, (await c.isi(z.object({ ya: z.boolean() }))).ya),
  'POST cerai/:': async (c, x) => { const d = await c.isi(z.object({ ya: z.boolean().optional() })), p = await c.pelaku(); return d.ya === undefined ? D.mintaCerai(p, x) : D.jawabCerai(p, x, d.ya); },
  'POST poligami': async (c) => D.aturPoligami(await c.pelaku(), (await c.isi(z.object({ ya: z.boolean() }))).ya),
  'POST izinistri/:': async (c, x) => D.izinkanIstri(await c.pelaku(), x, (await c.isi(z.object({ ya: z.boolean() }))).ya),
  'POST setujunikah/:': async (c, x) => N.jawabIstri(await c.pelaku(), x, (await c.isi(z.object({ ya: z.boolean() }))).ya),
  'GET temu': async (c) => D.temuku(kolamApp(), await c.pelaku()),
  'POST temu': async (c) => D.kirimTemu(await c.pelaku(), await c.isi(z.object({ kerabat: id, tempat: z.string().trim().min(1).max(200), tanggal: z.iso.date(), jam: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional() }))),
  'DELETE temu/:': async (c, x) => D.batalTemu(await c.pelaku(), x),
  'GET jodoh': async (c) => D.halamanJodoh(kolamApp(), await c.pelaku()),
  'POST jodoh': async (c) => D.simpanProfil(await c.pelaku(), await c.isi(z.object({ tujuan: z.enum(['serius', 'kenalan']), cerita: z.string().trim().max(600), agama: teks(40), merokok: z.boolean().nullable().optional(), pindah: z.boolean().nullable().optional(), semarga: z.boolean(), mauMenikah: z.boolean().optional(), kontak: z.string().trim().max(200), nyala: z.boolean(), versiTeks: z.string().min(1).max(20) }))),
  'POST calon': async (c) => D.calon(kolamApp(), await c.pelaku(), await c.isi(z.object({ dari: z.number().int().min(18).max(80), sampai: z.number().int().min(18).max(80), kota: z.string().trim().max(80).optional(), tujuan: z.enum(['serius', 'kenalan']).optional() }))),
  'GET ajakan': async (c) => D.daftarKenal(kolamApp(), await c.pelaku()),
  'POST ajak/:': async (c, x) => D.ajak(await c.pelaku(), x),
  'POST ajakan/:': async (c, x) => D.jawabAjakan(await c.pelaku(), x, (await c.isi(z.object({ ya: z.boolean() }))).ya),
  'POST blokirprofil/:': async (c, x) => D.blokirProfil(await c.pelaku(), x),
  'GET fotojodoh/:': async (c, x) => new Response(new Uint8Array(await D.fotoJodoh(kolamApp(), await c.pelaku(), x)), { headers: { 'content-type': 'image/webp', 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' } }),
  'DELETE akun': async (c) => R.hapusAkun(await c.pelaku(), (await c.isi(z.object({ panggilan: z.string().trim().min(1).max(40).optional() }))).panggilan),
};
const isiJson = (r: Request) => async <T extends z.ZodType>(s: T) => { const t = await r.text(); if (t.length > 400_000) throw new Galat(413, 'TERLALU_BESAR', 'Isian terlalu panjang.'); let j: unknown; try { j = JSON.parse(t || '{}'); } catch { throw new Galat(400, 'ISIAN', 'Isian tidak bisa dibaca.'); } return s.parse(j) as z.infer<T>; };

const berkas = (r: Request) => async () => {
  if (Number(r.headers.get('content-length') ?? 0) > F.BATAS_FOTO + 20_000) throw new Galat(413, 'FOTO_BESAR', 'Fotonya lebih dari 5 MB. Pilih yang lebih kecil.');
  const f = await r.formData().catch(() => null), b = f?.get('foto'); if (!f || !(b instanceof Blob)) throw new Galat(422, 'BUKAN_FOTO', 'Pilih satu foto dulu.'); if (b.size > F.BATAS_FOTO) throw new Galat(413, 'FOTO_BESAR', 'Fotonya lebih dari 5 MB. Pilih yang lebih kecil.');
  return { foto: Buffer.from(await b.arrayBuffer()), keterangan: String(f.get('keterangan') ?? ''), sumber: String(f.get('sumber') ?? '') };
};
/** M29: juga dipanggil dari alamat marga, misalnya nasution.onfamilytree.com. Kunjungan admin tidak dihitung. */
async function hitungTamu(r: Request) {
  const situs = new URL(process.env.SITUS_URL ?? 'http://localhost:3000'), asal = r.headers.get('origin') ?? '', sub = asal.startsWith(situs.protocol + '//') && asal.endsWith('.' + situs.host) ? asal.slice(situs.protocol.length + 2, -situs.host.length - 1) : undefined;
  if (asal !== situs.origin && !sub) throw new Galat(403, 'ASAL', 'Permintaan ditolak.');
  const d = await isiJson(r)(z.object({ jalur: z.string().max(200), asal: z.string().max(300).optional(), dari: z.string().max(30).optional(), bahasa: z.enum(['id', 'en', 'zh', 'de', 'ja', 'ar']), video: z.boolean().optional() }));
  const s = sub ? null : await masuk().api.getSession({ headers: r.headers }), peran = s && (await kolamApp().query('select peran from akun where id=$1', [s.user.id])).rows[0]?.peran;
  if (peran !== 'admin') await catatKunjungan(kolamApp(), d, { ip: r.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? '', ua: r.headers.get('user-agent') ?? '', situs: situs.hostname, sub, masuk: !!s });
  return new Response(null, { status: 204 });
}
async function tangani(r: Request): Promise<Response> {
  const url = new URL(r.url), jalur = url.pathname.replace(/^\/api\//, '').replace(/\/$/, '');
  try {
    if (r.method === 'POST' && jalur === 'publik/hitung') return await hitungTamu(r);
    if (r.method !== 'GET') { const asal = r.headers.get('origin'), situs = new URL(process.env.SITUS_URL ?? 'http://localhost:3000').origin; if (asal !== situs) throw new Galat(403, 'ASAL', 'Permintaan ditolak.'); }
    if (jalur.startsWith('auth/')) return await login(r, jalur);
    if (r.method === 'GET' && jalur === 'publik/angka') return jawab((await kolamPublik().query('select marga, kota, teks from angka_publik order by marga, kota')).rows, 200, { 'cache-control': 'public, max-age=3600' });
    if (r.method === 'GET' && jalur === 'publik/versi') return jawab({ versi: process.env.VERSI || null });
    if (r.method === 'GET' && jalur === 'publik/alamat') return new Response(null, { status: (await M.bolehBeralamat((url.searchParams.get('domain') ?? '').toLowerCase())) ? 200 : 403 }); // hanya dari Caddy, lihat Caddyfile
    if (r.method === 'GET' && jalur.startsWith('publik/marga/')) { const slug = jalur.slice(13); if (!alamatSah(slug)) throw tidakAda(); const m = await M.halamanMarga(kolamPublik(), slug); return jawab({ ...m, tautan: (await M.tautanMarga(kolamApp(), slug)).tautan, cerita: m.tahap === 'terbuka' ? (await C.ceritaTayang(kolamPublik(), slug)).slice(0, 2).map((x) => ({ id: x.id, judul: x.judul, isi: x.isi.slice(0, 320) })) : [] }, 200, { 'cache-control': 'public, max-age=60' }); }
    const asalnya = r.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'x', surel = z.email().max(200);
    if (r.method === 'POST' && jalur === 'publik/tunggu') return jawab(await Y.ikutTunggu(await isiJson(r)(z.object({ kota: z.string().trim().min(2).max(80), email: surel })), asalnya));
    if (r.method === 'POST' && jalur === 'publik/pesan') return jawab(await Y.kirimPesan(await isiJson(r)(z.object({ perihal: z.string().trim().min(2).max(60), email: surel, isi: z.string().trim().min(10).max(3000) })), asalnya));
    if (r.method === 'POST' && jalur === 'undangan/tolak') { const d = await isiJson(r)(z.object({ token: z.string().min(10).max(80), panggilan: z.string().trim().min(1).max(40).optional() })); return jawab(await P.tolakUndangan(d.token, d.panggilan)); }
    if (r.method === 'POST' && jalur === 'publik/hapus') { const d = await isiJson(r)(z.object({ nama: z.string().trim().min(2).max(120), kontak: z.string().trim().min(5).max(200), cerita: z.string().trim().max(1000).optional() })); return jawab(await T.mintaDihapus(d, asalnya)); }
    const s = await masuk().api.getSession({ headers: r.headers });
    if (!s) throw new Galat(401, 'MASUK', 'Masuk dulu.');
    const [a, b, lebih] = jalur.split('/'), kunci = `${r.method} ${a}${b ? '/:' : ''}`, f = RUTE[kunci];
    if (!f || lebih) throw tidakAda();
    if (b && !id.safeParse(b).success) throw tidakAda();
    if (await hitung(kolamApp(), 'api:' + s.user.id, 1) >= 400) throw new Galat(429, 'TERLALU_SERING', 'Terlalu banyak permintaan. Tunggu satu menit.');
    await catat(kolamApp(), 'api:' + s.user.id);
    const h = await f({ akun: s.user.id, pelaku: async () => { const p = await P.pelaku(kolamApp(), s.user.id); if (p.remaja && !K.BOLEH_REMAJA.has(kunci)) throw new Galat(403, 'REMAJA', 'Bagian ini terbuka saat kamu berusia 18 tahun.'); return p; }, isi: isiJson(r), berkas: berkas(r), url }, b ?? '');
    return h instanceof Response ? h : jawab(h);
  } catch (e) {
    if (e instanceof z.ZodError) return jawab({ kode: 'ISIAN', pesan: 'Periksa lagi isianmu.', kolom: e.issues.map((x) => x.path.join('.')) }, 422);
    const g = bacaGalat(e);
    if (g) return jawab({ kode: g.kode, pesan: g.message, ...('terbaru' in g ? { terbaru: g.terbaru } : {}) }, g.status);
    console.error('galat', r.method, jalur.split('/')[0], (e as { code?: string; constraint?: string })?.constraint ?? (e as { code?: string })?.code ?? (e as Error)?.name); // O5: tanpa isi permintaan
    return jawab({ kode: 'GANGGUAN', pesan: 'Ada gangguan. Coba lagi sebentar lagi.' }, 500);
  }
}
/** Batas A1 dan O9 di depan Better Auth: 5 kode per email per jam, dan 5 kode salah mengunci 15 menit. */
async function login(r: Request, jalur: string) {
  const k = kolamApp(), otp = jalur === 'auth/email-otp/send-verification-otp', cek = jalur === 'auth/sign-in/email-otp';
  if (!otp && !cek) { if (!/^auth\/(sign-out|get-session|sign-in\/social|callback\/google|error)$/.test(jalur)) throw tidakAda(); return masuk().handler(r); } // pintu lain milik Better Auth tidak dipakai, jadi ditutup
  const isi = await r.clone().json().catch(() => ({})), email = String(isi.email ?? '').trim().toLowerCase(); if (otp && isi.type !== 'sign-in') throw tidakAda();
  const lewat = otp && (isi.undangan || isi.ajak); if (lewat) await jaga(k, 'tautan:' + (r.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'x'), 20, 60, 'Terlalu banyak percobaan. Coba lagi dalam satu jam.'); // kode tidak bisa ditebak satu per satu
  if (!(await bolehMendaftar(k, email, otp ? isi : {}))) throw new Galat(403, 'MASA_UJI', 'OnFamilyTree masih diuji. Untuk ikut, minta tautan undangan dari kerabatmu yang sudah punya akun.');
  if (otp) await jaga(k, 'kode:' + email, 5, 60, 'Terlalu banyak kode. Coba lagi dalam satu jam.');
  if (cek && (await hitung(k, 'salah:' + email, 15)) >= 5) throw new Galat(429, 'TERKUNCI', 'Percobaan habis. Coba lagi setelah 15 menit.');
  const h = await masuk().handler(r);
  if (cek && !h.ok) await catat(k, 'salah:' + email);
  return h;
}
export { tangani as GET, tangani as POST, tangani as PATCH, tangani as DELETE };
