// Hijri dates from the Umm al-Qura tabular calendar (built into Intl), shifted
// by the user's day adjustment. Indonesia sets the start of Ramadan and Syawal
// by official decision (sidang isbat), so the app treats this as an estimate and
// lets the user correct it, or enter the official dates directly.
import { addDays, diffDays, parseKey } from './time'

export const BULAN_HIJRI = ['Muharram', 'Safar', "Rabi'ul Awal", "Rabi'ul Akhir", 'Jumadil Awal', 'Jumadil Akhir', 'Rajab', "Sya'ban", 'Ramadan', 'Syawal', "Dzulqa'dah", 'Dzulhijjah']

export interface HijriDate {
  y: number
  m: number // 1-12
  d: number
}

let fmt: Intl.DateTimeFormat | null = null
function umalqura(k: string): HijriDate {
  fmt ??= new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' })
  const { y, m, d } = parseKey(k)
  const p: Record<string, number> = {}
  for (const x of fmt.formatToParts(new Date(Date.UTC(y, m - 1, d, 12)))) if (x.type !== 'literal') p[x.type] = parseInt(x.value, 10)
  return { y: p.year ?? p.relatedYear, m: p.month, d: p.day }
}

export interface CalendarSettings {
  hijriOffset: number // days added to the computed Hijri date (-2..2)
  ramadanStart: string // manual 1 Ramadan (YYYY-MM-DD) or ''
  syawalStart: string // manual 1 Syawal (Idulfitri) or ''
}

/** Hijri date of a civil day (day keys). */
export function toHijri(k: string, c: Pick<CalendarSettings, 'hijriOffset'>): HijriDate {
  return umalqura(addDays(k, c.hijriOffset))
}

export function fmtHijri(h: HijriDate) {
  return `${h.d} ${BULAN_HIJRI[h.m - 1]} ${h.y} H`
}

export interface RamadanPeriod {
  year: number // Hijri year
  start: string // 1 Ramadan
  idulfitri: string // 1 Syawal
  days: number // 29 or 30
  manual: boolean
  estimated: boolean // true when either end comes from calculation
}

/** Find the first day key >= from with the given Hijri month/day. */
function findHijri(from: string, month: number, day: number, c: CalendarSettings, limit = 400): string | null {
  let k = from
  for (let i = 0; i < limit; i++) {
    const h = toHijri(k, c)
    if (h.m === month && h.d === day) return k
    // jump ahead quickly when far away
    if (h.m !== month && h.d < 25) {
      k = addDays(k, 25 - h.d)
      i += 25 - h.d
      continue
    }
    k = addDays(k, 1)
  }
  return null
}

/**
 * The Ramadan that is running on `today`, or the next one.
 * Manual dates win when they describe a period that is current or upcoming.
 */
export function ramadanFor(today: string, c: CalendarSettings): RamadanPeriod | null {
  if (c.ramadanStart) {
    const end = c.syawalStart && diffDays(c.ramadanStart, c.syawalStart) >= 28 && diffDays(c.ramadanStart, c.syawalStart) <= 31 ? c.syawalStart : null
    const idul = end ?? findHijri(addDays(c.ramadanStart, 27), 10, 1, c, 10) ?? addDays(c.ramadanStart, 30)
    if (diffDays(today, idul) >= 0) {
      return { year: toHijri(addDays(c.ramadanStart, 5), c).y, start: c.ramadanStart, idulfitri: idul, days: diffDays(c.ramadanStart, idul), manual: true, estimated: !end }
    }
  }
  // look back up to 30 days for a Ramadan in progress, otherwise forward
  const h = toHijri(today, c)
  const from = h.m === 9 ? addDays(today, -(h.d - 1)) : today
  const start = h.m === 9 ? from : findHijri(today, 9, 1, c)
  if (!start) return null
  let idul = findHijri(addDays(start, 27), 10, 1, c, 6) ?? addDays(start, 30)
  if (c.syawalStart) {
    const n = diffDays(start, c.syawalStart)
    if (n >= 28 && n <= 31) idul = c.syawalStart
  }
  return { year: toHijri(start, c).y, start, idulfitri: idul, days: diffDays(start, idul), manual: false, estimated: true }
}

/** 1-based day of Ramadan, or 0 when `k` is outside the period. */
export function ramadanDay(k: string, p: RamadanPeriod | null) {
  if (!p) return 0
  const n = diffDays(p.start, k)
  return n >= 0 && k < p.idulfitri ? n + 1 : 0
}
