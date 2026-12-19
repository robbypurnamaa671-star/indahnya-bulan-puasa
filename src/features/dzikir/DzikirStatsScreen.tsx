import { useMemo } from 'react'
import { Card, Empty, Page, Section } from '../../components/ui'
import { useCtx } from '../../lib/schedule'
import { addDays, fmtDate, HARI, useNow, weekday } from '../../lib/time'
import { useData } from '../../services/store'
import { dzikirName } from './DzikirScreen'

export default function DzikirStatsScreen() {
  const now = useNow(60000)
  const { today } = useCtx(now)
  const logs = useData((d) => d.dzikir.logs)
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(today, i - 6)), [today])
  const byDay = useMemo(() => days.map((k) => logs.filter((l) => l.date === k).reduce((a, l) => a + l.count, 0)), [days, logs])
  const max = Math.max(1, ...byDay)
  const todayList = logs.filter((l) => l.date === today)
  const history = useMemo(() => {
    const m = new Map<string, number>()
    for (const l of logs) m.set(l.date, (m.get(l.date) ?? 0) + l.count)
    return [...m.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1)).slice(0, 60)
  }, [logs])
  return (
    <Page title="Statistik Dzikir" back>
      <Section title="7 hari terakhir">
        <Card>
          <div className="flex h-40 items-end gap-2" role="img" aria-label="Grafik jumlah dzikir tujuh hari terakhir">
            {byDay.map((v, i) => (
              <div key={days[i]} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-[0.65rem] font-semibold tabular-nums text-muted">{v || ''}</span>
                <div className="w-full rounded-t-lg bg-accent" style={{ height: `${(v / max) * 100}%`, minHeight: v ? 4 : 0, opacity: days[i] === today ? 1 : 0.55 }} />
                <span className="text-[0.65rem] text-muted">{HARI[weekday(days[i])].slice(0, 3)}</span>
              </div>
            ))}
          </div>
        </Card>
      </Section>
      <Section title="Hari ini">
        {todayList.length === 0 ? (
          <Empty title="Belum ada dzikir tercatat hari ini" />
        ) : (
          <Card className="divide-y divide-line/60 p-0">
            {todayList.map((l) => (
              <div key={l.id} className="flex items-center px-4 py-3">
                <span className="flex-1">{dzikirName(l.id)}</span>
                <span className="font-bold tabular-nums">{l.count}×</span>
              </div>
            ))}
          </Card>
        )}
      </Section>
      <Section title="Riwayat harian">
        {history.length === 0 ? (
          <Empty title="Belum ada riwayat" />
        ) : (
          <Card className="divide-y divide-line/60 p-0">
            {history.map(([k, v]) => (
              <div key={k} className="flex items-center px-4 py-3 text-sm">
                <span className="flex-1">{fmtDate(k, { weekday: true })}</span>
                <span className="font-semibold tabular-nums">{v}×</span>
              </div>
            ))}
          </Card>
        )}
      </Section>
      <p className="text-center text-xs text-muted">Angka ini hanya catatan pribadi untuk membantu konsistensi, bukan ukuran nilai ibadah.</p>
    </Page>
  )
}
