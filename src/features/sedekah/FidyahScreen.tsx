import { HandCoins, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { parseRupiah, rupiah } from '../../components/common'
import { Badge, Button, Card, confirmDialog, Empty, Input, Label, Notice, Page, Section, Segmented, TextArea } from '../../components/ui'
import { fmtDateTime } from '../../lib/time'
import { newId, update, useData, type FidyahRecord } from '../../services/store'
import { toast } from '../../services/toast'

export default function FidyahScreen() {
  const nav = useNavigate()
  const list = useData((d) => d.fidyah)
  const [days, setDays] = useState('')
  const [per, setPer] = useState('')
  const [status, setStatus] = useState<FidyahRecord['status']>('belum')
  const [paid, setPaid] = useState('')
  const [note, setNote] = useState('')
  const d = parseInt(days, 10) || 0
  const p = parseRupiah(per)
  const total = d * p
  const save = () => {
    update((x) => void x.fidyah.unshift({ id: newId(), days: d, perDay: p, status, paid: status === 'lunas' ? total : status === 'sebagian' ? parseRupiah(paid) : 0, note: note.trim().slice(0, 500), createdAt: new Date().toISOString() }))
    toast('Perhitungan fidyah disimpan')
    setDays('')
    setNote('')
    setPaid('')
  }
  const money = (v: string, set: (s: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const n = e.target.value.replace(/\D/g, '').slice(0, 12)
    set(n ? Number(n).toLocaleString('id-ID') : '')
    void v
  }
  return (
    <Page title="Kalkulator Fidyah" back>
      <Notice tone="info" className="mb-4 text-sm">
        Nominal fidyah per hari berbeda menurut wilayah dan lembaga. Isi sesuai ketetapan BAZNAS atau lembaga zakat setempat. Fidyah dapat juga dibayar dengan makanan pokok (lihat <button type="button" className="font-semibold underline" onClick={() => nav('/panduan/fidyah')}>panduan fidyah</button>).
      </Notice>
      <Card className="mb-5">
        <Label label="Jumlah hari puasa yang ditinggalkan">
          <Input inputMode="numeric" value={days} placeholder="0" onChange={(e) => setDays(e.target.value.replace(/\D/g, '').slice(0, 4))} />
        </Label>
        <Label label="Nilai fidyah per hari (Rp)">
          <Input inputMode="numeric" value={per} placeholder="isi sesuai ketetapan setempat" onChange={money(per, setPer)} />
        </Label>
        <div className="mb-4 rounded-2xl bg-surface-2/70 p-3">
          <p className="text-sm text-muted">Total estimasi pembayaran</p>
          <p className="text-3xl font-extrabold text-accent-strong">{rupiah(total)}</p>
          <p className="text-xs text-muted">{d} hari × {rupiah(p)}</p>
        </div>
        <Label label="Status pembayaran" group>
          <Segmented value={status} onChange={setStatus} options={[{ value: 'belum', label: 'Belum' }, { value: 'sebagian', label: 'Sebagian' }, { value: 'lunas', label: 'Lunas' }]} />
        </Label>
        {status === 'sebagian' && (
          <Label label="Sudah dibayar (Rp)">
            <Input inputMode="numeric" value={paid} onChange={money(paid, setPaid)} />
          </Label>
        )}
        <Label label="Catatan">
          <TextArea value={note} maxLength={500} placeholder="Misalnya: untuk ibu, dibayar melalui masjid" onChange={(e) => setNote(e.target.value)} />
        </Label>
        <Button variant="primary" className="w-full" disabled={d < 1 || p <= 0} onClick={save}>Simpan perhitungan</Button>
      </Card>
      <Section title="Catatan fidyah">
        {list.length === 0 ? (
          <Empty icon={<HandCoins size={28} />} title="Belum ada catatan" />
        ) : (
          <div className="space-y-2">
            {list.map((f) => (
              <Card key={f.id} className="p-4">
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{rupiah(f.days * f.perDay)}</p>
                    <p className="text-xs text-muted">{f.days} hari × {rupiah(f.perDay)} · {fmtDateTime(f.createdAt)}</p>
                    {f.status === 'sebagian' && <p className="text-xs">Sudah dibayar {rupiah(f.paid)}, sisa {rupiah(Math.max(0, f.days * f.perDay - f.paid))}</p>}
                    {f.note && <p className="mt-1 text-sm">{f.note}</p>}
                  </div>
                  <Badge tone={f.status === 'lunas' ? 'good' : f.status === 'sebagian' ? 'gold' : 'warn'}>{f.status === 'lunas' ? 'Lunas' : f.status === 'sebagian' ? 'Sebagian' : 'Belum'}</Badge>
                </div>
                <div className="mt-2 flex gap-2">
                  {f.status !== 'lunas' && <Button size="sm" onClick={() => update((x) => { const r = x.fidyah.find((y) => y.id === f.id)!; r.status = 'lunas'; r.paid = r.days * r.perDay })}>Tandai lunas</Button>}
                  <Button size="sm" variant="ghost" icon={<Trash2 size={15} />} onClick={async () => (await confirmDialog({ title: 'Hapus catatan fidyah?', confirm: 'Hapus', danger: true })) && update((x) => void (x.fidyah = x.fidyah.filter((y) => y.id !== f.id)))}>Hapus</Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Section>
    </Page>
  )
}
