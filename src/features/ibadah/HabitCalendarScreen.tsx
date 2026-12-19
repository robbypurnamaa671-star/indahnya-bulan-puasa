import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Card, IconButton, Page, Section } from '../../components/ui'
import { useCtx } from '../../lib/schedule'
import { BULAN, fmtDate, parseKey, useNow, weekday, ymdKey } from '../../lib/time'
import { useData } from '../../services/store'
import { cx } from '../../utils/util'

export default function HabitCalendarScreen() {
  const now = useNow(60000)
  const { today, ramadan } = useCtx(now)
  const h = useData((d) => d.habits)
  const t = parseKey(today)
  const [ym, setYm] = useState({ y: t.y, m: t.m })
  const [sel, setSel] = useState<string | null>(null)
  const active = h.items.filter((x) => x.aktif)
  const maxN = Math.max(1, Math.min(active.length, h.dailyTarget))
  const cells = useMemo(() => {
    const first = ymdKey({ y: ym.y, m: ym.m, d: 1 })
    const days = new Date(Date.UTC(ym.y, ym.m, 0)).getUTCDate()
    const pad = (weekday(first) + 6) % 7 // Monday first
    return [...Array(pad).fill(null), ...Array.from({ length: days }, (_, i) => ymdKey({ y: ym.y, m: ym.m, d: i + 1 }))]
  }, [ym])
  const count = (k: string) => (h.checks[k] ?? []).filter((id) => active.some((a) => a.id === id)).length
  const move = (n: number) => setYm(({ y, m }) => ({ y: m + n > 12 ? y + 1 : m + n < 1 ? y - 1 : y, m: ((m + n + 11) % 12) + 1 }))
  const perHabit = useMemo(() => {
    const keys = Object.keys(h.checks).filter((k) => k.startsWith(`${ym.y}-${String(ym.m).padStart(2, '0')}`))
    return active.map((a) => ({ a, n: keys.filter((k) => h.checks[k].includes(a.id)).length }))
  }, [h.checks, ym, active])
  return (
    <Page title="Kalender aktivitas" back>
      <div className="mb-3 flex items-center">
        <IconButton label="Bulan sebelumnya" onClick={() => move(-1)}><ChevronLeft size={22} /></IconButton>
        <p className="flex-1 text-center font-semibold">{BULAN[ym.m - 1]} {ym.y}</p>
        <IconButton label="Bulan berikutnya" onClick={() => move(1)}><ChevronRight size={22} /></IconButton>
      </div>
      <Card className="p-3">
        <div className="mb-1 grid grid-cols-7 text-center text-[0.7rem] font-semibold text-muted">
          {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((d) => <span key={d}>{d}</span>)}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((k, i) =>
            k ? (
              <button
                key={k}
                type="button"
                onClick={() => setSel(k)}
                aria-label={`${fmtDate(k)}: ${count(k)} catatan`}
                className={cx('relative flex aspect-square flex-col items-center justify-center rounded-xl text-sm', k === today && 'ring-2 ring-gold', sel === k && 'outline outline-2 outline-accent', ramadan && k >= ramadan.start && k < ramadan.idulfitri && 'font-semibold')}
                style={{ background: count(k) ? `color-mix(in srgb, var(--c-accent) ${15 + (count(k) / maxN) * 70}%, transparent)` : undefined, color: count(k) / maxN > 0.55 ? 'var(--c-accent-ink)' : undefined }}
              >
                {parseKey(k).d}
              </button>
            ) : (
              <span key={'p' + i} />
            ),
          )}
        </div>
        <p className="mt-2 text-xs text-muted">Warna lebih pekat berarti lebih banyak aktivitas yang dicatat. Hari Ramadan dicetak tebal.</p>
      </Card>
      {sel && (
        <Card className="mt-3">
          <p className="font-semibold">{fmtDate(sel, { weekday: true })}</p>
          <p className="text-sm text-muted">{count(sel)} aktivitas tercatat</p>
          <p className="mt-1 text-sm">{active.filter((a) => (h.checks[sel] ?? []).includes(a.id)).map((a) => a.nama).join(', ') || '—'}</p>
          {h.notes[sel] && <p className="mt-2 rounded-xl bg-surface-2 p-2 text-sm">{h.notes[sel]}</p>}
        </Card>
      )}
      <Section title={`Rekap ${BULAN[ym.m - 1]}`} className="mt-6">
        <Card className="divide-y divide-line/60 p-0">
          {perHabit.map(({ a, n }) => (
            <div key={a.id} className="flex items-center px-4 py-2.5 text-sm">
              <span className="flex-1">{a.nama}</span>
              <span className="font-semibold tabular-nums">{n} hari</span>
            </div>
          ))}
        </Card>
      </Section>
    </Page>
  )
}
