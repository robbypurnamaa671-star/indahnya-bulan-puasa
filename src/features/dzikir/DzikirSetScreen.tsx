import { Check, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Navigate, useParams } from 'react-router'
import { Arab, AyatText, Sumber } from '../../components/common'
import { Button, Card, Page, ProgressBar } from '../../components/ui'
import { DZIKIR_PAGI, DZIKIR_PETANG, type DzikirItem } from '../../data/dzikir'
import { SURAH } from '../../lib/quran'
import { useCtx } from '../../lib/schedule'
import { useNow } from '../../lib/time'
import { tick } from '../../services/haptics'
import { update, useData, useSettings } from '../../services/store'
import { cx } from '../../utils/util'

export default function DzikirSetScreen() {
  const { waktu } = useParams()
  const now = useNow(60000)
  const { today } = useCtx(now)
  const key = `${today}:${waktu}`
  const done = useData((d) => d.dzikir.checked[key]) ?? []
  if (waktu !== 'pagi' && waktu !== 'petang') return <Navigate to="/dzikir" replace />
  const items = waktu === 'pagi' ? DZIKIR_PAGI : DZIKIR_PETANG
  const finished = items.filter((i) => done.includes(i.id)).length
  return (
    <Page title={waktu === 'pagi' ? 'Dzikir Pagi' : 'Dzikir Petang'} subtitle={`${finished} dari ${items.length} bacaan selesai hari ini`} back>
      <ProgressBar pct={(finished / items.length) * 100} className="mb-4" />
      <div className="space-y-3">
        {items.map((it) => (
          <Item key={it.id} it={it} done={done.includes(it.id)} setDone={(v) => update((d) => {
            const cur = d.dzikir.checked[key] ?? []
            d.dzikir.checked[key] = v ? [...new Set([...cur, it.id])] : cur.filter((x) => x !== it.id)
            // keep only the last 60 day-keys
            const keys = Object.keys(d.dzikir.checked).sort()
            for (const k of keys.slice(0, Math.max(0, keys.length - 60))) delete d.dzikir.checked[k]
          })} />
        ))}
      </div>
      <p className="mt-6 text-center text-xs text-muted">Bacaan dipilih dari dzikir pagi dan petang yang masyhur dengan sumber yang jelas. Masih banyak dzikir lain dalam kitab seperti al-Adzkar (an-Nawawi) dan Hisnul Muslim.</p>
    </Page>
  )
}

function Item({ it, done, setDone }: { it: DzikirItem; done: boolean; setDone: (v: boolean) => void }) {
  const st = useSettings()
  const [n, setN] = useState(done ? it.ulang : 0)
  const inc = () => {
    if (done) return
    const next = n + 1
    setN(next)
    tick(next >= it.ulang)
    if (next >= it.ulang) setDone(true)
  }
  return (
    <Card className={cx(done && 'border-accent/40')}>
      <div className="mb-2 flex items-center gap-2">
        <p className="flex-1 font-semibold">{it.judul}</p>
        <span className="rounded-md bg-gold-soft px-2 py-0.5 text-xs font-semibold text-gold-ink">{it.ulang}×</span>
      </div>
      {it.surahUtuh ? <AyatText s={it.surahUtuh} a={1} to={SURAH[it.surahUtuh - 1].ayat} /> : it.ayat ? <AyatText s={it.ayat.s} a={it.ayat.a} to={it.ayat.to} /> : (
        <>
          <Arab quran={false}>{it.ar}</Arab>
          {st.showLatin && it.latin && <p className="mt-2 text-sm italic text-muted">{it.latin}</p>}
          {it.arti && <p className="mt-2 leading-relaxed" style={{ fontSize: st.terjemahSize }}>{it.arti}</p>}
        </>
      )}
      <Sumber>{it.sumber}</Sumber>
      <div className="mt-3 flex items-center gap-2">
        {done ? (
          <>
            <span className="flex flex-1 items-center gap-1.5 text-sm font-semibold text-good"><Check size={18} /> Selesai</span>
            <Button size="sm" variant="ghost" icon={<RotateCcw size={16} />} onClick={() => { setN(0); setDone(false) }}>Ulangi</Button>
          </>
        ) : (
          <Button variant="primary" className="w-full" onClick={inc}>
            {it.ulang > 1 ? `Ketuk untuk menghitung · ${n}/${it.ulang}` : 'Tandai sudah dibaca'}
          </Button>
        )}
      </div>
    </Card>
  )
}
