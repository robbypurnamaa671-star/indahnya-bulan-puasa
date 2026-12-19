// Glue between settings and the pure prayer/hijri modules.
import { useMemo } from 'react'
import type { Settings } from '../services/store'
import { useSettings } from '../services/store'
import { computeDay, type DayTimes, type PrayerKey, type PrayerSettings } from './prayer'
import { ramadanDay, ramadanFor, toHijri, type CalendarSettings, type RamadanPeriod } from './hijri'
import { addDays, dayKey } from './time'

export const tzOf = (s: Settings) => (s.tz === 'auto' ? undefined : s.tz)
export const hasLocation = (s: Settings) => s.lat !== null && s.lng !== null

export function prayerSettings(s: Settings): PrayerSettings | null {
  if (s.lat === null || s.lng === null) return null
  return { lat: s.lat, lng: s.lng, method: s.method, madhab: s.madhab, imsakMinutes: s.imsakMinutes, adjust: s.adjust }
}
export const calSettings = (s: Settings): CalendarSettings => ({ hijriOffset: s.hijriOffset, ramadanStart: s.ramadanStart, syawalStart: s.syawalStart })

const cache = new Map<string, DayTimes | null>()
export function timesFor(k: string, s: Settings): DayTimes | null {
  const ps = prayerSettings(s)
  if (!ps) return null
  const key = k + JSON.stringify(ps)
  if (!cache.has(key)) {
    if (cache.size > 500) cache.clear()
    cache.set(key, computeDay(k, ps))
  }
  return cache.get(key)!
}

export interface NextEvent {
  key: PrayerKey
  at: number
  day: string
}

const ORDER: PrayerKey[] = ['imsak', 'subuh', 'terbit', 'dzuhur', 'ashar', 'maghrib', 'isya']

/** Next schedule event after `now` (looks into tomorrow), optionally filtered. */
export function nextEvent(now: number, s: Settings, only?: PrayerKey[]): NextEvent | null {
  const tz = tzOf(s)
  const today = dayKey(now, tz)
  for (const k of [today, addDays(today, 1), addDays(today, 2)]) {
    const t = timesFor(k, s)
    if (!t) return null
    for (const p of ORDER) if ((!only || only.includes(p)) && t[p] > now) return { key: p, at: t[p], day: k }
  }
  return null
}

/** Current prayer period (the last obligatory prayer whose time has started). */
export function currentPrayer(now: number, s: Settings): PrayerKey | null {
  const tz = tzOf(s)
  const t = timesFor(dayKey(now, tz), s)
  if (!t) return null
  let cur: PrayerKey | null = null
  for (const p of ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'] as PrayerKey[]) if (t[p] <= now) cur = p
  return cur
}

export interface Ctx {
  s: Settings
  tz: string | undefined
  today: string
  ramadan: RamadanPeriod | null
  rDay: number
}

export function ctxAt(now: number, s: Settings): Ctx {
  const tz = tzOf(s)
  const today = dayKey(now, tz)
  const ramadan = ramadanFor(today, calSettings(s))
  return { s, tz, today, ramadan, rDay: ramadanDay(today, ramadan) }
}

/** Hook: schedule context, refreshed when the day changes. */
export function useCtx(now: number): Ctx {
  const s = useSettings()
  const day = dayKey(now, tzOf(s))
  return useMemo(() => ctxAt(now, s), [s, day]) // eslint-disable-line react-hooks/exhaustive-deps
}

export const hijriOf = (k: string, s: Settings) => toHijri(k, calSettings(s))
