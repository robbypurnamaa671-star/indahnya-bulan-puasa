import { BookOpen, CalendarDays, Check, ChevronLeft, ChevronRight, HandCoins, NotebookPen, Settings2, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { PctRing } from '../../components/common'
import { Button, Card, IconButton, Page, Section, TextArea } from '../../components/ui'
import { ramadanDay } from '../../lib/hijri'
import { useCtx } from '../../lib/schedule'
import { addDays, diffDays, fmtDate, useNow } from '../../lib/time'
import { tick } from '../../services/haptics'
import { update, useData } from '../../services/store'
import { cx } from '../../utils/util'

export default function IbadahScreen() {
  const now = useNow(60000)
  const { today, ramadan } = useCtx(now)
  const nav = useNavigate()
  const h = useData((d) => d.habits)
  const [day, setDay] = useState<string | null>(null)
  const k = day ?? today
  const active = h.items.filter((x) => x.aktif)
  const checks = h.checks[k] ?? []
  const done = active.filter((x) => checks.includes(x.id)).length
  const target = Math.min(active.length, h.dailyTarget)
  const rd = ramadanDay(k, ramadan)
  const [note, setNote] = useState(h.notes[k] ?? '')
  useEffect(() => setNote(h.notes[k] ?? ''), [k]) // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = (id: string) => {
    tick()
    update((d) => {
      const cur = d.habits.checks[k] ?? []
      d.habits.checks[k] = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]
    })
  }
  const saveNote = (v: string) => update((d) => {
    if (v.trim()) d.habits.notes[k] = v.slice(0, 1000)
    else delete d.habits.notes[k]
  })

  const ramadanSummary = useMemo(() => {
    if (!ramadan || today < ramadan.start) return null
    const last = today < ramadan.idulfitri ? today : addDays(ramadan.idulfitri, -1)
    const n = diffDays(ramadan.start, last) + 1
    let daysWith = 0
    let total = 0
    for (let i = 0; i < n; i++) {
      const c = (h.checks[addDays(ramadan.start, i)] ?? []).filter((id) => active.some((a) => a.id === id)).length
      if (c) daysWith++
      total += c
    }
    return { n, daysWith, total }
  }, [ramadan, today, h.checks, active])

  const groups = ['Shalat', 'Ibadah', 'Akhlak'] as const
  return (
    <Page title="Catatan Ibadah" subtitle="Alat refleksi pribadi" actions={<IconButton label="Atur daftar kebiasaan" onClick={() => nav('/ibadah/atur')}><Settings2 size={20} /></IconButton>}>
      <div className="mb-3 flex items-center gap-1">
        <IconButton label="Hari sebelumnya" onClick={() => setDay(addDays(k, -1))}><ChevronLeft size={22} /></IconButton>
        <div className="min-w-0 flex-1 text-center">
          <p className="font-semibold">{k === today ? 'Hari ini' : fmtDate(k, { weekday: true })}</p>
          <p className="text-xs text-muted">{k === today ? fmtDate(k, { weekday: true }) : ''}{rd ? `${k === today ? ' · ' : ''}Ramadan ke-${rd}` : ''}</p>
        </div>
        <IconButton label="Hari berikutnya" disabled={k >= today} onClick={() => setDay(addDays(k, 1) >= today ? null : addDays(k, 1))}><ChevronRight size={22} /></IconButton>
      </div>

      <Card className="mb-5 flex items-center gap-4">
        <PctRing pct={target ? (done / target) * 100 : 0} size={76} stroke={8}>
          <span className="text-lg font-extrabold">{done}</span>
        </PctRing>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{done} aktivitas tercatat</p>
          <p className="text-sm text-muted">Target harian Anda: {target}. {done >= target && target > 0 ? 'Alhamdulillah, target hari ini tercapai.' : 'Catat yang sudah dilakukan; sisanya tidak perlu disesali.'}</p>
        </div>
      </Card>

      {groups.map((g) => {
        const items = active.filter((x) => x.grup === g)
        if (!items.length) return null
        return (
          <Section key={g} title={g}>
            <Card className="divide-y divide-line/60 p-0">
              {items.map((x) => {
                const on = checks.includes(x.id)
                return (
                  <button key={x.id} type="button" role="checkbox" aria-checked={on} onClick={() => toggle(x.id)} className="flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left active:bg-surface-2">
                    <span className={cx('flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 transition', on ? 'border-accent bg-accent text-accent-ink' : 'border-line')}>{on && <Check size={17} strokeWidth={3} />}</span>
                    <span className={cx('flex-1 text-[0.9375rem]', on && 'font-medium')}>{x.nama}</span>
                  </button>
                )
              })}
            </Card>
          </Section>
        )
      })}

      <Section title="Catatan ibadah pribadi">
        <TextArea rows={3} value={note} maxLength={1000} placeholder="Misalnya: tarawih di masjid dekat rumah, tilawah setelah Subuh…" onChange={(e) => setNote(e.target.value)} onBlur={() => saveNote(note)} />
        {note !== (h.notes[k] ?? '') && <Button size="sm" variant="primary" className="mt-2" onClick={() => saveNote(note)}>Simpan catatan</Button>}
      </Section>

      {ramadanSummary && (
        <Section title={`Ringkasan Ramadan ${ramadan!.year} H`}>
          <Card>
            <p className="text-sm">Selama {ramadanSummary.n} hari Ramadan sejauh ini, Anda mencatat ibadah pada <b>{ramadanSummary.daysWith} hari</b> dengan total <b>{ramadanSummary.total} catatan</b>.</p>
            <Button size="sm" variant="ghost" className="mt-2 -ml-3" icon={<CalendarDays size={17} />} onClick={() => nav('/ibadah/kalender')}>Lihat kalender aktivitas</Button>
          </Card>
        </Section>
      )}

      <Section title="Ibadah lainnya">
        <div className="grid grid-cols-2 gap-2">
          {[
            { to: '/khatam', label: 'Target khatam', icon: BookOpen },
            { to: '/dzikir', label: 'Dzikir & tasbih', icon: Sparkles },
            { to: '/jurnal', label: 'Jurnal Ramadan', icon: NotebookPen },
            { to: '/sedekah', label: 'Sedekah & zakat', icon: HandCoins },
            { to: '/ibadah/kalender', label: 'Kalender aktivitas', icon: CalendarDays },
          ].map(({ to, label, icon: Icon }) => (
            <Card key={to} onClick={() => nav(to)} className="flex items-center gap-2.5 p-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent-strong"><Icon size={19} /></span>
              <span className="text-sm font-semibold">{label}</span>
            </Card>
          ))}
        </div>
      </Section>
      <p className="text-center text-xs text-muted">Progres di sini hanya untuk refleksi pribadi, bukan ukuran kualitas iman seseorang.</p>
    </Page>
  )
}
