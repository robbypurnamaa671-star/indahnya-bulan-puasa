// Date helpers. "Day keys" are YYYY-MM-DD strings in the schedule's time zone.
import { useNow } from '../hooks/useNow'

export const DAY = 86400000
export const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
export const BULAN_PENDEK = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
export const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']

const pad = (n: number) => String(n).padStart(2, '0')

export interface YMD {
  y: number
  m: number // 1-12
  d: number
}

const partsCache = new Map<string, Intl.DateTimeFormat>()
function partsFmt(tz?: string) {
  const k = tz ?? ''
  let f = partsCache.get(k)
  if (!f) {
    f = new Intl.DateTimeFormat('en-GB', { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23' })
    partsCache.set(k, f)
  }
  return f
}

/** Wall-clock components of an instant in a time zone (device zone when tz is undefined). */
export function wall(t: number | Date, tz?: string) {
  const p: Record<string, number> = {}
  for (const x of partsFmt(tz).formatToParts(t)) if (x.type !== 'literal') p[x.type] = Number(x.value)
  return { y: p.year, m: p.month, d: p.day, h: p.hour % 24, min: p.minute, s: p.second }
}

export const ymdKey = (v: YMD) => `${v.y}-${pad(v.m)}-${pad(v.d)}`
export function parseKey(k: string): YMD {
  const [y, m, d] = k.split('-').map(Number)
  return { y, m, d }
}
/** Day key of an instant in a time zone. */
export const dayKey = (t: number | Date, tz?: string) => ymdKey(wall(t, tz))
/** Add whole days to a day key (calendar arithmetic, no time zone involved). */
export function addDays(k: string, n: number) {
  const { y, m, d } = parseKey(k)
  const u = new Date(Date.UTC(y, m - 1, d + n))
  return ymdKey({ y: u.getUTCFullYear(), m: u.getUTCMonth() + 1, d: u.getUTCDate() })
}
export function diffDays(a: string, b: string) {
  const A = parseKey(a)
  const B = parseKey(b)
  return Math.round((Date.UTC(B.y, B.m - 1, B.d) - Date.UTC(A.y, A.m - 1, A.d)) / DAY)
}
export function weekday(k: string) {
  const { y, m, d } = parseKey(k)
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay()
}

export function fmtDate(k: string, opts: { weekday?: boolean; short?: boolean; year?: boolean } = {}) {
  const { y, m, d } = parseKey(k)
  const s = `${d} ${(opts.short ? BULAN_PENDEK : BULAN)[m - 1]}${opts.year === false ? '' : ' ' + y}`
  return opts.weekday ? `${HARI[weekday(k)]}, ${s}` : s
}

export function fmtTime(t: number | Date | null | undefined, tz?: string) {
  if (t === null || t === undefined) return '--:--'
  const w = wall(t, tz)
  return `${pad(w.h)}:${pad(w.min)}`
}

/** "02 jam 15 menit" style duration (rounded up to the minute). */
export function fmtDuration(ms: number) {
  const totalMin = Math.max(0, Math.ceil(ms / 60000))
  const h = Math.floor(totalMin / 60)
  const m = totalMin % 60
  if (h === 0) return `${m} menit`
  return `${pad(h)} jam ${pad(m)} menit`
}

/** HH:MM:SS countdown. */
export function fmtClock(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000))
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`
}

export function fmtDateTime(iso: string) {
  const t = new Date(iso)
  return `${fmtDate(dayKey(t))}, ${fmtTime(t)}`
}

export const todayKey = (tz?: string) => dayKey(Date.now(), tz)

export { useNow }
