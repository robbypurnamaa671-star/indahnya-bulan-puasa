// App state: one JSON document kept in IndexedDB (fallback: localStorage),
// read once at start and saved (debounced) after every change. Nothing leaves the device.
import { useSyncExternalStore } from 'react'
import { DEFAULT_HABITS, IDUL_CHECKLIST, type HabitDef, type JurnalKey } from '../data/misc'
import type { MethodId, PrayerKey } from '../lib/prayer'
import { uid } from '../utils/util'

export type Theme = 'system' | 'light' | 'dark'

export interface Settings {
  name: string
  theme: Theme
  fontSize: 'small' | 'default' | 'large'
  arabSize: number // px
  terjemahSize: number // px
  showLatin: boolean
  haptics: boolean
  // location & schedule
  locName: string
  lat: number | null
  lng: number | null
  locSource: 'gps' | 'kota' | 'manual' | ''
  tz: string // 'auto' or IANA zone
  method: MethodId
  madhab: 'syafii' | 'hanafi'
  imsakMinutes: number
  adjust: Record<PrayerKey, number>
  // calendar
  hijriOffset: number
  ramadanStart: string
  syawalStart: string
}

export interface ReminderSettings {
  sahur: boolean
  sahurMinutes: number // before imsak
  imsak: boolean
  berbuka: boolean
  shalat: Record<'subuh' | 'dzuhur' | 'ashar' | 'maghrib' | 'isya', boolean>
  quran: boolean
  quranTime: string
  dzikirPagi: boolean
  dzikirPagiTime: string
  dzikirPetang: boolean
  dzikirPetangTime: string
  target: boolean
  targetTime: string
  ramadanOnly: boolean // sahur/imsak/berbuka only during Ramadan
}

export interface Ref {
  s: number
  a: number
}
export interface Bookmark extends Ref {
  at: string
}
export interface AyahNote extends Ref {
  text: string
  at: string
}
export interface ReadHistory extends Ref {
  at: string
}

export interface KhatamGoal {
  type: 'khatam' | 'juz' | 'halaman' | 'custom'
  rounds: number // khatam: 1..3
  perDay: number // juz or halaman per day
  customJuz: number // custom: total juz target
  customLabel: string
  setAt: string
}
export interface PageLog {
  id: string
  date: string // day key
  pages: number
  juz?: number
  note: string
  at: string
}

export interface DzikirLog {
  date: string
  id: string
  count: number
}
export interface CustomDzikir {
  id: string
  nama: string
  ar: string
  target: number
}

export interface JournalEntry {
  id: string
  date: string
  title: string
  parts: Partial<Record<JurnalKey, string>>
  prompts: Record<string, string>
  fav: boolean
  createdAt: string
  updatedAt: string
}

export type DonationType = 'sedekah' | 'sedekah-jumat' | 'zakat-fitrah' | 'zakat-mal' | 'fidyah' | 'infak' | 'wakaf' | 'lainnya'
export interface Donation {
  id: string
  type: DonationType
  amount: number // rupiah (integer); 0 when given in kind
  inKind: string // e.g. "2,5 kg beras"
  date: string
  recipient: string
  note: string
  status: 'lunas' | 'rencana'
  createdAt: string
}

export interface FidyahRecord {
  id: string
  days: number
  perDay: number
  note: string
  status: 'belum' | 'sebagian' | 'lunas'
  paid: number
  createdAt: string
}

export interface ChecklistItem {
  id: string
  text: string
  done: boolean
  custom?: boolean
}

export interface CalNote {
  text: string
  special: boolean
  time?: string // optional local reminder HH:MM on that day
}

export interface AppData {
  v: 1
  onboarded: boolean
  settings: Settings
  reminders: ReminderSettings
  quran: { lastRead: (Ref & { at: string }) | null; bookmarks: Bookmark[]; notes: AyahNote[]; history: ReadHistory[] }
  khatam: { goal: KhatamGoal | null; done: Record<string, string>[]; logs: PageLog[] } // done[round][juz] = day key
  dzikir: { logs: DzikirLog[]; custom: CustomDzikir[]; targets: Record<string, number>; current: Record<string, number>; vibrate: boolean; checked: Record<string, string[]> }
  habits: { items: HabitDef[]; checks: Record<string, string[]>; notes: Record<string, string>; dailyTarget: number }
  journal: JournalEntry[]
  draft: JournalEntry | null
  donations: Donation[]
  fidyah: FidyahRecord[]
  zakat: { goldPrice: string; nisabGram: string; haulNote: boolean }
  idul: { items: ChecklistItem[]; needs: ChecklistItem[]; notes: string }
  calNotes: Record<string, CalNote>
  fav: { doa: string[]; asma: number[]; artikel: string[] }
}

const zeroAdjust: Record<PrayerKey, number> = { imsak: 0, subuh: 0, terbit: 0, dzuhur: 0, ashar: 0, maghrib: 0, isya: 0 }

export function defaultData(): AppData {
  return {
    v: 1,
    onboarded: false,
    settings: {
      name: '', theme: 'system', fontSize: 'default', arabSize: 28, terjemahSize: 16, showLatin: true, haptics: true,
      locName: '', lat: null, lng: null, locSource: '', tz: 'auto',
      method: 'kemenag', madhab: 'syafii', imsakMinutes: 10, adjust: { ...zeroAdjust },
      hijriOffset: 0, ramadanStart: '', syawalStart: '',
    },
    reminders: {
      sahur: false, sahurMinutes: 60, imsak: false, berbuka: false,
      shalat: { subuh: false, dzuhur: false, ashar: false, maghrib: false, isya: false },
      quran: false, quranTime: '05:00', dzikirPagi: false, dzikirPagiTime: '06:00', dzikirPetang: false, dzikirPetangTime: '16:30',
      target: false, targetTime: '21:00', ramadanOnly: true,
    },
    quran: { lastRead: null, bookmarks: [], notes: [], history: [] },
    khatam: { goal: null, done: [{}], logs: [] },
    dzikir: { logs: [], custom: [], targets: {}, current: {}, vibrate: true, checked: {} },
    habits: { items: DEFAULT_HABITS.map((h) => ({ ...h })), checks: {}, notes: {}, dailyTarget: 10 },
    journal: [],
    draft: null,
    donations: [],
    fidyah: [],
    zakat: { goldPrice: '', nisabGram: '85', haulNote: true },
    idul: { items: IDUL_CHECKLIST.map((t, i) => ({ id: 'd' + i, text: t, done: false })), needs: [], notes: '' },
    calNotes: {},
    fav: { doa: [], asma: [], artikel: [] },
  }
}

// ---------- validation (used on load and on backup import) ----------

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const arr = <T>(v: unknown, ok: (x: unknown) => x is T): T[] => (Array.isArray(v) ? v.filter(ok) : [])
const str = (v: unknown, d = '') => (typeof v === 'string' ? v : d)
const num = (v: unknown, d: number, lo = -Infinity, hi = Infinity) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d)
const bool = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d)
const KEY = /^\d{4}-\d{2}-\d{2}$/
const isRef = (x: unknown): x is Ref => isObj(x) && typeof x.s === 'number' && typeof x.a === 'number' && x.s >= 1 && x.s <= 114 && x.a >= 1

/** Merge an untrusted object over defaults, keeping only well-formed fields. */
export function sanitize(raw: unknown): AppData {
  const d = defaultData()
  if (!isObj(raw)) return d
  const r = raw
  const s = isObj(r.settings) ? r.settings : {}
  const st = d.settings
  const settings: Settings = {
    name: str(s.name).slice(0, 40),
    theme: (['system', 'light', 'dark'] as const).includes(s.theme as Theme) ? (s.theme as Theme) : st.theme,
    fontSize: (['small', 'default', 'large'] as const).includes(s.fontSize as 'small') ? (s.fontSize as Settings['fontSize']) : st.fontSize,
    arabSize: num(s.arabSize, st.arabSize, 20, 48),
    terjemahSize: num(s.terjemahSize, st.terjemahSize, 13, 24),
    showLatin: bool(s.showLatin, true),
    haptics: bool(s.haptics, true),
    locName: str(s.locName).slice(0, 80),
    lat: typeof s.lat === 'number' && Math.abs(s.lat) <= 90 ? s.lat : null,
    lng: typeof s.lng === 'number' && Math.abs(s.lng) <= 180 ? s.lng : null,
    locSource: (['gps', 'kota', 'manual', ''] as const).includes(s.locSource as 'gps') ? (s.locSource as Settings['locSource']) : '',
    tz: str(s.tz, 'auto'),
    method: (['kemenag', 'muhammadiyah', 'mwl', 'singapore', 'jakim', 'ummalqura', 'egyptian', 'isna'] as const).includes(s.method as MethodId) ? (s.method as MethodId) : st.method,
    madhab: s.madhab === 'hanafi' ? 'hanafi' : 'syafii',
    imsakMinutes: num(s.imsakMinutes, 10, 0, 30),
    adjust: Object.fromEntries(Object.keys(zeroAdjust).map((k) => [k, num(isObj(s.adjust) ? s.adjust[k] : 0, 0, -30, 30)])) as Record<PrayerKey, number>,
    hijriOffset: num(s.hijriOffset, 0, -2, 2),
    ramadanStart: KEY.test(str(s.ramadanStart)) ? str(s.ramadanStart) : '',
    syawalStart: KEY.test(str(s.syawalStart)) ? str(s.syawalStart) : '',
  }
  const rm = isObj(r.reminders) ? r.reminders : {}
  const dr = d.reminders
  const time = (v: unknown, def: string) => (typeof v === 'string' && /^\d{2}:\d{2}$/.test(v) ? v : def)
  const sh = isObj(rm.shalat) ? rm.shalat : {}
  const reminders: ReminderSettings = {
    sahur: bool(rm.sahur, false), sahurMinutes: num(rm.sahurMinutes, 60, 10, 180), imsak: bool(rm.imsak, false), berbuka: bool(rm.berbuka, false),
    shalat: { subuh: bool(sh.subuh, false), dzuhur: bool(sh.dzuhur, false), ashar: bool(sh.ashar, false), maghrib: bool(sh.maghrib, false), isya: bool(sh.isya, false) },
    quran: bool(rm.quran, false), quranTime: time(rm.quranTime, dr.quranTime),
    dzikirPagi: bool(rm.dzikirPagi, false), dzikirPagiTime: time(rm.dzikirPagiTime, dr.dzikirPagiTime),
    dzikirPetang: bool(rm.dzikirPetang, false), dzikirPetangTime: time(rm.dzikirPetangTime, dr.dzikirPetangTime),
    target: bool(rm.target, false), targetTime: time(rm.targetTime, dr.targetTime), ramadanOnly: bool(rm.ramadanOnly, true),
  }
  const q = isObj(r.quran) ? r.quran : {}
  const withAt = (x: unknown): x is Ref & { at: string } => isRef(x) && typeof (x as unknown as Record<string, unknown>).at === 'string'
  const k = isObj(r.khatam) ? r.khatam : {}
  const g = isObj(k.goal) ? k.goal : null
  const dz = isObj(r.dzikir) ? r.dzikir : {}
  const hb = isObj(r.habits) ? r.habits : {}
  const recordOf = <T>(v: unknown, ok: (x: unknown) => x is T): Record<string, T> => (isObj(v) ? Object.fromEntries(Object.entries(v).filter(([, x]) => ok(x))) as Record<string, T> : {})
  const isStr = (x: unknown): x is string => typeof x === 'string'
  const isStrArr = (x: unknown): x is string[] => Array.isArray(x) && x.every(isStr)
  const isEntry = (x: unknown): x is JournalEntry => isObj(x) && isStr(x.id) && isStr(x.date) && KEY.test(x.date)
  const cleanEntry = (x: JournalEntry): JournalEntry => ({
    id: x.id, date: x.date, title: str(x.title).slice(0, 120), fav: x.fav === true,
    parts: recordOf(x.parts, isStr), prompts: recordOf(x.prompts, isStr),
    createdAt: str(x.createdAt, new Date().toISOString()), updatedAt: str(x.updatedAt, new Date().toISOString()),
  })
  const isItem = (x: unknown): x is ChecklistItem => isObj(x) && isStr(x.id) && isStr(x.text)
  const idul = isObj(r.idul) ? r.idul : {}
  const zk = isObj(r.zakat) ? r.zakat : {}
  const fv = isObj(r.fav) ? r.fav : {}
  const DT: DonationType[] = ['sedekah', 'sedekah-jumat', 'zakat-fitrah', 'zakat-mal', 'fidyah', 'infak', 'wakaf', 'lainnya']
  return {
    v: 1,
    onboarded: r.onboarded === true,
    settings,
    reminders,
    quran: {
      lastRead: withAt(q.lastRead) ? { s: q.lastRead.s, a: q.lastRead.a, at: q.lastRead.at } : null,
      bookmarks: arr(q.bookmarks, withAt),
      notes: arr(q.notes, (x): x is AyahNote => isRef(x) && isStr((x as unknown as Record<string, unknown>).text)),
      history: arr(q.history, withAt).slice(0, 100),
    },
    khatam: {
      goal: g ? {
        type: (['khatam', 'juz', 'halaman', 'custom'] as const).includes(g.type as 'juz') ? (g.type as KhatamGoal['type']) : 'khatam',
        rounds: num(g.rounds, 1, 1, 3), perDay: num(g.perDay, 1, 1, 604), customJuz: num(g.customJuz, 30, 1, 90), customLabel: str(g.customLabel).slice(0, 60), setAt: str(g.setAt),
      } : null,
      done: Array.isArray(k.done) && k.done.length ? k.done.slice(0, 3).map((x) => recordOf(x, (y): y is string => isStr(y) && KEY.test(y))) : [{}],
      logs: arr(k.logs, (x): x is PageLog => isObj(x) && isStr(x.id) && isStr(x.date) && typeof x.pages === 'number').map((x) => ({ ...x, pages: num(x.pages, 0, 0, 604), note: str(x.note) })),
    },
    dzikir: {
      logs: arr(dz.logs, (x): x is DzikirLog => isObj(x) && isStr(x.date) && isStr(x.id) && typeof x.count === 'number'),
      custom: arr(dz.custom, (x): x is CustomDzikir => isObj(x) && isStr(x.id) && isStr(x.nama)).map((x) => ({ ...x, ar: str(x.ar), target: num(x.target, 33, 1, 100000) })),
      targets: recordOf(dz.targets, (x): x is number => typeof x === 'number' && x > 0),
      current: recordOf(dz.current, (x): x is number => typeof x === 'number' && x >= 0),
      vibrate: bool(dz.vibrate, true),
      checked: recordOf(dz.checked, isStrArr),
    },
    habits: {
      items: (() => {
        const items = arr(hb.items, (x): x is HabitDef => isObj(x) && isStr(x.id) && isStr(x.nama))
        return items.length ? items.map((x) => ({ ...x, aktif: x.aktif !== false, grup: (['Shalat', 'Ibadah', 'Akhlak'] as const).includes(x.grup) ? x.grup : 'Ibadah' })) : d.habits.items
      })(),
      checks: recordOf(hb.checks, isStrArr),
      notes: recordOf(hb.notes, isStr),
      dailyTarget: num(hb.dailyTarget, 10, 1, 50),
    },
    journal: arr(r.journal, isEntry).map(cleanEntry),
    draft: isEntry(r.draft) ? cleanEntry(r.draft) : null,
    donations: arr(r.donations, (x): x is Donation => isObj(x) && isStr(x.id) && DT.includes(x.type as DonationType) && isStr(x.date)).map((x) => ({
      ...x, amount: Math.round(num(x.amount, 0, 0, 1e13)), inKind: str(x.inKind), recipient: str(x.recipient), note: str(x.note), status: x.status === 'rencana' ? 'rencana' : 'lunas', createdAt: str(x.createdAt),
    })),
    fidyah: arr(r.fidyah, (x): x is FidyahRecord => isObj(x) && isStr(x.id)).map((x) => ({
      ...x, days: num(x.days, 0, 0, 3650), perDay: num(x.perDay, 0, 0, 1e9), paid: num(x.paid, 0, 0, 1e13), note: str(x.note), status: (['belum', 'sebagian', 'lunas'] as const).includes(x.status) ? x.status : 'belum', createdAt: str(x.createdAt),
    })),
    zakat: { goldPrice: str(zk.goldPrice), nisabGram: str(zk.nisabGram, '85'), haulNote: bool(zk.haulNote, true) },
    idul: { items: Array.isArray(idul.items) ? arr(idul.items, isItem) : d.idul.items, needs: arr(idul.needs, isItem), notes: str(idul.notes) },
    calNotes: Object.fromEntries(Object.entries(recordOf(r.calNotes, (x): x is CalNote => isObj(x) && isStr(x.text))).filter(([k]) => KEY.test(k)).map(([k, v]) => [k, { text: v.text.slice(0, 500), special: v.special === true, ...(typeof v.time === 'string' && /^\d{2}:\d{2}$/.test(v.time) ? { time: v.time } : {}) }])),
    fav: {
      doa: arr(fv.doa, isStr),
      asma: arr(fv.asma, (x): x is number => typeof x === 'number'),
      artikel: arr(fv.artikel, isStr),
    },
  }
}

// ---------- persistence ----------

const DB = 'indahnya-bulan-puasa'
const LS = 'ibp:data'
let data: AppData = defaultData()
let storageError = false
const listeners = new Set<() => void>()

function idb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1)
    r.onupgradeneeded = () => r.result.createObjectStore('kv')
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error)
  })
}
async function idbGet(): Promise<unknown> {
  const db = await idb()
  return new Promise((res, rej) => {
    const g = db.transaction('kv').objectStore('kv').get('data')
    g.onsuccess = () => {
      res(g.result)
      db.close()
    }
    g.onerror = () => rej(g.error)
  })
}
async function idbPut(v: AppData) {
  const db = await idb()
  await new Promise<void>((res, rej) => {
    const tx = db.transaction('kv', 'readwrite')
    tx.objectStore('kv').put(v, 'data')
    tx.oncomplete = () => res()
    tx.onerror = () => rej(tx.error)
  })
  db.close()
}

export async function initStore() {
  let raw: unknown = null
  try {
    raw = await idbGet()
  } catch {
    /* fall back below */
  }
  if (!raw) {
    try {
      const s = localStorage.getItem(LS)
      raw = s ? JSON.parse(s) : null
    } catch {
      raw = null
    }
  }
  data = sanitize(raw)
}

let timer: ReturnType<typeof setTimeout> | null = null
async function flush() {
  timer = null
  let ok = false
  try {
    await idbPut(data)
    ok = true
  } catch {
    /* try localStorage */
  }
  try {
    localStorage.setItem(LS, JSON.stringify(data))
    ok = true
  } catch {
    /* quota */
  }
  if (storageError === ok) {
    storageError = !ok
    listeners.forEach((l) => l())
  }
}
export function flushNow() {
  if (timer) clearTimeout(timer)
  return flush()
}
if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => timer && flushNow())
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && timer && flushNow())
}

export function getData() {
  return data
}

/** Immutable update: the updater gets a deep copy-on-write friendly draft via structuredClone of the touched branch. */
export function update(fn: (d: AppData) => AppData | void) {
  const draft = structuredClone(data)
  const res = fn(draft)
  data = res ?? draft
  listeners.forEach((l) => l())
  if (timer) clearTimeout(timer)
  timer = setTimeout(flush, 250)
}

export function replaceAll(next: AppData) {
  data = next
  listeners.forEach((l) => l())
  return flushNow()
}

const sub = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
export function useData<T>(sel: (d: AppData) => T): T {
  return useSyncExternalStore(sub, () => sel(data))
}
export const useSettings = () => useData((d) => d.settings)
export const useStorageError = () => useSyncExternalStore(sub, () => storageError)

export const newId = uid
