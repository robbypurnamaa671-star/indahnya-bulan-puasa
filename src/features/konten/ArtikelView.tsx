import { Navigate, useParams } from 'react-router'
import { FavButton } from '../../components/common'
import { Page, Section } from '../../components/ui'
import { ARTIKEL } from '../../data/artikel'
import { update, useData } from '../../services/store'

export default function ArtikelView() {
  const { id } = useParams()
  const a = ARTIKEL.find((x) => x.id === id)
  const favs = useData((d) => d.fav.artikel)
  if (!a) return <Navigate to="/artikel" replace />
  const fav = favs.includes(a.id)
  return (
    <Page title={a.judul} subtitle={`${a.kategori} · ${a.menit} menit baca`} back actions={<FavButton on={fav} onToggle={() => update((d) => void (d.fav.artikel = fav ? d.fav.artikel.filter((x) => x !== a.id) : [...d.fav.artikel, a.id]))} />}>
      <h2 className="mb-4 text-2xl font-bold leading-tight">{a.judul}</h2>
      {a.isi.map((p, i) => (
        <p key={i} className="mb-4 text-[1.0625rem] leading-[1.75]">{p}</p>
      ))}
      <Section title="Sumber" className="mt-8">
        <ul className="space-y-1.5 text-sm text-muted">
          {a.sumber.map((s, i) => (
            <li key={i}>• {s}</li>
          ))}
        </ul>
      </Section>
    </Page>
  )
}
