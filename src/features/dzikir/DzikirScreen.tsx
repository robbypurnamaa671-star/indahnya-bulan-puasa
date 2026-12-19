import { BarChart3, ChevronLeft, Moon, Plus, RotateCcw, Sun, Trash2, Vibrate, VibrateOff } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { Button, Card, confirmDialog, IconButton, Input, Label, MenuRow, Page, Section, Segmented, Sheet } from '../../components/ui'
import { DZIKIR } from '../../data/dzikir'
import { useCtx } from '../../lib/schedule'
import { useNow } from '../../lib/time'
import { tick } from '../../services/haptics'
import { getData, newId, update, useData } from '../../services/store'
import { toast } from '../../services/toast'
import { cx } from '../../utils/util'

export interface DzikirEntry {
  id: string
  nama: string
  ar: string
  latin?: string
  arti?: string
  target: number
  sumber?: string
  custom?: boolean
}

export function useDzikirList(): DzikirEntry[] {
  const custom = useData((d) => d.dzikir.custom)
  const targets = useData((d) => d.dzikir.targets)
  return useMemo(
    () => [
      ...DZIKIR.map((x) => ({ id: x.id, nama: x.nama, ar: x.ar, latin: x.latin, arti: x.arti, target: targets[x.id] ?? x.target, sumber: x.sumber })),
      ...custom.map((c) => ({ id: c.id, nama: c.nama, ar: c.ar, target: targets[c.id] ?? c.target, custom: true })),
    ],
    [custom, targets],
  )
}

export default function DzikirScreen() {
  const { id } = useParams()
  return id ? <Tasbih id={id} /> : <DzikirHome />
}

function DzikirHome() {
  const nav = useNavigate()
  const list = useDzikirList()
  const current = useData((d) => d.dzikir.current)
  const [addOpen, setAddOpen] = useState(false)
  return (
    <Page title="Dzikir Digital" subtitle="Tasbih sederhana dan dzikir harian" back actions={<IconButton label="Statistik dzikir" onClick={() => nav('/dzikir/statistik')}><BarChart3 size={20} /></IconButton>}>
      <Card className="mb-5 p-0">
        <MenuRow icon={<Sun size={20} />} title="Dzikir pagi" sub="Setelah Subuh hingga matahari meninggi" onClick={() => nav('/dzikir/set/pagi')} />
        <MenuRow icon={<Moon size={20} />} title="Dzikir petang" sub="Setelah Ashar hingga Maghrib" onClick={() => nav('/dzikir/set/petang')} />
      </Card>
      <Section title="Pilih dzikir" action={<Button size="sm" variant="ghost" icon={<Plus size={17} />} onClick={() => setAddOpen(true)}>Dzikir pribadi</Button>}>
        <div className="grid grid-cols-2 gap-2">
          {list.map((d) => (
            <Card key={d.id} onClick={() => nav(`/dzikir/tasbih/${d.id}`)} className="p-3.5">
              <p lang="ar" dir="rtl" className="font-arab truncate text-2xl leading-loose text-accent-strong">{d.ar || ' '}</p>
              <p className="truncate font-semibold">{d.nama}</p>
              <p className="text-xs text-muted">
                {current[d.id] ?? 0} / {d.target}
              </p>
            </Card>
          ))}
        </div>
      </Section>
      <p className="text-center text-xs text-muted">Hitungan hanya bertambah saat Anda mengetuk tombol. Tidak ada penghitung otomatis.</p>
      <AddCustom open={addOpen} onClose={() => setAddOpen(false)} />
    </Page>
  )
}

function AddCustom({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [nama, setNama] = useState('')
  const [ar, setAr] = useState('')
  const [target, setTarget] = useState('33')
  const save = () => {
    update((d) => void d.dzikir.custom.push({ id: 'c' + newId(), nama: nama.trim().slice(0, 60), ar: ar.trim().slice(0, 300), target: Math.max(1, Math.min(100000, parseInt(target, 10) || 33)) }))
    toast('Dzikir pribadi ditambahkan')
    setNama('')
    setAr('')
    onClose()
  }
  return (
    <Sheet open={open} onClose={onClose} title="Tambah dzikir pribadi" footer={<Button variant="primary" className="flex-1" disabled={!nama.trim()} onClick={save}>Simpan</Button>}>
      <Label label="Nama atau bacaan (Latin)">
        <Input value={nama} maxLength={60} placeholder="Misalnya: Hasbunallah wa ni’mal wakil" onChange={(e) => setNama(e.target.value)} />
      </Label>
      <Label label="Teks Arab (opsional)">
        <Input dir="rtl" lang="ar" value={ar} maxLength={300} onChange={(e) => setAr(e.target.value)} />
      </Label>
      <Label label="Target hitungan">
        <Input inputMode="numeric" value={target} onChange={(e) => setTarget(e.target.value.replace(/\D/g, '').slice(0, 6))} />
      </Label>
    </Sheet>
  )
}

function Tasbih({ id }: { id: string }) {
  const nav = useNavigate()
  const list = useDzikirList()
  const d = list.find((x) => x.id === id)
  const now = useNow(60000)
  const { today } = useCtx(now)
  const count = useData((x) => x.dzikir.current[id] ?? 0)
  const vibrate = useData((x) => x.dzikir.vibrate)
  const todayTotal = useData((x) => x.dzikir.logs.find((l) => l.date === today && l.id === id)?.count ?? 0)
  const [ring, setRing] = useState(0)
  const [targetOpen, setTargetOpen] = useState(false)
  if (!d) return <Navigate to="/dzikir" replace />
  const reached = count >= d.target
  const add = () => {
    const next = count + 1
    update((x) => {
      x.dzikir.current[id] = next
      const log = x.dzikir.logs.find((l) => l.date === today && l.id === id)
      if (log) log.count++
      else x.dzikir.logs.push({ date: today, id, count: 1 })
      if (x.dzikir.logs.length > 3000) x.dzikir.logs = x.dzikir.logs.slice(-3000)
    })
    setRing((r) => r + 1)
    if (vibrate) tick(next === d.target || (next > d.target && next % d.target === 0), true)
    if (next === d.target) toast(`Target ${d.target}× tercapai. Alhamdulillah.`)
  }
  const reset = async () => {
    if (count === 0) return
    if (!(await confirmDialog({ title: 'Mulai hitungan dari nol?', text: `Hitungan ${count} akan direset. Riwayat hari ini tetap tersimpan.`, confirm: 'Reset', danger: true }))) return
    update((x) => void (x.dzikir.current[id] = 0))
  }
  const pct = Math.min(100, (count / d.target) * 100)
  return (
    <div className="hero flex min-h-full flex-col">
      <header className="pt-safe">
        <div className="mx-auto flex min-h-14 max-w-3xl items-center gap-1 px-2">
          <IconButton label="Kembali" onClick={() => nav(-1)} className="text-white active:bg-white/10"><ChevronLeft size={24} /></IconButton>
          <h1 className="flex-1 truncate font-semibold">{d.nama}</h1>
          <IconButton label={vibrate ? 'Matikan getaran' : 'Nyalakan getaran'} onClick={() => update((x) => void (x.dzikir.vibrate = !vibrate))} className="text-white active:bg-white/10" aria-pressed={vibrate}>
            {vibrate ? <Vibrate size={20} /> : <VibrateOff size={20} />}
          </IconButton>
          {d.custom && (
            <IconButton
              label="Hapus dzikir pribadi"
              className="text-white active:bg-white/10"
              onClick={async () => {
                if (await confirmDialog({ title: 'Hapus dzikir pribadi ini?', text: 'Riwayat hitungannya tetap tersimpan.', confirm: 'Hapus', danger: true })) {
                  update((x) => void (x.dzikir.custom = x.dzikir.custom.filter((c) => c.id !== id)))
                  nav('/dzikir', { replace: true })
                }
              }}
            >
              <Trash2 size={19} />
            </IconButton>
          )}
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center px-6 pb-[calc(1.5rem+var(--sab))]">
        {d.ar && <p lang="ar" dir="rtl" className="font-arab mt-2 text-center text-4xl leading-[1.8] text-gold">{d.ar}</p>}
        {d.latin && <p className="mt-1 text-center text-white/80">{d.latin}</p>}
        {d.arti && <p className="text-center text-sm text-white/60">“{d.arti}”</p>}
        <button type="button" onClick={() => setTargetOpen(true)} className="mt-3 min-h-10 rounded-full bg-white/10 px-4 text-sm">
          Target: <b>{d.target}×</b> · ubah
        </button>
        <div className="flex flex-1 flex-col items-center justify-center py-4">
          <p className={cx('text-[5.5rem] font-extrabold leading-none tabular-nums', reached && 'text-gold')} aria-live="polite">{count}</p>
          <div className="mt-3 h-2 w-48 overflow-hidden rounded-full bg-white/15">
            <div className="h-full rounded-full bg-gold transition-all" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-2 text-sm text-white/70">{reached ? 'Target tercapai · boleh dilanjutkan' : `${d.target - count} lagi`} · hari ini {todayTotal}</p>
        </div>
        <div className="relative">
          <span key={ring} className={cx('pointer-events-none absolute inset-0 rounded-full border-4 border-gold', ring > 0 && 'tap-ring')} />
          <button type="button" onClick={add} aria-label={`Tambah hitungan ${d.nama}`} className="tasbih-btn flex h-48 w-48 items-center justify-center rounded-full bg-gold text-2xl font-bold text-[#1d1606] shadow-2xl transition active:scale-95">
            Ketuk
          </button>
        </div>
        <Button variant="ghost" className="mt-6 text-white active:bg-white/10" icon={<RotateCcw size={18} />} onClick={reset} disabled={count === 0}>
          Reset
        </Button>
      </div>
      <TargetSheet open={targetOpen} onClose={() => setTargetOpen(false)} id={id} current={d.target} />
    </div>
  )
}

function TargetSheet({ open, onClose, id, current }: { open: boolean; onClose: () => void; id: string; current: number }) {
  const preset = current === 33 || current === 100 ? String(current) : 'custom'
  const [mode, setMode] = useState(preset)
  const [val, setVal] = useState(String(current))
  const save = () => {
    const t = mode === 'custom' ? Math.max(1, Math.min(100000, parseInt(val, 10) || 33)) : Number(mode)
    update((d) => void (d.dzikir.targets[id] = t))
    onClose()
  }
  return (
    <Sheet open={open} onClose={onClose} title="Target hitungan" footer={<Button variant="primary" className="flex-1" onClick={save}>Simpan</Button>}>
      <Segmented value={mode} onChange={setMode} options={[{ value: '33', label: '33×' }, { value: '100', label: '100×' }, { value: 'custom', label: 'Custom' }]} className="mb-4" />
      {mode === 'custom' && (
        <Label label="Jumlah">
          <Input inputMode="numeric" autoFocus value={val} onChange={(e) => setVal(e.target.value.replace(/\D/g, '').slice(0, 6))} />
        </Label>
      )}
    </Sheet>
  )
}

export const dzikirName = (id: string) => DZIKIR.find((x) => x.id === id)?.nama ?? getData().dzikir.custom.find((c) => c.id === id)?.nama ?? 'Dzikir'
