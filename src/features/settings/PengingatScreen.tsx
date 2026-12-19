import { BellRing } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button, Card, Input, Label, Notice, Page, Section, Toggle } from '../../components/ui'
import { ensurePermission, notificationsSupported, permissionState, planReminders } from '../../services/notifications'
import { getData, update, useData, type ReminderSettings } from '../../services/store'
import { fmtDateTime } from '../../lib/time'

export default function PengingatScreen() {
  const r = useData((d) => d.reminders)
  const [perm, setPerm] = useState<string>('unsupported')
  useEffect(() => {
    permissionState().then(setPerm)
  }, [])
  const set = async (p: Partial<ReminderSettings>) => {
    const turningOn = Object.values(p).some((v) => v === true)
    if (turningOn && notificationsSupported()) {
      const ok = await ensurePermission()
      setPerm(ok ? 'granted' : 'denied')
    }
    update((d) => void Object.assign(d.reminders, p))
  }
  const setShalat = (k: keyof ReminderSettings['shalat'], v: boolean) => set({ shalat: { ...r.shalat, [k]: v } })
  const next = planReminders(getData(), Date.now()).slice(0, 3)
  return (
    <Page title="Pengingat" back>
      {!notificationsSupported() && <Notice className="mb-4">Pengingat bekerja di aplikasi Android. Di browser, pengaturan tetap disimpan.</Notice>}
      {perm === 'denied' && <Notice tone="warn" className="mb-4">Izin notifikasi ditolak. Aktifkan melalui Pengaturan Android › Aplikasi › Indahnya Bulan Puasa › Notifikasi.</Notice>}
      <Section title="Ramadan">
        <Card>
          <Toggle label="Waktu sahur" hint={`${r.sahurMinutes} menit sebelum imsak`} checked={r.sahur} onChange={(v) => set({ sahur: v })} />
          {r.sahur && (
            <Label label={`Ingatkan ${r.sahurMinutes} menit sebelum imsak`}>
              <input type="range" min={15} max={120} step={5} value={r.sahurMinutes} onChange={(e) => set({ sahurMinutes: Number(e.target.value) })} className="w-full" />
            </Label>
          )}
          <Toggle label="Waktu imsak" checked={r.imsak} onChange={(v) => set({ imsak: v })} />
          <Toggle label="Waktu berbuka" checked={r.berbuka} onChange={(v) => set({ berbuka: v })} />
          <Toggle label="Hanya selama Ramadan" hint="Matikan untuk puasa sunnah di luar Ramadan" checked={r.ramadanOnly} onChange={(v) => set({ ramadanOnly: v })} />
        </Card>
      </Section>
      <Section title="Waktu shalat">
        <Card>
          {(['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'] as const).map((k) => (
            <Toggle key={k} label={k[0].toUpperCase() + k.slice(1)} checked={r.shalat[k]} onChange={(v) => setShalat(k, v)} />
          ))}
        </Card>
      </Section>
      <Section title="Kebiasaan harian">
        <Card>
          <TimeToggle label="Membaca Al-Qur’an" on={r.quran} time={r.quranTime} onToggle={(v) => set({ quran: v })} onTime={(t) => set({ quranTime: t })} />
          <TimeToggle label="Dzikir pagi" on={r.dzikirPagi} time={r.dzikirPagiTime} onToggle={(v) => set({ dzikirPagi: v })} onTime={(t) => set({ dzikirPagiTime: t })} />
          <TimeToggle label="Dzikir petang" on={r.dzikirPetang} time={r.dzikirPetangTime} onToggle={(v) => set({ dzikirPetang: v })} onTime={(t) => set({ dzikirPetangTime: t })} />
          <TimeToggle label="Catatan target ibadah harian" on={r.target} time={r.targetTime} onToggle={(v) => set({ target: v })} onTime={(t) => set({ targetTime: t })} />
        </Card>
      </Section>
      {next.length > 0 && (
        <Section title="Pengingat terdekat">
          <Card className="divide-y divide-line/50 p-0">
            {next.map((n) => (
              <div key={n.at + n.title} className="flex items-center gap-3 px-4 py-3">
                <BellRing size={18} className="text-accent-strong" />
                <span className="flex-1 text-sm">{n.title}</span>
                <span className="text-xs text-muted">{fmtDateTime(new Date(n.at).toISOString())}</span>
              </div>
            ))}
          </Card>
        </Section>
      )}
      <p className="text-center text-xs text-muted">Pengingat dijadwalkan untuk 7 hari ke depan dan diperbarui setiap kali aplikasi dibuka. Pada beberapa ponsel, mode hemat baterai dapat menunda notifikasi.</p>
      {perm === 'prompt' && <Button className="mt-4 w-full" onClick={async () => setPerm((await ensurePermission()) ? 'granted' : 'denied')}>Izinkan notifikasi</Button>}
    </Page>
  )
}

function TimeToggle({ label, on, time, onToggle, onTime }: { label: string; on: boolean; time: string; onToggle: (v: boolean) => void; onTime: (t: string) => void }) {
  return (
    <div>
      <Toggle label={label} hint={on ? `Setiap hari pukul ${time}` : undefined} checked={on} onChange={onToggle} />
      {on && <Input type="time" value={time} onChange={(e) => e.target.value && onTime(e.target.value)} className="mb-3" />}
    </div>
  )
}
