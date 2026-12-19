import { Check, History, Plus, Target, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PctRing } from '../../components/common'
import { Button, Card, confirmDialog, Empty, Input, Label, Notice, Page, Section, Segmented, Sheet, Stat, TextArea } from '../../components/ui'
import { juzRange, pagesInJuz, SURAH, TOTAL_PAGES } from '../../lib/quran'
import { useCtx } from '../../lib/schedule'
import { addDays, fmtDate, useNow } from '../../lib/time'
import { newId, update, useData, type KhatamGoal } from '../../services/store'
import { toast } from '../../services/toast'
import { cx } from '../../utils/util'
import { fmtNum, goalLabel, khatamStats, roundsFor } from './logic'

export default function KhatamScreen() {
  const now = useNow(60000)
  const { today, ramadan } = useCtx(now)
  const k = useData((d) => d.khatam)
  const st = khatamStats(k, today, ramadan)
  const [round, setRound] = useState(0)
  const [goalOpen, setGoalOpen] = useState(false)
  const [logOpen, setLogOpen] = useState(false)
  const rounds = roundsFor(k.goal)
  const r = Math.min(round, rounds - 1)
  const doneRound = k.done[r] ?? {}

  const toggleJuz = async (j: number) => {
    const key = String(j)
    if (doneRound[key]) {
      if (!(await confirmDialog({ title: `Batalkan tanda Juz ${j}?`, text: 'Tanda selesai untuk juz ini akan dihapus.', confirm: 'Batalkan tanda' }))) return
    }
    update((d) => {
      while (d.khatam.done.length <= r) d.khatam.done.push({})
      if (d.khatam.done[r][key]) delete d.khatam.done[r][key]
      else d.khatam.done[r][key] = today
    })
    if (!doneRound[key]) toast(`Juz ${j} ditandai selesai. Alhamdulillah.`)
  }

  const history = useMemo(() => {
    const items: { at: string; text: string; sub: string; id?: string }[] = []
    k.done.forEach((round, ri) => Object.entries(round).forEach(([j, date]) => items.push({ at: date, text: `Juz ${j} selesai`, sub: k.done.length > 1 ? `Putaran ${ri + 1}` : '' })))
    k.logs.forEach((l) => items.push({ at: l.date, text: `${l.pages} halaman dibaca`, sub: [l.juz ? `Juz ${l.juz}` : '', l.note].filter(Boolean).join(' · '), id: l.id }))
    return items.sort((a, b) => (a.at < b.at ? 1 : -1))
  }, [k])

  return (
    <Page title="Target Khatam" subtitle={k.goal ? goalLabel(k.goal) : 'Ramadan'} back actions={<Button size="sm" variant="ghost" icon={<Target size={18} />} onClick={() => setGoalOpen(true)}>Atur</Button>}>
      {!k.goal ? (
        <Card className="mb-6">
          <p className="text-lg font-bold">Tetapkan target bacaan Ramadan</p>
          <p className="mt-1 text-sm text-muted">Pilih target yang realistis. Progres dicatat sendiri, karena membuka halaman Al-Qur’an belum tentu berarti sudah membacanya.</p>
          <Button variant="primary" className="mt-4" onClick={() => setGoalOpen(true)}>Atur target</Button>
        </Card>
      ) : (
        <Card className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Target Khatam Ramadan</p>
          <div className="mt-3 flex items-center gap-4">
            <PctRing pct={st.pct} size={92} stroke={9}>
              <span className="text-lg font-extrabold">{Math.round(st.pct)}%</span>
            </PctRing>
            <div className="min-w-0 flex-1">
              {st.unit === 'juz' ? (
                <>
                  <p className="text-lg font-bold">Progres: {st.doneJuz} dari {st.totalJuz} Juz</p>
                  <p className="text-sm text-muted">{Math.round(st.pct)}% selesai.</p>
                  <p className="mt-1 text-sm">{st.remaining > 0 ? `Sisa ${st.remaining} Juz untuk menyelesaikan target.` : 'Target tercapai. Alhamdulillah.'}</p>
                </>
              ) : (
                <>
                  <p className="text-lg font-bold">{st.pagesTotal} dari {st.targetPages} halaman</p>
                  <p className="text-sm text-muted">{Math.round(st.pct)}% selesai.</p>
                  <p className="mt-1 text-sm">{st.remaining > 0 ? `Sisa ${st.remaining} halaman.` : 'Target tercapai. Alhamdulillah.'}</p>
                </>
              )}
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <Stat label="Target harian" value={st.unit === 'juz' ? `${fmtNum(st.daily)} juz` : `${st.daily} hlm`} sub={st.unit === 'juz' ? `≈ ${Math.ceil(st.daily * 20)} halaman` : undefined} />
            <Stat label="Target mingguan" value={st.unit === 'juz' ? `${fmtNum(st.weekly)} juz` : `${st.weekly} hlm`} />
            <Stat label="Hari ini" value={`${st.pagesToday} hlm`} sub={`${st.left} hari tersisa`} />
          </div>
          {st.unit === 'juz' && st.remaining > 0 && st.daily > 0 && (
            <p className="mt-3 text-xs text-muted">
              Estimasi: dengan {fmtNum(st.daily)} juz per hari, sisa bacaan selesai sekitar {fmtDate(addDays(today, Math.ceil(st.remaining / st.daily) - 1))}.
            </p>
          )}
        </Card>
      )}

      <Button variant="primary" className="mb-6 w-full" icon={<Plus size={18} />} onClick={() => setLogOpen(true)}>
        Catat bacaan hari ini
      </Button>

      <Section title="Daftar juz" action={rounds > 1 ? undefined : <span className="text-xs text-muted">Ketuk untuk menandai selesai</span>}>
        {rounds > 1 && <Segmented className="mb-3" value={String(r)} onChange={(v) => setRound(Number(v))} options={Array.from({ length: rounds }, (_, i) => ({ value: String(i), label: `Putaran ${i + 1}` }))} />}
        <div className="grid grid-cols-5 gap-2">
          {Array.from({ length: 30 }, (_, i) => i + 1).map((j) => {
            const done = !!doneRound[String(j)]
            return (
              <button
                key={j}
                type="button"
                onClick={() => toggleJuz(j)}
                aria-pressed={done}
                aria-label={`Juz ${j}${done ? ', selesai' : ''}`}
                className={cx('flex aspect-square flex-col items-center justify-center rounded-2xl border text-sm font-bold transition active:scale-95', done ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-surface')}
              >
                {done ? <Check size={16} /> : null}
                <span>{j}</span>
              </button>
            )
          })}
        </div>
        <p className="mt-2 text-xs text-muted">
          Sudah: {Object.keys(doneRound).length} juz · Belum: {30 - Object.keys(doneRound).length} juz
        </p>
      </Section>

      <Section title="Riwayat bacaan">
        {history.length === 0 ? (
          <Empty icon={<History size={28} />} title="Belum ada catatan" text="Tandai juz yang selesai atau catat jumlah halaman yang dibaca." />
        ) : (
          <Card className="divide-y divide-line/70 p-0">
            {history.slice(0, 60).map((h, i) => (
              <div key={i} className="flex items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{h.text}</p>
                  <p className="text-xs text-muted">{fmtDate(h.at, { weekday: true })}{h.sub ? ` · ${h.sub}` : ''}</p>
                </div>
                {h.id && (
                  <button
                    type="button"
                    aria-label="Hapus catatan"
                    className="flex h-10 w-10 items-center justify-center rounded-xl text-muted active:bg-surface-2"
                    onClick={async () => {
                      if (await confirmDialog({ title: 'Hapus catatan bacaan?', confirm: 'Hapus', danger: true })) update((d) => void (d.khatam.logs = d.khatam.logs.filter((l) => l.id !== h.id)))
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
          </Card>
        )}
      </Section>

      <GoalSheet open={goalOpen} onClose={() => setGoalOpen(false)} />
      <LogSheet open={logOpen} onClose={() => setLogOpen(false)} today={today} />
    </Page>
  )
}

function GoalSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const cur = useData((d) => d.khatam.goal)
  const [type, setType] = useState<KhatamGoal['type']>(cur?.type ?? 'khatam')
  const [rounds, setRounds] = useState(cur?.rounds ?? 1)
  const [perDay, setPerDay] = useState(String(cur?.perDay ?? (type === 'halaman' ? 20 : 1)))
  const [custom, setCustom] = useState(String(cur?.customJuz ?? 15))
  const [label, setLabel] = useState(cur?.customLabel ?? '')
  const pd = Math.max(1, Math.min(type === 'halaman' ? TOTAL_PAGES : 30, parseInt(perDay, 10) || 0))
  const save = () => {
    update((d) => {
      d.khatam.goal = { type, rounds, perDay: pd, customJuz: Math.max(1, Math.min(90, parseInt(custom, 10) || 1)), customLabel: label.trim(), setAt: new Date().toISOString() }
      const need = roundsFor(d.khatam.goal)
      while (d.khatam.done.length < need) d.khatam.done.push({})
    })
    toast('Target disimpan')
    onClose()
  }
  return (
    <Sheet open={open} onClose={onClose} title="Atur target" footer={<Button variant="primary" className="flex-1" onClick={save}>Simpan target</Button>}>
      <Label label="Jenis target" group>
        <div className="grid grid-cols-2 gap-2">
          {([['khatam', 'Khatam'], ['juz', 'Juz harian'], ['halaman', 'Halaman harian'], ['custom', 'Target khusus']] as const).map(([v, l]) => (
            <Button key={v} variant={type === v ? 'primary' : 'secondary'} size="sm" onClick={() => setType(v)}>
              {l}
            </Button>
          ))}
        </div>
      </Label>
      {type === 'khatam' && (
        <Label label="Berapa kali khatam?" group>
          <Segmented value={String(rounds)} onChange={(v) => setRounds(Number(v))} options={[1, 2, 3].map((n) => ({ value: String(n), label: `${n} kali` }))} />
          <p className="mt-2 text-xs text-muted">Setara sekitar {fmtNum((30 * rounds) / 30)} juz per hari selama 30 hari.</p>
        </Label>
      )}
      {(type === 'juz' || type === 'halaman') && (
        <Label label={type === 'juz' ? 'Juz per hari' : 'Halaman per hari'} hint={type === 'halaman' ? 'Mushaf standar Madinah: 604 halaman, sekitar 20 halaman per juz.' : undefined}>
          <Input inputMode="numeric" value={perDay} onChange={(e) => setPerDay(e.target.value.replace(/\D/g, '').slice(0, 3))} />
        </Label>
      )}
      {type === 'custom' && (
        <>
          <Label label="Nama target (opsional)">
            <Input value={label} maxLength={60} placeholder="Misalnya: Juz ‘Amma dan al-Baqarah" onChange={(e) => setLabel(e.target.value)} />
          </Label>
          <Label label="Jumlah juz yang ingin diselesaikan">
            <Input inputMode="numeric" value={custom} onChange={(e) => setCustom(e.target.value.replace(/\D/g, '').slice(0, 2))} />
          </Label>
        </>
      )}
      <Notice tone="tip">Target adalah alat bantu, bukan ukuran keimanan. Sesuaikan dengan kesehatan, pekerjaan, dan keluarga.</Notice>
    </Sheet>
  )
}

function LogSheet({ open, onClose, today }: { open: boolean; onClose: () => void; today: string }) {
  const [pages, setPages] = useState('')
  const [juz, setJuz] = useState('')
  const [note, setNote] = useState('')
  const [date, setDate] = useState(today)
  const n = parseInt(pages, 10) || 0
  const j = parseInt(juz, 10) || 0
  const save = () => {
    update((d) =>
      void d.khatam.logs.push({ id: newId(), date: date || today, pages: Math.min(604, n), juz: j >= 1 && j <= 30 ? j : undefined, note: note.trim().slice(0, 200), at: new Date().toISOString() }),
    )
    toast('Bacaan dicatat')
    setPages('')
    setJuz('')
    setNote('')
    onClose()
  }
  const range = j >= 1 && j <= 30 ? juzRange(j) : null
  return (
    <Sheet open={open} onClose={onClose} title="Catat bacaan" footer={<Button variant="primary" className="flex-1" disabled={n < 1} onClick={save}>Simpan</Button>}>
      <Label label="Jumlah halaman yang dibaca">
        <Input inputMode="numeric" value={pages} autoFocus placeholder="contoh: 10" onChange={(e) => setPages(e.target.value.replace(/\D/g, '').slice(0, 3))} />
      </Label>
      <Label label="Juz (opsional)" hint={range ? `Juz ${j}: ${SURAH[range.from.s - 1].latin} ${range.from.a} – ${SURAH[range.to.s - 1].latin} ${range.to.a} · ${pagesInJuz(j)} halaman` : undefined}>
        <Input inputMode="numeric" value={juz} placeholder="1–30" onChange={(e) => setJuz(e.target.value.replace(/\D/g, '').slice(0, 2))} />
      </Label>
      <Label label="Tanggal">
        <Input type="date" value={date} max={today} onChange={(e) => setDate(e.target.value)} />
      </Label>
      <Label label="Catatan (opsional)">
        <TextArea value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} />
      </Label>
      <p className="text-xs text-muted">Untuk menandai satu juz selesai, ketuk nomornya di daftar juz.</p>
    </Sheet>
  )
}
