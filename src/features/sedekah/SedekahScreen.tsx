import { Calculator, HandCoins, Pencil, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { parseRupiah, rupiah } from '../../components/common'
import { Badge, Button, Card, Chip, confirmDialog, Empty, Input, Label, MenuRow, Page, Section, Segmented, Select, Sheet, Stat, TextArea } from '../../components/ui'
import { useCtx } from '../../lib/schedule'
import { fmtDate, useNow } from '../../lib/time'
import { newId, update, useData, type Donation, type DonationType } from '../../services/store'
import { toast } from '../../services/toast'

export const JENIS: { value: DonationType; label: string }[] = [
  { value: 'sedekah', label: 'Sedekah harian' },
  { value: 'sedekah-jumat', label: 'Sedekah Jumat' },
  { value: 'zakat-fitrah', label: 'Zakat fitrah' },
  { value: 'zakat-mal', label: 'Zakat mal' },
  { value: 'fidyah', label: 'Fidyah' },
  { value: 'infak', label: 'Infak' },
  { value: 'wakaf', label: 'Wakaf' },
  { value: 'lainnya', label: 'Donasi lainnya' },
]
export const jenisLabel = (t: DonationType) => JENIS.find((j) => j.value === t)?.label ?? t
const GROUP: Record<DonationType, 'sedekah' | 'zakat' | 'infak'> = { sedekah: 'sedekah', 'sedekah-jumat': 'sedekah', 'zakat-fitrah': 'zakat', 'zakat-mal': 'zakat', fidyah: 'zakat', infak: 'infak', wakaf: 'infak', lainnya: 'infak' }

export default function SedekahScreen() {
  const nav = useNavigate()
  const list = useData((d) => d.donations)
  const [edit, setEdit] = useState<Donation | 'new' | null>(null)
  const [filter, setFilter] = useState<'all' | DonationType>('all')
  const totals = useMemo(() => {
    const t = { sedekah: 0, zakat: 0, infak: 0, all: 0 }
    for (const d of list) if (d.status === 'lunas') {
      t[GROUP[d.type]] += d.amount
      t.all += d.amount
    }
    return t
  }, [list])
  const shown = [...list].filter((d) => filter === 'all' || d.type === filter).sort((a, b) => (a.date === b.date ? (a.createdAt < b.createdAt ? 1 : -1) : a.date < b.date ? 1 : -1))
  return (
    <Page title="Sedekah & Zakat" subtitle="Catatan pribadi" back actions={<Button size="sm" variant="primary" icon={<Plus size={17} />} onClick={() => setEdit('new')}>Catat</Button>}>
      <div className="mb-3 grid grid-cols-2 gap-2">
        <Stat label="Total sedekah" value={rupiah(totals.sedekah)} />
        <Stat label="Total zakat & fidyah" value={rupiah(totals.zakat)} />
        <Stat label="Infak, wakaf & donasi" value={rupiah(totals.infak)} />
        <Stat label="Semua (sudah dibayar)" value={rupiah(totals.all)} />
      </div>
      <Card className="mb-5 p-0">
        <MenuRow icon={<Calculator size={20} />} title="Kalkulator zakat mal" sub="Estimasi dengan nisab yang Anda tentukan" onClick={() => nav('/zakat')} />
        <MenuRow icon={<HandCoins size={20} />} title="Kalkulator fidyah" onClick={() => nav('/fidyah')} />
      </Card>
      <Section title="Riwayat pembayaran">
        <div className="no-scrollbar -mx-4 mb-3 flex gap-2 overflow-x-auto px-4">
          <Chip active={filter === 'all'} onClick={() => setFilter('all')}>Semua</Chip>
          {JENIS.map((j) => <Chip key={j.value} active={filter === j.value} onClick={() => setFilter(j.value)}>{j.label}</Chip>)}
        </div>
        {shown.length === 0 ? (
          <Empty icon={<HandCoins size={28} />} title="Belum ada catatan" text="Catatan ini hanya untuk Anda sendiri, agar mudah mengingat kewajiban dan kebaikan yang sudah ditunaikan." />
        ) : (
          <Card className="divide-y divide-line/60 p-0">
            {shown.map((d) => (
              <button key={d.id} type="button" onClick={() => setEdit(d)} className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-surface-2">
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{jenisLabel(d.type)}</span>
                  <span className="block truncate text-xs text-muted">{fmtDate(d.date)}{d.recipient ? ` · ${d.recipient}` : ''}</span>
                </span>
                <span className="text-right">
                  <span className="block font-bold tabular-nums">{d.amount ? rupiah(d.amount) : d.inKind || '—'}</span>
                  {d.status === 'rencana' ? <Badge tone="warn">Belum dibayar</Badge> : <Badge tone="good">Lunas</Badge>}
                </span>
              </button>
            ))}
          </Card>
        )}
      </Section>
      <DonationSheet value={edit} onClose={() => setEdit(null)} />
    </Page>
  )
}

export function DonationSheet({ value, onClose, preset }: { value: Donation | 'new' | null; onClose: () => void; preset?: Partial<Donation> }) {
  const now = useNow(60000)
  const { today } = useCtx(now)
  const [form, setForm] = useState<Donation | null>(null)
  const [last, setLast] = useState<typeof value>(null)
  if (value !== last) {
    setLast(value)
    setForm(value === 'new' ? { id: newId(), type: 'sedekah', amount: 0, inKind: '', date: today, recipient: '', note: '', status: 'lunas', createdAt: new Date().toISOString(), ...preset } : value)
  }
  const [amountText, setAmountText] = useState('')
  const [lastId, setLastId] = useState('')
  if (form && form.id !== lastId) {
    setLastId(form.id)
    setAmountText(form.amount ? Math.round(form.amount).toLocaleString('id-ID') : '')
  }
  if (!form) return null
  const set = (p: Partial<Donation>) => setForm({ ...form, ...p })
  const existing = value !== 'new'
  const save = () => {
    const d = { ...form, amount: Math.round(parseRupiah(amountText)), recipient: form.recipient.trim().slice(0, 100), note: form.note.trim().slice(0, 500), inKind: form.inKind.trim().slice(0, 60) }
    update((x) => {
      const i = x.donations.findIndex((y) => y.id === d.id)
      if (i >= 0) x.donations[i] = d
      else x.donations.push(d)
    })
    toast('Catatan disimpan')
    onClose()
  }
  const valid = parseRupiah(amountText) > 0 || form.inKind.trim()
  return (
    <Sheet
      open={!!value}
      onClose={onClose}
      title={existing ? 'Ubah catatan' : 'Catat pembayaran'}
      footer={
        <>
          {existing && (
            <Button variant="danger" icon={<Trash2 size={17} />} onClick={async () => {
              if (!(await confirmDialog({ title: 'Hapus catatan ini?', confirm: 'Hapus', danger: true }))) return
              update((x) => void (x.donations = x.donations.filter((y) => y.id !== form.id)))
              onClose()
            }}>Hapus</Button>
          )}
          <Button variant="primary" className="flex-1" icon={existing ? <Pencil size={17} /> : undefined} disabled={!valid} onClick={save}>Simpan</Button>
        </>
      }
    >
      <Label label="Jenis">
        <Select value={form.type} onChange={(v) => set({ type: v })} options={JENIS} />
      </Label>
      <Label label="Jumlah (Rp)" hint="Kosongkan jika berupa barang, lalu isi kolom di bawah.">
        <Input inputMode="numeric" placeholder="0" value={amountText} onChange={(e) => { const n = e.target.value.replace(/\D/g, '').slice(0, 13); setAmountText(n ? Number(n).toLocaleString('id-ID') : '') }} />
      </Label>
      <Label label="Bentuk barang (opsional)">
        <Input value={form.inKind} maxLength={60} placeholder="Misalnya: 2,5 kg beras" onChange={(e) => set({ inKind: e.target.value })} />
      </Label>
      <Label label="Tanggal">
        <Input type="date" value={form.date} onChange={(e) => e.target.value && set({ date: e.target.value })} />
      </Label>
      <Label label="Penerima atau lembaga">
        <Input value={form.recipient} maxLength={100} placeholder="Misalnya: Masjid Al-Ikhlas, BAZNAS" onChange={(e) => set({ recipient: e.target.value })} />
      </Label>
      <Label label="Status" group>
        <Segmented value={form.status} onChange={(v) => set({ status: v })} options={[{ value: 'lunas', label: 'Sudah dibayar' }, { value: 'rencana', label: 'Belum dibayar' }]} />
      </Label>
      <Label label="Catatan">
        <TextArea value={form.note} maxLength={500} onChange={(e) => set({ note: e.target.value })} />
      </Label>
    </Sheet>
  )
}
