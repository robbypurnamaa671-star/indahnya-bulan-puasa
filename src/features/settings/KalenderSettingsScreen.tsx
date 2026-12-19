import { Minus, Plus } from 'lucide-react'
import { Button, Card, IconButton, Input, Label, Notice, Page, Section } from '../../components/ui'
import { fmtHijri, ramadanFor } from '../../lib/hijri'
import { calSettings, hijriOf, tzOf } from '../../lib/schedule'
import { addDays, fmtDate, todayKey } from '../../lib/time'
import { update, useSettings } from '../../services/store'

export default function KalenderSettingsScreen() {
  const s = useSettings()
  const today = todayKey(tzOf(s))
  const r = ramadanFor(today, calSettings(s))
  const set = (fn: (x: typeof s) => void) => update((d) => void fn(d.settings))
  return (
    <Page title="Kalender Hijriah" back>
      <Section title="Penyesuaian tanggal Hijriah">
        <Card>
          <div className="flex items-center gap-2">
            <IconButton label="Kurangi satu hari" onClick={() => set((x) => void (x.hijriOffset = Math.max(-2, x.hijriOffset - 1)))}><Minus size={18} /></IconButton>
            <div className="flex-1 text-center">
              <p className="text-2xl font-bold">{s.hijriOffset > 0 ? '+' : ''}{s.hijriOffset} hari</p>
              <p className="text-sm text-muted">Hari ini: {fmtHijri(hijriOf(today, s))}</p>
            </div>
            <IconButton label="Tambah satu hari" onClick={() => set((x) => void (x.hijriOffset = Math.min(2, x.hijriOffset + 1)))}><Plus size={18} /></IconButton>
          </div>
          <p className="mt-3 text-xs text-muted">Dasar perhitungan: kalender Umm al-Qura. Geser jika tanggal resmi di Indonesia berbeda.</p>
        </Card>
      </Section>
      <Section title="Tanggal resmi Ramadan & Idulfitri">
        <Card>
          <Label label="1 Ramadan (opsional)" hint="Isi setelah pemerintah mengumumkan hasil sidang isbat.">
            <Input type="date" value={s.ramadanStart} onChange={(e) => set((x) => void (x.ramadanStart = e.target.value))} />
          </Label>
          <Label label="1 Syawal / Idulfitri (opsional)">
            <Input type="date" value={s.syawalStart} onChange={(e) => set((x) => void (x.syawalStart = e.target.value))} />
          </Label>
          {(s.ramadanStart || s.syawalStart) && <Button size="sm" variant="ghost" onClick={() => set((x) => { x.ramadanStart = ''; x.syawalStart = '' })}>Hapus tanggal manual</Button>}
        </Card>
      </Section>
      {r && (
        <Notice tone="info" title="Periode yang dipakai aplikasi">
          Ramadan {r.year} H: {fmtDate(r.start, { weekday: true })} sampai {fmtDate(addDays(r.idulfitri, -1), { weekday: true })} ({r.days} hari). Idulfitri: {fmtDate(r.idulfitri, { weekday: true })}.
          {r.estimated ? ' Sebagian tanggal masih perkiraan.' : ''}
        </Notice>
      )}
      <p className="mt-4 text-xs text-muted">Aplikasi ini tidak menetapkan awal Ramadan atau hari raya. Penetapan resmi di Indonesia dilakukan Kementerian Agama melalui sidang isbat; sebagian organisasi menetapkan dengan metode sendiri.</p>
    </Page>
  )
}
