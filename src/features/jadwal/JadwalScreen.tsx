import { CalendarRange, ChevronLeft, ChevronRight, Compass, Info, MapPin, Settings2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Disclaimer, NeedLocation } from '../../components/common'
import { tzShort } from '../../data/cities'
import { Button, Card, IconButton, MenuRow, Page, Section } from '../../components/ui'
import { fmtHijri, ramadanDay } from '../../lib/hijri'
import { METHODS, PRAYER_KEYS, PRAYER_NAMES } from '../../lib/prayer'
import { hijriOf, nextEvent, timesFor, useCtx } from '../../lib/schedule'
import { addDays, fmtClock, fmtDate, fmtTime, useNow } from '../../lib/time'
import { cx } from '../../utils/util'

export default function JadwalScreen() {
  const now = useNow(1000)
  const { s, tz, today, ramadan } = useCtx(now)
  const nav = useNavigate()
  const [day, setDay] = useState<string | null>(null)
  const k = day ?? today
  const t = timesFor(k, s)
  const next = nextEvent(now, s)
  const nextImsak = nextEvent(now, s, ['imsak'])
  const nextMaghrib = nextEvent(now, s, ['maghrib'])
  const rd = ramadanDay(k, ramadan)
  const method = METHODS.find((m) => m.id === s.method)!
  return (
    <Page title="Jadwal Shalat & Imsakiyah" subtitle={s.locName || 'Lokasi belum diatur'} actions={<IconButton label="Pengaturan jadwal" onClick={() => nav('/pengaturan/jadwal')}><Settings2 size={20} /></IconButton>}>
      {!t ? (
        <NeedLocation />
      ) : (
        <>
          {k === today && next && (
            <Card className="hero hero-stars mb-4 border-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/70">Menuju {PRAYER_NAMES[next.key]}</p>
              <p className="mt-1 text-4xl font-extrabold tabular-nums">{fmtClock(next.at - now)}</p>
              <p className="text-sm text-white/75">pukul {fmtTime(next.at, tz)} {tzShort(tz)}</p>
              <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                {nextMaghrib && (
                  <div className="rounded-2xl bg-white/10 p-3">
                    <p className="text-xs text-white/70">{rd > 0 ? 'Berbuka' : 'Maghrib'}</p>
                    <p className="font-bold tabular-nums">{fmtClock(nextMaghrib.at - now)}</p>
                  </div>
                )}
                {nextImsak && (
                  <div className="rounded-2xl bg-white/10 p-3">
                    <p className="text-xs text-white/70">Imsak</p>
                    <p className="font-bold tabular-nums">{fmtClock(nextImsak.at - now)}</p>
                  </div>
                )}
              </div>
            </Card>
          )}

          <div className="mb-3 flex items-center gap-1">
            <IconButton label="Hari sebelumnya" onClick={() => setDay(addDays(k, -1))}><ChevronLeft size={22} /></IconButton>
            <div className="min-w-0 flex-1 text-center">
              <p className="font-semibold">{k === today ? 'Hari ini' : fmtDate(k, { weekday: true })}</p>
              <p className="text-xs text-muted">{k === today ? fmtDate(k, { weekday: true }) + ' · ' : ''}{fmtHijri(hijriOf(k, s))}{rd ? ` · Ramadan ke-${rd}` : ''}</p>
            </div>
            <IconButton label="Hari berikutnya" onClick={() => setDay(addDays(k, 1))}><ChevronRight size={22} /></IconButton>
          </div>
          {k !== today && <Button size="sm" variant="ghost" className="mx-auto mb-2 flex" onClick={() => setDay(null)}>Kembali ke hari ini</Button>}

          <Card className="mb-4 divide-y divide-line/70 p-0">
            {PRAYER_KEYS.map((p) => {
              const isNext = k === today && next?.key === p && next.day === today
              return (
                <div key={p} className={cx('flex min-h-14 items-center px-4', isNext && 'bg-accent-soft')}>
                  <span className={cx('flex-1 text-[0.9375rem]', p === 'imsak' || p === 'terbit' ? 'text-muted' : 'font-semibold', isNext && 'text-accent-strong')}>
                    {PRAYER_NAMES[p]}
                    {isNext && <span className="ml-2 rounded-md bg-accent px-1.5 py-0.5 text-[0.65rem] font-bold text-accent-ink">BERIKUTNYA</span>}
                    {p === 'maghrib' && rd > 0 && <span className="ml-2 text-xs font-normal text-gold-ink">waktu berbuka</span>}
                  </span>
                  <span className={cx('text-lg font-bold tabular-nums', isNext && 'text-accent-strong')}>{fmtTime(t[p], tz)}</span>
                </div>
              )
            })}
          </Card>

          <Disclaimer>
            <p>
              <b>Metode:</b> {method.name} ({method.desc}). Mazhab Ashar: {s.madhab === 'hanafi' ? 'Hanafi' : 'Syafi’i (jumhur)'}. Imsak {s.imsakMinutes} menit sebelum Subuh.
            </p>
            <p className="mt-1">Dihitung di perangkat dari koordinat {s.lat?.toFixed(4)}, {s.lng?.toFixed(4)}. Jadwal dapat berbeda beberapa menit dari jadwal resmi Kemenag, masjid, atau otoritas setempat karena perbedaan metode, ketinggian tempat, dan pembulatan.</p>
          </Disclaimer>

          <Section className="mt-6">
            <Card className="p-0">
              <MenuRow icon={<CalendarRange size={20} />} title="Jadwal imsakiyah Ramadan" sub={ramadan ? `${ramadan.year} H · ${fmtDate(ramadan.start, { short: true })} – ${fmtDate(addDays(ramadan.idulfitri, -1), { short: true })}` : ''} onClick={() => nav('/jadwal/imsakiyah')} />
              <MenuRow icon={<MapPin size={20} />} title="Lokasi" sub={s.locName} onClick={() => nav('/pengaturan/lokasi')} />
              <MenuRow icon={<Info size={20} />} title="Metode & penyesuaian menit" sub={method.name} onClick={() => nav('/pengaturan/jadwal')} />
              <MenuRow icon={<Compass size={20} />} title="Arah kiblat" onClick={() => nav('/kiblat')} />
            </Card>
          </Section>
        </>
      )}
    </Page>
  )
}
