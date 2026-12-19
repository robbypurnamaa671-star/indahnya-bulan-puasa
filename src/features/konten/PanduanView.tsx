import { Navigate, useParams } from 'react-router'
import { Arab, CopyButton, Sumber } from '../../components/common'
import { Card, Page, Section } from '../../components/ui'
import { DOA } from '../../data/doa'
import { PANDUAN } from '../../data/panduan'
import { useSettings } from '../../services/store'
import { DoaCard } from './DoaScreen'

export default function PanduanView() {
  const { id } = useParams()
  const p = PANDUAN.find((x) => x.id === id)
  const st = useSettings()
  if (!p) return <Navigate to="/panduan" replace />
  return (
    <Page title={p.judul} back>
      <p className="mb-4 text-[1.0625rem] font-medium leading-relaxed">{p.ringkas}</p>
      <Section title="Penjelasan">
        {p.penjelasan.map((t, i) => (
          <p key={i} className="mb-3 leading-relaxed">{t}</p>
        ))}
      </Section>
      <Section title="Tata cara">
        <Card>
          <ol className="space-y-3">
            {p.tataCara.map((t, i) => (
              <li key={i} className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-ink">{i + 1}</span>
                <span className="leading-relaxed">{t}</span>
              </li>
            ))}
          </ol>
        </Card>
      </Section>
      {(p.bacaan?.length || p.doaIds?.length) && (
        <Section title="Bacaan terkait">
          <div className="space-y-3">
            {p.bacaan?.map((b) => (
              <Card key={b.judul}>
                <h3 className="font-semibold">{b.judul}</h3>
                <Arab quran={false} className="mt-2">{b.ar}</Arab>
                {st.showLatin && <p className="mt-2 text-sm italic text-muted">{b.latin}</p>}
                <p className="mt-2 leading-relaxed" style={{ fontSize: st.terjemahSize }}>{b.arti}</p>
                <Sumber>{b.sumber}</Sumber>
                <div className="mt-2 flex justify-end"><CopyButton text={`${b.judul}\n\n${b.ar}\n\n${b.latin}\n\n${b.arti}\n\nSumber: ${b.sumber}`} /></div>
              </Card>
            ))}
            {p.doaIds?.map((id) => {
              const d = DOA.find((x) => x.id === id)
              return d ? <DoaCard key={id} doa={d} /> : null
            })}
          </div>
        </Section>
      )}
      <Section title="Catatan penting">
        <Card className="bg-gold-soft/50">
          <ul className="space-y-2.5">
            {p.catatan.map((t, i) => (
              <li key={i} className="flex gap-2 text-[0.9375rem] leading-relaxed">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                {t}
              </li>
            ))}
          </ul>
        </Card>
      </Section>
      <Section title="Referensi">
        <ul className="space-y-1.5 text-sm text-muted">
          {p.referensi.map((r, i) => (
            <li key={i}>• {r}</li>
          ))}
        </ul>
      </Section>
    </Page>
  )
}
