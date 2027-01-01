import { sederhana } from './huruf.ts';
// Aturan alamat marga. Tanpa akses database.
export const PEMBUKA_MARGA = 5, ANTREAN_MARGA = 3;
/** Nama yang dipakai situs sendiri atau bisa menipu pengunjung (M25). */
const DIPAKAI = new Set('www admin api mail email smtp imap pop masuk login akun app aplikasi world dunia bantuan help support status blog dev staging test uji cdn static ns ns1 ns2 ftp vpn autodiscover autoconfig onfamilytree official resmi secure bank pay bayar'.split(' '));
/** Contoh di halaman depan. Bisa ditambah siapa saja, urutannya dari barat ke timur Indonesia. */
export const CONTOH_MARGA: [string, string[]][] = [
  ['Batak Toba', ['Simanjuntak', 'Sinaga', 'Situmorang', 'Panjaitan', 'Hutapea', 'Sihombing', 'Manurung', 'Nainggolan']],
  ['Mandailing dan Angkola', ['Nasution', 'Lubis', 'Siregar', 'Harahap', 'Hasibuan', 'Rangkuti']],
  ['Karo', ['Ginting', 'Sembiring', 'Tarigan', 'Perangin-angin', 'Karo-karo']],
  ['Simalungun', ['Purba', 'Saragih', 'Damanik']],
  ['Nias', ['Zebua', 'Harefa', 'Telaumbanua', 'Zega']],
  ['Minangkabau', ['Koto', 'Piliang', 'Caniago', 'Sikumbang', 'Tanjung', 'Guci']],
  ['Minahasa', ['Wowor', 'Lumintang', 'Mandagi', 'Waworuntu']],
  ['Maluku', ['Pattiasina', 'Latuconsina', 'Matulessy', 'Tuasikal']],
  ['Papua', ['Rumbiak', 'Wanggai', 'Rumkorem']],
  ['Tionghoa', ['Tan', 'Lim', 'Huang', 'Chang', 'Chen']],
];
export const slugMarga = (t: string) => t.replace(/[ıİ]/g, 'i').normalize('NFD').replace(/[\u0300-\u036f'’`.]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
/** Marga yang alamatnya boleh dibuka sebelum ada yang meminta. */
export const alamatSah = (s: string) => /^[a-z][a-z0-9-]{0,38}[a-z0-9]$/.test(s) && !s.includes('--') && !DIPAKAI.has(s);
export const namaDariSlug = (s: string) => s.replace(/(^|-)([a-z])/g, (_, a, b) => (a ? ' ' : '') + b.toUpperCase());
export type TahapMarga = 'kosong' | 'diminta' | 'antre' | 'terbuka';
export const tahapMarga = (m: { peminta: number; terkumpul: number; dibuka: unknown } | null | undefined): TahapMarga => !m || !m.peminta && !m.dibuka ? 'kosong' : m.dibuka ? 'terbuka' : m.peminta >= ANTREAN_MARGA ? 'antre' : 'diminta';
const pendek = (x: string) => x.replace(/^https:\/\//, '');
export const ajakan = (nama: string, tautan: string, m: { terkumpul: number; dibuka: unknown } | null) => m?.dibuka
  ? `Halaman marga ${nama} sudah terbuka di OnFamilyTree. Kamu ${nama} juga? Catat keluargamu di sini: ${pendek(tautan)}`
  : `Kamu bermarga ${nama}? Halaman marganya terbuka kalau ${PEMBUKA_MARGA} orang dari satu keluarga dekat ikut${m?.terkumpul ? `, sekarang sudah ${m.terkumpul}` : ''}. Ajak orang tua, saudara, atau sepupumu: ${pendek(tautan)}`;
/** Marga dari luar Indonesia di galaksi: nama, negara, besar bintang. */
export const MARGA_DUNIA: [string, string, number][] = [['Wang 王', 'Tiongkok', 19], ['Li 李', 'Tiongkok', 19], ['Nguyễn', 'Vietnam', 17], ['Devi', 'India', 18], ['Singh', 'India', 17], ['García', 'Spanyol', 14], ['Mohamed', 'Mesir', 15], ['Silva', 'Brasil', 15], ['Smith', 'Inggris', 14], ['Kim 김', 'Korea Selatan', 15], ['Müller', 'Jerman', 11], ['Diallo', 'Guinea', 12], ['Hernández', 'Meksiko', 13], ['Sato 佐藤', 'Jepang', 12], ['Ivanov', 'Rusia', 11], ['Nkosi', 'Afrika Selatan', 11], ['Yılmaz', 'Turki', 12], ['Rossi', 'Italia', 10], ['Quispe', 'Peru', 11], ['Mwangi', 'Kenya', 11], ['Martin', 'Prancis', 10], ['Dela Cruz', 'Filipina', 12], ['Traoré', 'Mali', 11], ['Nowak', 'Polandia', 10], ['Cohen', 'Israel', 10], ['Andersson', 'Swedia', 10], ['Mensah', 'Ghana', 11], ['Perera', 'Sri Lanka', 11], ['Murphy', 'Irlandia', 10], ['Dlamini', 'Eswatini', 11], ['Ibrahim', 'Nigeria', 13], ['Banda', 'Malawi', 10]];
/** Marga yang disebut di video penjelasan, di luar yang sudah ada di atas. */
const MARGA_VIDEO = ['Taylor', 'Clark', 'Schmidt', 'Weber', 'Fischer', 'Tanaka', 'Suzuki', 'Yamamoto', 'Haddad', 'Khoury', 'Najjar', 'Mansour'];
/** Alamatnya aktif tanpa menunggu ada yang meminta. */
export const MARGA_UMUM = new Set([...CONTOH_MARGA.flatMap(([, m]) => m), ...MARGA_DUNIA.map(([m]) => m), ...MARGA_VIDEO].map(slugMarga));

/** G2 dan M13: huruf marga Tionghoa dan ejaannya. Ejaan pertama adalah bacaan Mandarinnya. Silakan ditambah. */
const HURUF_MARGA: [string, string][] = `林 Lin Lim Liem Lam|陳 Chen Tan Chan|黃 Huang Oei Oey Ooi Ng Wong|王 Wang Ong Wong|吳 Wu Go Gouw Goh Ng|伍 Wu Ng|武 Wu|鄔 Wu|巫 Wu|李 Li Lie Lee|黎 Li Lai|張 Zhang Thio Tio Teo Tjong Chong Chang Cheung|章 Zhang Chang Cheung|劉 Liu Lauw Lau Low Liew|柳 Liu|蔡 Cai Tjoa Chua Tsai Choi|楊 Yang Njoo Nyoo Yeo Yeung Yong|葉 Ye Yap Jap Yip|鄭 Zheng The Tee Te Cheng|戴 Dai Te Tai|許 Xu Kho Khouw Hsu Koh|徐 Xu Tjhie Hsu Chui|郭 Guo Kwee Kwik Kwok|謝 Xie Tjia Chia Hsieh|洪 Hong Ang Hung|翁 Weng Ong Yung|周 Zhou Tjioe Chew Chow Chou|曾 Zeng Tjan Tsang|鍾 Zhong Tjong Chong Chung|鐘 Zhong|江 Jiang Kang Chiang|姜 Jiang Chiang|蔣 Jiang Chiang|梁 Liang Nio Neo Leong Leung|盧 Lu Lo Loo|陸 Lu Liok Luk|呂 Lu Loe Lui|魯 Lu|羅 Luo Lo Law|駱 Luo Lok|何 He Ho|賀 He|胡 Hu Ouw Woo|蘇 Su Souw Soh So|沈 Shen Sim Shum|施 Shi Sie See Sy|石 Shi Tjio Shek|史 Shi|傅 Fu Poh|方 Fang Fong|房 Fang|袁 Yuan Oen Yuen|阮 Ruan Yuen|余 Yu Ee Yee|于 Yu|於 Yu|俞 Yu|金 Jin Kim|馬 Ma|高 Gao Ko|邱 Qiu Khoe Khoo Chiu Yau|丘 Qiu Khoe Khoo|朱 Zhu Tjoe Choo Chu|祝 Zhu|潘 Pan Phoa Phua Poon|彭 Peng Phang Pang|文 Wen Boen Man|溫 Wen Oen Wan|孫 Sun Soen Suen|趙 Zhao Tio Chiu|唐 Tang Tong|湯 Tang Tong|鄧 Deng Teng Tang|譚 Tan Tam|廖 Liao Liauw Leow|賴 Lai|簡 Jian Kan|宋 Song Sung|康 Kang|侯 Hou Hau|白 Bai Peh Pek|柏 Bai|董 Dong Tang Tung|田 Tian Tien|連 Lian Lien|紀 Ji Kie Kee|魏 Wei Goei Ngui|韋 Wei|韓 Han|杜 Du Toh To|夏 Xia Ha|范 Fan|熊 Xiong Hung|蕭 Xiao Siauw Siow Seow Shaw|肖 Xiao|藍 Lan Lam|詹 Zhan Tjiam Chiam|莊 Zhuang Chng Chong|顏 Yan Gan Ngan|嚴 Yan Giam Yim|卓 Zhuo Toh|歐 Ou Au|歐陽 Ouyang Auyong|司馬 Sima`.split('|').map((x) => [x.slice(0, x.indexOf(' ')), x.slice(x.indexOf(' ') + 1)]);
/** Huruf sederhana yang bisa berasal dari dua marga. Situs bertanya, tidak menebak. */
const DUA_ASAL: Record<string, string[]> = { 钟: ['鍾', '鐘'], 肖: ['蕭', '肖'], 于: ['于', '於'] };
export const EJAAN: { asal?: string; nama: string[] }[] = [
  ...HURUF_MARGA.map(([asal, e]) => ({ asal, nama: e.split(' ') })),
  { nama: ['Caniago', 'Chaniago'] }, { nama: ['Guci', 'Gutji'] }, { nama: ['Rangkuti', 'Rangkuty'] }, { nama: ['Perangin-angin', 'Peranginangin'] }, { nama: ['Karo-karo', 'Karokaro'] },
];
const TRADISIONAL = new Map(HURUF_MARGA.map(([h]) => [sederhana(h), h]));
export const ambilHan = (x?: string | null): string => (/\p{Script=Han}+/u.exec(x ?? '') ?? [''])[0];
export const tanpaHan = (x: string): string => x.replace(/\p{Script=Han}+/gu, ' ').trim().replace(/\s+/g, ' ');
/** Huruf marga dalam tulisan tradisional: satu kalau pasti, dua kalau huruf sederhananya ambigu, kosong kalau tidak ditulis. */
export const hurufMarga = (x?: string | null): string[] => { const h = ambilHan(x); return !h ? [] : DUA_ASAL[h] ?? [HURUF_MARGA.some(([y]) => y === h) ? h : TRADISIONAL.get(sederhana(h)) ?? sederhana(h)]; };
/** Huruf yang mungkin untuk sebuah ejaan, beserta ejaan lainnya supaya bisa dikenali tanpa membaca Mandarin. */
export const calonHuruf = (x?: string | null): { huruf: string; lain: string[] }[] => { const s = slugMarga(x ?? ''), dua = DUA_ASAL[ambilHan(x)]; return EJAAN.filter((e) => e.asal && (dua ? dua.includes(e.asal) : s && e.nama.some((n) => slugMarga(n) === s))).map((e) => ({ huruf: e.asal!, lain: e.nama.filter((n) => slugMarga(n) !== s) })); };
/** Marga yang hanya ditulis dengan huruf Han diberi bacaannya, supaya punya alamat. Tulisan keluarganya tetap ada. */
export const lengkapiMarga = (x: string): string => { const h = ambilHan(x), k = hurufMarga(x)[0], e = h && !slugMarga(x) && HURUF_MARGA.find(([y]) => y === k); return e ? `${e[1].split(' ')[0]} ${h}` : x; };
export const cariSlug = (x: string): string => slugMarga(x) || slugMarga(lengkapiMarga(x));
/** G16: dua marga dibandingkan dari hurufnya. Kalau hurufnya belum diketahui, ejaan yang sama atau mirip hanya berarti mungkin. */
export function bandingMarga(a?: string | null, b?: string | null): 'sama' | 'mungkin' | 'beda' {
  const s = slugMarga(a ?? ''), z = slugMarga(b ?? ''), x = ambilHan(a), y = ambilHan(b); if (!(s || x) || !(z || y)) return 'beda'; if (x && x === y) return 'sama';
  const A = x ? hurufMarga(a) : calonHuruf(a).map((c) => c.huruf), B = y ? hurufMarga(b) : calonHuruf(b).map((c) => c.huruf), irisan = A.some((h) => B.includes(h)), pasti = A.length < 2 && B.length < 2;
  if (x && y) return !irisan ? 'beda' : pasti ? 'sama' : 'mungkin'; if (s && s === z) return pasti && (irisan || !A.length || !B.length) ? 'sama' : 'mungkin'; return irisan ? 'mungkin' : 'beda';
}
export const ejaanLain = (slug: string) => EJAAN.filter((e) => e.nama.some((n) => slugMarga(n) === slug)).map((e) => ({ asal: e.asal ?? null, nama: e.nama.filter((n) => slugMarga(n) !== slug).map((n) => ({ nama: n, slug: slugMarga(n) })) }));
