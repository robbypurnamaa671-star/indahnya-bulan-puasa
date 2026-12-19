import { Share2 } from 'lucide-react'
import { Disclaimer, NeedLocation } from '../../components/common'
import { IconButton, Notice, Page } from '../../components/ui'
import { tzShort } from '../../data/cities'
import { toHijri } from '../../lib/hijri'
import { METHODS } from '../../lib/prayer'
import { calSettings, timesFor, useCtx } from '../../lib/schedule'
import { addDays, fmtDate, fmtTime, HARI, useNow, weekday } from '../../lib/time'
import { shareText } from '../../services/share'
import { cx } from '../../utils/util'

export default function ImsakiyahScreen() {
  const now = useNow(60000)
  const { s, tz, today, ramadan } = useCtx(now)
  if (!ramadan) return <Page title="Imsakiyah" back><Notice>Periode Ramadan tidak dapat ditentukan.</Notice></Page>
  const days = Array.from({ length: ramadan.days }, (_, i) => addDays(ramadan.start, i))
  const hasLoc = !!timesFor(today, s)
  const share = async () => {
    const rows = days.map((k, i) => {
      const t = timesFor(k, s)!
      return `${i + 1}. ${fmtDate(k, { short: true, year: false })}  Imsak ${fmtTime(t.imsak, tz)}  Subuh ${fmtTime(t.subuh, tz)}  Maghrib ${fmtTime(t.maghrib, tz)}`
    })
    await shareText('Jadwal Imsakiyah', `Jadwal Imsakiyah Ramadan ${ramadan.year} H\n${s.locName}\n\n${rows.join('\n')}\n\nMetode: ${METHODS.find((m) => m.id === s.method)?.name}. Dapat berbeda beberapa menit dari jadwal resmi.`)
  }
  return (
    <Page title={`Imsakiyah Ramadan ${ramadan.year} H`} subtitle={s.locName} back actions={hasLoc && <IconButton label="Bagikan" onClick={share}><Share2 size={20} /></IconButton>} wide>
      {!hasLoc ? (
        <NeedLocation />
      ) : (
        <>
          <Notice tone={ramadan.estimated ? 'warn' : 'info'} className="mb-4 text-xs">
            {ramadan.manual ? 'Tanggal 1 Ramadan mengikuti pengaturan manual Anda.' : 'Tanggal 1 Ramadan adalah perkiraan kalender Umm al-Qura.'} {ramadan.estimated && 'Penetapan resmi di Indonesia melalui sidang isbat; sesuaikan di Pengaturan › Kalender jika berbeda.'}
          </Notice>
          <div className="-mx-4 overflow-x-auto px-4">
            <table className="w-full min-w-[560px] border-separate border-spacing-0 text-sm tabular-nums">
              <thead>
                <tr className="text-left text-xs text-muted">
                  {['Hari', 'Tanggal', 'Imsak', 'Subuh', 'Terbit', 'Dzuhur', 'Ashar', 'Maghrib', 'Isya'].map((h) => (
                    <th key={h} className="sticky top-0 bg-bg px-2 py-2 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {days.map((k, i) => {
                  const t = timesFor(k, s)!
                  const isToday = k === today
                  const fri = weekday(k) === 5
                  const last10 = i >= 20
                  const h = toHijri(k, calSettings(s))
                  return (
                    <tr key={k} className={cx(isToday ? 'bg-accent-soft font-semibold' : last10 ? 'bg-gold-soft/50' : i % 2 ? 'bg-surface' : '')}>
                      <td className="rounded-l-xl px-2 py-2.5 font-bold">{i + 1}</td>
                      <td className="whitespace-nowrap px-2 py-2.5">
                        <span className={cx(fri && 'text-accent-strong font-semibold')}>{HARI[weekday(k)].slice(0, 3)}</span>, {fmtDate(k, { short: true, year: false })}
                        <span className="block text-[0.65rem] text-muted">{h.m === 9 ? `${h.d} Ramadan` : ''}</span>
                      </td>
                      <td className="px-2 py-2.5 font-semibold text-gold-ink">{fmtTime(t.imsak, tz)}</td>
                      <td className="px-2 py-2.5">{fmtTime(t.subuh, tz)}</td>
                      <td className="px-2 py-2.5 text-muted">{fmtTime(t.terbit, tz)}</td>
                      <td className="px-2 py-2.5">{fmtTime(t.dzuhur, tz)}</td>
                      <td className="px-2 py-2.5">{fmtTime(t.ashar, tz)}</td>
                      <td className="px-2 py-2.5 font-semibold text-accent-strong">{fmtTime(t.maghrib, tz)}</td>
                      <td className="rounded-r-xl px-2 py-2.5">{fmtTime(t.isya, tz)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted">Waktu dalam {tzShort(tz) || 'zona waktu perangkat'}. Baris kuning: sepuluh malam terakhir. Hari Jumat ditandai warna.</p>
          <div className="mt-4">
            <Disclaimer>Jadwal dihitung di perangkat dengan metode {METHODS.find((m) => m.id === s.method)?.name} dan dapat berbeda beberapa menit dari jadwal resmi Kemenag atau masjid setempat.</Disclaimer>
          </div>
        </>
      )}
    </Page>
  )
}
