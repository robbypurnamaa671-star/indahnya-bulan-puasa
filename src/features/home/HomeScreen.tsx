import { BookOpen, BookOpenText, CalendarDays, ChevronRight, Compass, Gift, HandCoins, HandHeart, MapPin, NotebookPen, Settings2, Sparkles, Star } from 'lucide-react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { AyatText, Crescent, NeedLocation, PctRing } from '../../components/common'
import { Card, ProgressBar, Section } from '../../components/ui'
import { DOA, DOA_HARIAN_ROTASI } from '../../data/doa'
import { AYAT_PILIHAN, SAPAAN } from '../../data/misc'
import { fmtHijri } from '../../lib/hijri'
import { PRAYER_KEYS, PRAYER_NAMES } from '../../lib/prayer'
import { SURAH } from '../../lib/quran'
import { hijriOf, nextEvent, timesFor, useCtx } from '../../lib/schedule'
import { addDays, diffDays, fmtDate, fmtDuration, fmtTime, useNow, wall } from '../../lib/time'
import { useData } from '../../services/store'
import { cx } from '../../utils/util'
import { khatamStats } from '../khatam/logic'
import { DoaCard } from '../konten/DoaScreen'

export default function HomeScreen() {
  const now = useNow(1000)
  const ctx = useCtx(now)
  const { s, tz, today, ramadan, rDay } = ctx
  const nav = useNavigate()
  const habits = useData((d) => d.habits)
  const khatam = useData((d) => d.khatam)
  const dzLogs = useData((d) => d.dzikir.logs)
  const lastRead = useData((d) => d.quran.lastRead)
  const h = wall(now, tz).h
  const hijri = hijriOf(today, s)
  const t = timesFor(today, s)
  const tomorrow = timesFor(addDays(today, 1), s)
  const next = nextEvent(now, s, ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'])
  const inRamadan = rDay > 0
  const daysToRamadan = ramadan && !inRamadan ? diffDays(today, ramadan.start) : 0
  const daysToIdul = ramadan ? diffDays(today, ramadan.idulfitri) : 0

  // Berbuka: today's Maghrib until it passes, then tomorrow's. Imsak: the next imsak.
  const buka = t && tomorrow ? (now < t.maghrib ? t.maghrib : tomorrow.maghrib) : null
  const imsak = t && tomorrow ? (now < t.imsak ? t.imsak : tomorrow.imsak) : null
  const fastingNow = inRamadan && t && now >= t.imsak && now < t.maghrib

  const active = habits.items.filter((x) => x.aktif)
  const doneToday = (habits.checks[today] ?? []).filter((id) => active.some((x) => x.id === id)).length
  const kStats = khatamStats(khatam, today, ramadan)
  const dzToday = useMemo(() => dzLogs.filter((l) => l.date === today).reduce((a, l) => a + l.count, 0), [dzLogs, today])

  const dayIndex = inRamadan ? rDay - 1 : diffDays('2026-01-01', today)
  const ayat = AYAT_PILIHAN[((dayIndex % AYAT_PILIHAN.length) + AYAT_PILIHAN.length) % AYAT_PILIHAN.length]
  const doa = DOA.find((x) => x.id === DOA_HARIAN_ROTASI[((dayIndex % DOA_HARIAN_ROTASI.length) + DOA_HARIAN_ROTASI.length) % DOA_HARIAN_ROTASI.length])!

  return (
    <div className="min-h-full pb-32">
      <header className="hero hero-stars pt-safe rounded-b-[2rem] px-5 pb-6">
        <div className="mx-auto max-w-3xl">
          <div className="flex items-center gap-2 pt-4">
            <Crescent size={22} className="text-gold" />
            <span className="flex-1 text-sm font-semibold tracking-wide text-white/80">Indahnya Bulan Puasa</span>
            <button type="button" aria-label="Pengaturan" onClick={() => nav('/pengaturan')} className="flex h-11 w-11 items-center justify-center rounded-2xl text-white/80 active:bg-white/10">
              <Settings2 size={20} />
            </button>
          </div>
          <p className="mt-3 text-2xl font-bold">Assalamu’alaikum{s.name ? `, ${s.name}` : ''}</p>
          <p className="mt-0.5 text-sm text-white/75">
            {SAPAAN(h)}. {inRamadan ? 'Selamat menjalankan ibadah puasa.' : daysToIdul === 0 && ramadan && today === ramadan.idulfitri ? 'Selamat Hari Raya Idulfitri.' : 'Semoga hari ini penuh keberkahan.'}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-full bg-white/12 px-3 py-1 font-medium">{fmtHijri(hijri)}</span>
            <span className="rounded-full bg-white/12 px-3 py-1 text-white/85">{fmtDate(today, { weekday: true })}</span>
          </div>
          {inRamadan ? (
            <p className="mt-4 text-[1.75rem] font-extrabold leading-tight text-gold">Ramadan Hari ke-{rDay}</p>
          ) : ramadan && daysToRamadan > 0 ? (
            <p className="mt-4 text-lg font-bold text-gold">Ramadan {ramadan.year} H sekitar {daysToRamadan} hari lagi</p>
          ) : null}
          {ramadan && !inRamadan && daysToRamadan > 0 && <p className="text-xs text-white/65">Perkiraan 1 Ramadan: {fmtDate(ramadan.start, { weekday: true })}. Tetap ikuti penetapan resmi.</p>}

          {t && buka && imsak ? (
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className={cx('rounded-3xl p-4', fastingNow ? 'bg-gold text-[#1d1606]' : 'bg-white/10')}>
                <p className={cx('text-xs font-semibold uppercase tracking-wider', fastingNow ? 'text-[#1d1606]/70' : 'text-white/70')}>{inRamadan ? 'Waktu Berbuka' : 'Maghrib'}</p>
                <p className="mt-1 text-3xl font-extrabold tabular-nums">{fmtTime(buka, tz)}</p>
                <p className={cx('mt-1 text-xs leading-snug', fastingNow ? 'text-[#1d1606]/80' : 'text-white/75')}>{inRamadan ? `Berbuka puasa tinggal ${fmtDuration(buka - now)} lagi.` : `${fmtDuration(buka - now)} lagi`}</p>
              </div>
              <div className="rounded-3xl bg-white/10 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-white/70">Imsak</p>
                <p className="mt-1 text-3xl font-extrabold tabular-nums">{fmtTime(imsak, tz)}</p>
                <p className="mt-1 text-xs leading-snug text-white/75">Imsak {fmtDuration(imsak - now)} lagi.</p>
              </div>
            </div>
          ) : null}
          {s.locName && (
            <button type="button" onClick={() => nav('/pengaturan/lokasi')} className="mt-3 flex items-center gap-1.5 text-xs text-white/70">
              <MapPin size={13} /> {s.locName}
            </button>
          )}
        </div>
      </header>

      <main className="anim-page mx-auto max-w-3xl px-4 pt-5">
        {!t && <div className="mb-6"><NeedLocation /></div>}

        {t && (
          <Section title="Jadwal shalat hari ini" action={<button type="button" className="min-h-10 text-sm font-semibold text-accent-strong" onClick={() => nav('/jadwal')}>Lihat jadwal</button>}>
            <Card className="p-2">
              <div className="grid grid-cols-7 gap-0.5">
                {PRAYER_KEYS.map((k) => {
                  const isNext = next?.key === k && next.day === today
                  const passed = t[k] <= now
                  return (
                    <div key={k} className={cx('flex min-w-0 flex-col items-center rounded-xl px-0 py-2', isNext ? 'bg-accent text-accent-ink' : passed ? 'text-muted' : '')}>
                      <span className={cx('text-[0.62rem] font-semibold', isNext ? 'text-accent-ink/80' : 'text-muted')}>{PRAYER_NAMES[k]}</span>
                      <span className="mt-0.5 text-[0.8rem] font-bold tabular-nums tracking-tight">{fmtTime(t[k], tz)}</span>
                    </div>
                  )
                })}
              </div>
              {next && (
                <p className="px-2 pb-1 pt-2 text-center text-xs text-muted">
                  Shalat berikutnya: <b className="text-ink">{PRAYER_NAMES[next.key]}</b> pukul {fmtTime(next.at, tz)} · {fmtDuration(next.at - now)} lagi
                </p>
              )}
            </Card>
          </Section>
        )}

        <Section title="Ringkasan ibadah hari ini">
          <div className="grid grid-cols-3 gap-3">
            <Card onClick={() => nav('/ibadah')} className="flex flex-col items-center p-3 text-center">
              <PctRing pct={active.length ? (doneToday / Math.min(active.length, habits.dailyTarget)) * 100 : 0} size={58} stroke={6}>
                <span className="text-sm font-bold">{doneToday}</span>
              </PctRing>
              <span className="mt-2 text-xs font-semibold">Catatan ibadah</span>
              <span className="text-[0.7rem] text-muted">target {Math.min(active.length, habits.dailyTarget)}</span>
            </Card>
            <Card onClick={() => nav('/khatam')} className="flex flex-col items-center p-3 text-center">
              <PctRing pct={kStats.pct} size={58} stroke={6}>
                <span className="text-sm font-bold">{Math.round(kStats.pct)}%</span>
              </PctRing>
              <span className="mt-2 text-xs font-semibold">Target khatam</span>
              <span className="text-[0.7rem] text-muted">{kStats.goal ? `${kStats.doneJuz}/${kStats.totalJuz} juz` : 'belum diatur'}</span>
            </Card>
            <Card onClick={() => nav('/dzikir')} className="flex flex-col items-center p-3 text-center">
              <div className="flex h-[58px] w-[58px] items-center justify-center rounded-full bg-gold-soft text-lg font-bold text-gold-ink">{dzToday > 999 ? '999+' : dzToday}</div>
              <span className="mt-2 text-xs font-semibold">Dzikir</span>
              <span className="text-[0.7rem] text-muted">hitungan hari ini</span>
            </Card>
          </div>
        </Section>

        {lastRead && (
          <Card onClick={() => nav(`/quran/${lastRead.s}?a=${lastRead.a}`)} className="mb-6 flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent-strong">
              <BookOpen size={22} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs text-muted">Lanjutkan bacaan</span>
              <span className="block truncate font-semibold">
                {SURAH[lastRead.s - 1].latin} · ayat {lastRead.a}
              </span>
            </span>
            <ChevronRight size={18} className="text-muted" />
          </Card>
        )}

        <Section title="Ayat pilihan">
          <Card>
            <AyatText s={ayat[0]} a={ayat[1]} compact />
          </Card>
        </Section>

        <Section title="Doa harian" action={<button type="button" className="min-h-10 text-sm font-semibold text-accent-strong" onClick={() => nav('/doa')}>Semua doa</button>}>
          <DoaCard doa={doa} compact />
        </Section>

        <Section title="Menu cepat">
          <div className="grid grid-cols-4 gap-2">
            {[
              { to: '/quran', label: 'Al-Qur’an', icon: BookOpen },
              { to: '/dzikir', label: 'Tasbih', icon: Sparkles },
              { to: '/doa', label: 'Doa', icon: HandHeart },
              { to: '/kalender', label: 'Kalender', icon: CalendarDays },
              { to: '/jurnal', label: 'Jurnal', icon: NotebookPen },
              { to: '/panduan', label: 'Panduan', icon: BookOpenText },
              { to: '/sedekah', label: 'Sedekah', icon: HandCoins },
              { to: '/kiblat', label: 'Kiblat', icon: Compass },
              { to: '/idulfitri', label: 'Idulfitri', icon: Gift },
              { to: '/asmaul-husna', label: 'Asmaul Husna', icon: Star },
            ].map(({ to, label, icon: Icon }) => (
              <button key={to} type="button" onClick={() => nav(to)} className="flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-2xl px-1 py-2 text-center active:bg-surface-2">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-soft text-accent-strong">
                  <Icon size={21} />
                </span>
                <span className="text-[0.72rem] font-medium leading-tight">{label}</span>
              </button>
            ))}
          </div>
        </Section>

        {ramadan && inRamadan && daysToIdul > 0 && (
          <Card onClick={() => nav('/idulfitri')} className="mb-6">
            <p className="text-xs text-muted">Menuju Idulfitri {ramadan.year} H (perkiraan {fmtDate(ramadan.idulfitri)})</p>
            <p className="mt-1 text-lg font-bold">{daysToIdul} hari lagi</p>
            <ProgressBar pct={(rDay / ramadan.days) * 100} className="mt-2" />
          </Card>
        )}
      </main>
    </div>
  )
}
