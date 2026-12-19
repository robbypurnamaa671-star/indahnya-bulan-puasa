// Local reminders. Nothing is scheduled until the user switches a reminder on
// and grants permission. Android shows them; nothing goes over a network.
// Prayer-related reminders are computed for the next 7 days and re-scheduled
// whenever the app is opened, resumed, or settings change.
import { Capacitor } from '@capacitor/core'
import { LocalNotifications, type LocalNotificationSchema } from '@capacitor/local-notifications'
import { PRAYER_NAMES } from '../lib/prayer'
import { ramadanDay, ramadanFor } from '../lib/hijri'
import { calSettings, timesFor, tzOf } from '../lib/schedule'
import { addDays, dayKey, fmtTime, parseKey, wall } from '../lib/time'
import type { AppData } from './store'

const native = () => Capacitor.isNativePlatform()
export const notificationsSupported = native
const BASE = 7000 // ids 7000–7999 belong to this app's reminders
const MIN = 60000

export async function permissionState(): Promise<'granted' | 'denied' | 'prompt' | 'unsupported'> {
  if (!native()) return 'unsupported'
  try {
    const p = await LocalNotifications.checkPermissions()
    return p.display === 'granted' ? 'granted' : p.display === 'denied' ? 'denied' : 'prompt'
  } catch {
    return 'unsupported'
  }
}

export async function ensurePermission(): Promise<boolean> {
  if (!native()) return false
  try {
    let p = await LocalNotifications.checkPermissions()
    if (p.display !== 'granted') p = await LocalNotifications.requestPermissions()
    return p.display === 'granted'
  } catch {
    return false
  }
}

/** Instant for HH:MM on a day key in a time zone (device zone when undefined). */
export function instantAt(k: string, hhmm: string, tz?: string) {
  const { y, m, d } = parseKey(k)
  const [h, mi] = hhmm.split(':').map(Number)
  let guess = Date.UTC(y, m - 1, d, h, mi)
  // correct by the zone offset (two passes handle DST edges; Indonesia has none)
  for (let i = 0; i < 2; i++) {
    const w = wall(guess, tz)
    const asUtc = Date.UTC(w.y, w.m - 1, w.d, w.h, w.min)
    guess += Date.UTC(y, m - 1, d, h, mi) - asUtc
  }
  return guess
}

export interface Planned {
  at: number
  title: string
  body: string
}

/** Pure planner, also used by tests. */
export function planReminders(d: AppData, now: number, days = 7): Planned[] {
  const r = d.reminders
  const s = d.settings
  const tz = tzOf(s)
  const out: Planned[] = []
  const today = dayKey(now, tz)
  for (let i = 0; i < days; i++) {
    const k = addDays(today, i)
    const period = ramadanFor(k, calSettings(s))
    const rd = ramadanDay(k, period)
    const inRamadan = rd > 0
    const fasting = inRamadan || !r.ramadanOnly
    const t = timesFor(k, s)
    if (t) {
      if (r.sahur && fasting) out.push({ at: t.imsak - r.sahurMinutes * MIN, title: 'Waktunya sahur', body: `Imsak pukul ${fmtTime(t.imsak, tz)}. Selamat bersahur, semoga berkah.` })
      if (r.imsak && fasting) out.push({ at: t.imsak, title: 'Waktu imsak', body: `Subuh pukul ${fmtTime(t.subuh, tz)}. Jangan lupa berniat puasa.` })
      if (r.berbuka && fasting) out.push({ at: t.maghrib, title: 'Waktunya berbuka puasa', body: 'Segerakan berbuka. Dzahabazh zhama’u wabtallatil ‘urūq…' })
      for (const p of ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'] as const) {
        if (!r.shalat[p]) continue
        if (p === 'maghrib' && r.berbuka && fasting) continue // one notification is enough
        out.push({ at: t[p], title: `Waktu shalat ${PRAYER_NAMES[p]}`, body: `Telah masuk waktu ${PRAYER_NAMES[p]} (${fmtTime(t[p], tz)}).` })
      }
    }
    if (r.quran) out.push({ at: instantAt(k, r.quranTime, tz), title: 'Membaca Al-Qur’an', body: 'Luangkan beberapa menit untuk tilawah hari ini.' })
    if (r.dzikirPagi) out.push({ at: instantAt(k, r.dzikirPagiTime, tz), title: 'Dzikir pagi', body: 'Awali hari dengan dzikir pagi.' })
    if (r.dzikirPetang) out.push({ at: instantAt(k, r.dzikirPetangTime, tz), title: 'Dzikir petang', body: 'Saatnya dzikir petang.' })
    const cn = d.calNotes[k]
    if (cn?.time && cn.text) out.push({ at: instantAt(k, cn.time, tz), title: cn.special ? 'Hari spesial' : 'Pengingat aktivitas', body: cn.text.slice(0, 140) })
    if (r.target) out.push({ at: instantAt(k, r.targetTime, tz), title: 'Catatan ibadah hari ini', body: 'Sempatkan mencatat ibadah dan refleksi hari ini.' })
  }
  return out.filter((p) => p.at > now + 30000).sort((a, b) => a.at - b.at).slice(0, 120)
}

let running: Promise<void> | null = null
export function syncReminders(d: AppData) {
  if (!native()) return Promise.resolve()
  const run = async () => {
    try {
      const pending = await LocalNotifications.getPending()
      const ours = pending.notifications.filter((n) => n.id >= BASE && n.id < BASE + 1000)
      if (ours.length) await LocalNotifications.cancel({ notifications: ours.map((n) => ({ id: n.id })) })
      const plan = planReminders(d, Date.now())
      if (!plan.length) return
      if ((await LocalNotifications.checkPermissions()).display !== 'granted') return
      const list: LocalNotificationSchema[] = plan.map((p, i) => ({ id: BASE + i, title: p.title, body: p.body, schedule: { at: new Date(p.at), allowWhileIdle: true } }))
      await LocalNotifications.schedule({ notifications: list })
    } catch {
      /* reminders are optional */
    }
  }
  running = (running ?? Promise.resolve()).then(run)
  return running
}
