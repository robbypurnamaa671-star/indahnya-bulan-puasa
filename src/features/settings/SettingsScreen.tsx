import { Bell, CalendarCog, Clock, Database, MapPin } from 'lucide-react'
import { useNavigate } from 'react-router'
import { Card, Input, Label, MenuRow, Page, Section, Segmented, Toggle } from '../../components/ui'
import { update, useSettings, type Settings } from '../../services/store'
import { ReaderSettings } from '../quran/ReaderScreen'

export default function SettingsScreen() {
  const s = useSettings()
  const nav = useNavigate()
  const set = (p: Partial<Settings>) => update((d) => void Object.assign(d.settings, p))
  return (
    <Page title="Pengaturan" back>
      <Section title="Profil">
        <Card>
          <Label label="Nama panggilan (opsional)" hint="Dipakai untuk sapaan di beranda. Tersimpan hanya di perangkat.">
            <Input value={s.name} maxLength={40} placeholder="Misalnya: Fatimah" onChange={(e) => set({ name: e.target.value })} />
          </Label>
        </Card>
      </Section>
      <Section title="Tampilan">
        <Card>
          <Label label="Ukuran huruf aplikasi" group>
            <Segmented value={s.fontSize} onChange={(v) => set({ fontSize: v })} options={[{ value: 'small', label: 'Kecil' }, { value: 'default', label: 'Normal' }, { value: 'large', label: 'Besar' }]} />
          </Label>
          <ReaderSettings />
          <Toggle label="Tampilkan transliterasi Latin" hint="Pada doa dan dzikir" checked={s.showLatin} onChange={(v) => set({ showLatin: v })} />
          <Toggle label="Getaran saat mengetuk" hint="Pada tasbih dan checklist" checked={s.haptics} onChange={(v) => set({ haptics: v })} />
        </Card>
      </Section>
      <Section title="Jadwal & kalender">
        <Card className="divide-y divide-line/50 p-0">
          <MenuRow icon={<MapPin size={20} />} title="Lokasi" sub={s.locName || 'Belum diatur'} onClick={() => nav('/pengaturan/lokasi')} />
          <MenuRow icon={<Clock size={20} />} title="Metode & penyesuaian jadwal" onClick={() => nav('/pengaturan/jadwal')} />
          <MenuRow icon={<CalendarCog size={20} />} title="Kalender Hijriah & tanggal Ramadan" onClick={() => nav('/pengaturan/kalender')} />
          <MenuRow icon={<Bell size={20} />} title="Pengingat" onClick={() => nav('/pengaturan/pengingat')} />
          <MenuRow icon={<Database size={20} />} title="Cadangan & data" onClick={() => nav('/pengaturan/data')} />
        </Card>
      </Section>
    </Page>
  )
}
