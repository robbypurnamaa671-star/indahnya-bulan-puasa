import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button, Card, confirmDialog, IconButton, Input, Label, Page, Section, Select, Toggle } from '../../components/ui'
import { newId, update, useData } from '../../services/store'

export default function HabitManageScreen() {
  const h = useData((d) => d.habits)
  const [nama, setNama] = useState('')
  const [grup, setGrup] = useState<'Shalat' | 'Ibadah' | 'Akhlak'>('Ibadah')
  const add = () => {
    update((d) => void d.habits.items.push({ id: 'h' + newId(), nama: nama.trim().slice(0, 60), grup, aktif: true, custom: true }))
    setNama('')
  }
  return (
    <Page title="Atur kebiasaan" back>
      <Section title="Target harian">
        <Card>
          <Label label={`Jumlah aktivitas per hari: ${Math.min(h.dailyTarget, h.items.filter((x) => x.aktif).length)}`} hint="Pilih angka yang realistis. Target bisa diubah kapan saja.">
            <input type="range" min={1} max={Math.max(1, h.items.filter((x) => x.aktif).length)} value={Math.min(h.dailyTarget, h.items.filter((x) => x.aktif).length)} onChange={(e) => update((d) => void (d.habits.dailyTarget = Number(e.target.value)))} className="w-full" />
          </Label>
        </Card>
      </Section>
      <Section title="Daftar kebiasaan">
        <Card className="divide-y divide-line/60 px-4 py-0">
          {h.items.map((x) => (
            <div key={x.id} className="flex items-center gap-2">
              <div className="flex-1">
                <Toggle label={x.nama} hint={x.grup + (x.custom ? ' · buatan sendiri' : '')} checked={x.aktif} onChange={(v) => update((d) => void (d.habits.items.find((i) => i.id === x.id)!.aktif = v))} />
              </div>
              {x.custom && (
                <IconButton label={`Hapus ${x.nama}`} onClick={async () => (await confirmDialog({ title: `Hapus “${x.nama}”?`, text: 'Catatan lama untuk kebiasaan ini tidak lagi ditampilkan.', confirm: 'Hapus', danger: true })) && update((d) => void (d.habits.items = d.habits.items.filter((i) => i.id !== x.id)))}>
                  <Trash2 size={17} className="text-muted" />
                </IconButton>
              )}
            </div>
          ))}
        </Card>
      </Section>
      <Section title="Tambah kebiasaan sendiri">
        <Card>
          <Label label="Nama kebiasaan">
            <Input value={nama} maxLength={60} placeholder="Misalnya: Mendengarkan kajian" onChange={(e) => setNama(e.target.value)} />
          </Label>
          <Label label="Kelompok">
            <Select value={grup} onChange={setGrup} options={[{ value: 'Shalat', label: 'Shalat' }, { value: 'Ibadah', label: 'Ibadah' }, { value: 'Akhlak', label: 'Akhlak' }]} />
          </Label>
          <Button variant="primary" icon={<Plus size={18} />} disabled={!nama.trim()} onClick={add}>Tambah</Button>
        </Card>
      </Section>
    </Page>
  )
}
