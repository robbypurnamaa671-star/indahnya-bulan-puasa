import { Minus, Plus, RotateCcw } from 'lucide-react'
import { Button, Card, IconButton, Label, Notice, Page, Section, Segmented, Select } from '../../components/ui'
import { TZ_OPTIONS } from '../../data/cities'
import { METHODS, PRAYER_KEYS, PRAYER_NAMES, type PrayerKey } from '../../lib/prayer'
import { timesFor, tzOf } from '../../lib/schedule'
import { fmtTime, todayKey } from '../../lib/time'
import { update, useSettings } from '../../services/store'

export default function JadwalSettingsScreen() {
  const s = useSettings()
  const set = (fn: (x: typeof s) => void) => update((d) => void fn(d.settings))
  const t = timesFor(todayKey(tzOf(s)), s)
  return (
    <Page title="Metode & penyesuaian jadwal" back>
      <Section title="Metode perhitungan">
        <Card>
          <Select value={s.method} onChange={(v) => set((x) => void (x.method = v))} options={METHODS.map((m) => ({ value: m.id, label: m.name }))} />
          <p className="mt-2 text-sm text-muted">{METHODS.find((m) => m.id === s.method)?.desc}</p>
          <Label label="Mazhab untuk waktu Ashar" group>
            <Segmented value={s.madhab} onChange={(v) => set((x) => void (x.madhab = v))} options={[{ value: 'syafii', label: 'Syafi’i (jumhur)' }, { value: 'hanafi', label: 'Hanafi' }]} />
          </Label>
          <Label label={`Imsak: ${s.imsakMinutes} menit sebelum Subuh`} hint="Di Indonesia umumnya 10 menit.">
            <input type="range" min={0} max={20} value={s.imsakMinutes} onChange={(e) => set((x) => void (x.imsakMinutes = Number(e.target.value)))} className="w-full" />
          </Label>
        </Card>
      </Section>
      <Section title="Penyesuaian manual (menit)" action={<Button size="sm" variant="ghost" icon={<RotateCcw size={15} />} onClick={() => set((x) => void PRAYER_KEYS.forEach((k) => (x.adjust[k] = 0)))}>Reset</Button>}>
        <Card className="divide-y divide-line/50 p-0">
          {PRAYER_KEYS.map((k: PrayerKey) => (
            <div key={k} className="flex items-center gap-2 px-4 py-2">
              <span className="flex-1">
                <span className="block font-medium">{PRAYER_NAMES[k]}</span>
                {t && <span className="text-xs text-muted">Hari ini {fmtTime(t[k], tzOf(s))}</span>}
              </span>
              <IconButton label={`Kurangi ${PRAYER_NAMES[k]}`} onClick={() => set((x) => void (x.adjust[k] = Math.max(-30, x.adjust[k] - 1)))}><Minus size={18} /></IconButton>
              <span className="w-10 text-center font-semibold tabular-nums">{s.adjust[k] > 0 ? '+' : ''}{s.adjust[k]}</span>
              <IconButton label={`Tambah ${PRAYER_NAMES[k]}`} onClick={() => set((x) => void (x.adjust[k] = Math.min(30, x.adjust[k] + 1)))}><Plus size={18} /></IconButton>
            </div>
          ))}
        </Card>
        <p className="mt-2 text-xs text-muted">Gunakan penyesuaian untuk mencocokkan dengan jadwal masjid atau Kemenag setempat.</p>
      </Section>
      <Section title="Zona waktu">
        <Card>
          <Select value={s.tz} onChange={(v) => set((x) => void (x.tz = v))} options={TZ_OPTIONS.map((o) => ({ value: o.value, label: o.label }))} />
        </Card>
      </Section>
      <Notice tone="info" className="text-xs">
        Metode “Kementerian Agama RI” memakai sudut Subuh −20° dan Isya −18° dengan ihtiyat (kehati-hatian) 2 menit, sebagai pendekatan kriteria yang dipakai Kemenag. Hasilnya dapat berbeda 1–2 menit dari jadwal resmi karena perbedaan data ketinggian, koordinat, dan pembulatan.
      </Notice>
    </Page>
  )
}
