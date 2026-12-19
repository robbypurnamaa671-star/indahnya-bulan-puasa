import { Bell, Check, Gift, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Lantern } from '../../components/common'
import { Button, Card, IconButton, Input, Label, Page, ProgressBar, Section, Sheet, TextArea } from '../../components/ui'
import { useCtx } from '../../lib/schedule'
import { addDays, diffDays, fmtClock, fmtDate, useNow } from '../../lib/time'
import { ensurePermission, instantAt } from '../../services/notifications'
import { newId, update, useData, type ChecklistItem } from '../../services/store'
import { toast } from '../../services/toast'
import { cx } from '../../utils/util'

export default function IdulfitriScreen() {
  const now = useNow(1000)
  const { tz, today, ramadan } = useCtx(now)
  const nav = useNavigate()
  const idul = useData((d) => d.idul)
  const [note, setNote] = useState(idul.notes)
  const [remindOpen, setRemindOpen] = useState(false)
  const days = ramadan ? diffDays(today, ramadan.idulfitri) : 0
  const ms = ramadan ? instantAt(ramadan.idulfitri, '00:00', tz) - now : 0
  const done = idul.items.filter((i) => i.done).length
  return (
    <Page title="Persiapan Idulfitri" back actions={<IconButton label="Buat pengingat" onClick={() => setRemindOpen(true)}><Bell size={20} /></IconButton>}>
      <Card className="hero hero-stars mb-5 flex items-center gap-3 border-0">
        <Lantern size={44} className="shrink-0 text-gold" />
        <div className="min-w-0 flex-1">
          {ramadan && days > 0 ? (
            <>
              <p className="text-xs font-semibold uppercase tracking-wider text-white/70">Menuju 1 Syawal {ramadan.year} H</p>
              <p className="text-3xl font-extrabold">{days} hari lagi</p>
              {days <= 3 && <p className="font-semibold tabular-nums text-gold">{fmtClock(ms)}</p>}
              <p className="text-sm text-white/75">Perkiraan {fmtDate(ramadan.idulfitri, { weekday: true })}. Ikuti penetapan resmi pemerintah.</p>
            </>
          ) : (
            <>
              <p className="text-2xl font-extrabold">Selamat Hari Raya Idulfitri</p>
              <p className="text-sm text-white/80">Taqabbalallāhu minnā wa minkum.</p>
            </>
          )}
        </div>
      </Card>

      <Section title={`Checklist persiapan · ${done}/${idul.items.length}`}>
        <ProgressBar pct={idul.items.length ? (done / idul.items.length) * 100 : 0} className="mb-3" />
        <ChecklistEditor items={idul.items} onChange={(items) => update((d) => void (d.idul.items = items))} placeholder="Tambah persiapan pribadi" />
      </Section>

      <Section title="Daftar kebutuhan">
        <ChecklistEditor items={idul.needs} onChange={(items) => update((d) => void (d.idul.needs = items))} placeholder="Misalnya: kue kering 3 toples" empty="Catat kebutuhan belanja atau oleh-oleh agar tidak terlupa." />
      </Section>

      <Section title="Catatan persiapan">
        <TextArea rows={4} value={note} maxLength={2000} placeholder="Rencana silaturahmi, jadwal mudik, pembagian tugas keluarga…" onChange={(e) => setNote(e.target.value)} onBlur={() => update((d) => void (d.idul.notes = note))} />
      </Section>
      <Card className="flex items-center gap-3" onClick={() => nav('/panduan/idulfitri')}>
        <Gift size={22} className="text-gold-ink" />
        <span className="flex-1 text-sm font-semibold">Panduan sunnah dan shalat Idulfitri</span>
      </Card>
      <ReminderSheet open={remindOpen} onClose={() => setRemindOpen(false)} defaultDate={ramadan ? addDays(ramadan.idulfitri, -2) : today} min={today} />
    </Page>
  )
}

export function ChecklistEditor({ items, onChange, placeholder, empty }: { items: ChecklistItem[]; onChange: (i: ChecklistItem[]) => void; placeholder: string; empty?: string }) {
  const [text, setText] = useState('')
  const add = () => {
    if (!text.trim()) return
    onChange([...items, { id: newId(), text: text.trim().slice(0, 120), done: false, custom: true }])
    setText('')
  }
  return (
    <Card className="p-0">
      {items.length === 0 && empty && <p className="px-4 pt-4 text-sm text-muted">{empty}</p>}
      <div className="divide-y divide-line/60">
        {items.map((i) => (
          <div key={i.id} className="flex items-center">
            <button type="button" role="checkbox" aria-checked={i.done} onClick={() => onChange(items.map((x) => (x.id === i.id ? { ...x, done: !x.done } : x)))} className="flex min-h-14 flex-1 items-center gap-3 px-4 text-left">
              <span className={cx('flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2', i.done ? 'border-accent bg-accent text-accent-ink' : 'border-line')}>{i.done && <Check size={17} strokeWidth={3} />}</span>
              <span className={cx('text-[0.9375rem]', i.done && 'text-muted line-through')}>{i.text}</span>
            </button>
            <IconButton label={`Hapus ${i.text}`} onClick={() => onChange(items.filter((x) => x.id !== i.id))}><Trash2 size={16} className="text-muted" /></IconButton>
          </div>
        ))}
      </div>
      <div className="flex gap-2 border-t border-line/60 p-3">
        <Input value={text} maxLength={120} placeholder={placeholder} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} />
        <Button variant="primary" aria-label="Tambah" onClick={add} disabled={!text.trim()}><Plus size={18} /></Button>
      </div>
    </Card>
  )
}

function ReminderSheet({ open, onClose, defaultDate, min }: { open: boolean; onClose: () => void; defaultDate: string; min: string }) {
  const [date, setDate] = useState(defaultDate < min ? min : defaultDate)
  const [time, setTime] = useState('09:00')
  const [text, setText] = useState('Bayar zakat fitrah')
  const save = async () => {
    const ok = await ensurePermission()
    update((d) => void (d.calNotes[date] = { text: text.trim().slice(0, 500), special: true, time }))
    toast(ok ? 'Pengingat dibuat' : 'Pengingat dicatat di kalender. Izinkan notifikasi agar dapat muncul.')
    onClose()
  }
  return (
    <Sheet open={open} onClose={onClose} title="Pengingat persiapan" footer={<Button variant="primary" className="flex-1" disabled={!text.trim()} onClick={save}>Simpan pengingat</Button>}>
      <Label label="Pesan">
        <Input value={text} maxLength={140} onChange={(e) => setText(e.target.value)} />
      </Label>
      <div className="grid grid-cols-2 gap-2">
        <Label label="Tanggal"><Input type="date" value={date} min={min} onChange={(e) => e.target.value && setDate(e.target.value)} /></Label>
        <Label label="Jam"><Input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></Label>
      </div>
      <p className="text-xs text-muted">Pengingat disimpan sebagai catatan di Kalender pada tanggal tersebut.</p>
    </Sheet>
  )
}
