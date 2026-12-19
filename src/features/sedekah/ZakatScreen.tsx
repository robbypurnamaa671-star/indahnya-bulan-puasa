import { useState } from 'react'
import { parseRupiah, rupiah } from '../../components/common'
import { Button, Card, Input, Label, Notice, Page, Section, Segmented, Select, Toggle } from '../../components/ui'
import { update, useData } from '../../services/store'
import { DonationSheet } from './SedekahScreen'

type Jenis = 'uang' | 'emas' | 'perak' | 'dagang' | 'penghasilan' | 'pertanian'
const JENIS: { value: Jenis; label: string }[] = [
  { value: 'uang', label: 'Uang, tabungan & deposito' },
  { value: 'emas', label: 'Emas' },
  { value: 'perak', label: 'Perak' },
  { value: 'dagang', label: 'Harta perdagangan' },
  { value: 'penghasilan', label: 'Penghasilan / profesi' },
  { value: 'pertanian', label: 'Hasil pertanian' },
]

function MoneyInput({ value, onChange, placeholder = '0' }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return <Input inputMode="numeric" placeholder={placeholder} value={value} onChange={(e) => { const n = e.target.value.replace(/\D/g, '').slice(0, 15); onChange(n ? Number(n).toLocaleString('id-ID') : '') }} />
}
const numIn = (s: string) => { const n = parseFloat(s.replace(',', '.')); return Number.isFinite(n) ? n : 0 }

export default function ZakatScreen() {
  const z = useData((d) => d.zakat)
  const [jenis, setJenis] = useState<Jenis>('uang')
  const [harta, setHarta] = useState('')
  const [utang, setUtang] = useState('')
  const [gram, setGram] = useState('')
  const [hargaPerak, setHargaPerak] = useState('')
  const [kg, setKg] = useState('')
  const [hargaKg, setHargaKg] = useState('')
  const [irigasi, setIrigasi] = useState<'hujan' | 'biaya'>('hujan')
  const [haul, setHaul] = useState(false)
  const [record, setRecord] = useState<null | 'new'>(null)

  const goldPrice = parseRupiah(z.goldPrice)
  const nisabGram = numIn(z.nisabGram) || 85
  const nisabEmas = goldPrice * nisabGram

  let total = 0
  let nisab = nisabEmas
  let rate = 0.025
  let nisabNote = `${nisabGram} gram emas × ${rupiah(goldPrice)}`
  let needHaul = true
  switch (jenis) {
    case 'uang':
      total = parseRupiah(harta) - parseRupiah(utang)
      break
    case 'emas':
      total = numIn(gram) * goldPrice
      break
    case 'perak':
      total = numIn(gram) * parseRupiah(hargaPerak)
      nisab = 595 * parseRupiah(hargaPerak)
      nisabNote = `595 gram perak × ${rupiah(parseRupiah(hargaPerak))}`
      break
    case 'dagang':
      total = parseRupiah(harta) - parseRupiah(utang)
      break
    case 'penghasilan':
      total = parseRupiah(harta) - parseRupiah(utang)
      nisab = nisabEmas / 12
      nisabNote = `nisab emas setahun dibagi 12 (${nisabGram} gram × ${rupiah(goldPrice)} ÷ 12)`
      needHaul = false
      break
    case 'pertanian':
      total = numIn(kg) * parseRupiah(hargaKg)
      nisab = 653 * parseRupiah(hargaKg)
      nisabNote = `653 kg gabah/hasil panen (5 wasaq) × ${rupiah(parseRupiah(hargaKg))}`
      rate = irigasi === 'hujan' ? 0.1 : 0.05
      needHaul = false
      break
  }
  const nisabKnown = nisab > 0
  const wajib = nisabKnown && total >= nisab && (!needHaul || haul)
  const zakat = wajib ? total * rate : 0
  const setZ = (p: Partial<typeof z>) => update((d) => void Object.assign(d.zakat, p))

  return (
    <Page title="Kalkulator Zakat Mal" subtitle="Estimasi, bukan fatwa" back>
      <Section title="Parameter nisab">
        <Card>
          <Label label="Harga emas per gram (Rp)" hint="Isi dengan harga emas terkini dari sumber yang Anda percaya. Aplikasi tidak menetapkan harga emas.">
            <MoneyInput value={z.goldPrice} onChange={(v) => setZ({ goldPrice: v })} placeholder="isi harga emas hari ini" />
          </Label>
          <Label label="Nisab emas (gram)" hint="Umumnya 85 gram (setara 20 dinar). Ubah jika lembaga zakat Anda memakai ukuran lain.">
            <Input inputMode="decimal" value={z.nisabGram} onChange={(e) => setZ({ nisabGram: e.target.value.replace(/[^\d.,]/g, '').slice(0, 6) })} />
          </Label>
          {nisabEmas > 0 && <p className="text-sm">Nisab emas setahun: <b>{rupiah(nisabEmas)}</b></p>}
        </Card>
      </Section>

      <Section title="Harta">
        <Card>
          <Label label="Jenis harta">
            <Select value={jenis} onChange={setJenis} options={JENIS} />
          </Label>
          {(jenis === 'uang' || jenis === 'dagang' || jenis === 'penghasilan') && (
            <>
              <Label label={jenis === 'uang' ? 'Total uang, tabungan & deposito (Rp)' : jenis === 'dagang' ? 'Modal diputar + stok barang + piutang lancar (Rp)' : 'Penghasilan per bulan (Rp)'}>
                <MoneyInput value={harta} onChange={setHarta} />
              </Label>
              <Label label={jenis === 'penghasilan' ? 'Kebutuhan pokok / cicilan per bulan (Rp, opsional)' : 'Utang jatuh tempo yang harus dibayar (Rp)'} hint={jenis === 'penghasilan' ? 'Sebagian ulama menghitung dari penghasilan kotor, sebagian dari penghasilan bersih setelah kebutuhan pokok.' : 'Utang yang jatuh tempo saat ini mengurangi harta yang dihitung.'}>
                <MoneyInput value={utang} onChange={setUtang} />
              </Label>
            </>
          )}
          {(jenis === 'emas' || jenis === 'perak') && (
            <>
              <Label label={`Berat ${jenis} yang disimpan (gram)`} hint={jenis === 'emas' ? 'Perhiasan yang dipakai wajar diperselisihkan zakatnya: mayoritas ulama mazhab Syafi’i, Maliki, dan Hanbali tidak mewajibkan, mazhab Hanafi mewajibkan.' : undefined}>
                <Input inputMode="decimal" value={gram} onChange={(e) => setGram(e.target.value.replace(/[^\d.,]/g, '').slice(0, 8))} />
              </Label>
              {jenis === 'perak' && (
                <Label label="Harga perak per gram (Rp)">
                  <MoneyInput value={hargaPerak} onChange={setHargaPerak} />
                </Label>
              )}
            </>
          )}
          {jenis === 'pertanian' && (
            <>
              <Label label="Hasil panen (kg)">
                <Input inputMode="decimal" value={kg} onChange={(e) => setKg(e.target.value.replace(/[^\d.,]/g, '').slice(0, 9))} />
              </Label>
              <Label label="Harga per kg (Rp)">
                <MoneyInput value={hargaKg} onChange={setHargaKg} />
              </Label>
              <Label label="Pengairan" group>
                <Segmented value={irigasi} onChange={setIrigasi} options={[{ value: 'hujan', label: 'Tadah hujan (10%)' }, { value: 'biaya', label: 'Irigasi berbiaya (5%)' }]} />
              </Label>
            </>
          )}
          {needHaul && <Toggle label="Sudah dimiliki selama satu tahun Hijriah (haul)" hint="Syarat wajib zakat untuk jenis harta ini." checked={haul} onChange={setHaul} />}
        </Card>
      </Section>

      <Section title="Hasil estimasi">
        <Card className={wajib ? 'border-accent/40' : ''}>
          {!nisabKnown ? (
            <p className="text-sm text-muted">Isi {jenis === 'perak' ? 'harga perak' : jenis === 'pertanian' ? 'harga per kg' : 'harga emas per gram'} terlebih dahulu agar nisab dapat dihitung.</p>
          ) : (
            <>
              <Row k="Harta yang dihitung" v={rupiah(Math.max(0, total))} />
              <Row k="Nisab" v={rupiah(nisab)} sub={nisabNote} />
              <Row k="Tarif" v={`${(rate * 100).toLocaleString('id-ID')}%`} />
              <div className="mt-3 rounded-2xl bg-surface-2/70 p-3">
                {wajib ? (
                  <>
                    <p className="text-sm text-muted">Estimasi zakat</p>
                    <p className="text-3xl font-extrabold text-accent-strong">{rupiah(zakat)}</p>
                    <Button size="sm" variant="primary" className="mt-3" onClick={() => setRecord('new')}>Catat sebagai rencana zakat</Button>
                  </>
                ) : (
                  <p className="text-sm">{total < nisab ? 'Harta belum mencapai nisab, sehingga belum wajib zakat mal. Tetap dianjurkan bersedekah.' : 'Harta sudah mencapai nisab, tetapi belum genap satu tahun (haul).'}</p>
                )}
              </div>
            </>
          )}
        </Card>
      </Section>

      <Notice tone="warn" title="Asumsi dan catatan" className="text-sm">
        <ul className="list-disc space-y-1 pl-4">
          <li>Setiap jenis harta memiliki ketentuan sendiri; kalkulator ini hanya mencakup jenis yang umum. Zakat hewan ternak, rikaz, dan barang tambang tidak dihitung di sini.</li>
          <li>Tarif 2,5% untuk uang, emas, perak, perdagangan, dan penghasilan; 5% atau 10% untuk hasil pertanian.</li>
          <li>Zakat penghasilan termasuk persoalan ijtihad kontemporer (antara lain Fatwa MUI No. 3 Tahun 2003). Ada yang membayarnya bulanan, ada yang tahunan.</li>
          <li>Hasil ini adalah estimasi. Pastikan perhitungan sesuai ketentuan syariah dan konsultasikan dengan lembaga zakat yang terpercaya seperti BAZNAS atau LAZ resmi.</li>
        </ul>
      </Notice>
      <DonationSheet value={record} onClose={() => setRecord(null)} preset={{ type: 'zakat-mal', amount: Math.round(zakat), status: 'rencana' }} />
    </Page>
  )
}

function Row({ k, v, sub }: { k: string; v: string; sub?: string }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-line/60 py-2 text-sm last:border-0">
      <span className="text-muted">{k}{sub && <span className="block text-xs">{sub}</span>}</span>
      <span className="shrink-0 font-semibold tabular-nums">{v}</span>
    </div>
  )
}
