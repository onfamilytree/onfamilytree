/** Bagian bawah setiap halaman publik (M21). */
export default function Kaki({ situs = '' }: { situs?: string }) {
  return <footer className="kaki"><span>OnFamilyTree, open source dengan lisensi AGPL-3.0</span><nav aria-label="Bagian bawah"><a href={situs + '/tentang'}>Tentang</a><a href={situs + '/tulisan'}>Tulisan</a><a href={situs + '/hapus-data'}>Hapus dataku</a><a href="https://github.com/onfamilytree/onfamilytree" rel="noreferrer">Kode di GitHub</a></nav></footer>;
}
