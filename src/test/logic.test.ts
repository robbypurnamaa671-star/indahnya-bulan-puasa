import { describe, expect, test } from 'vitest'
import { computeDay, qiblaBearing } from '../lib/prayer'
import { ramadanDay, ramadanFor, toHijri } from '../lib/hijri'
import { addDays, diffDays, fmtDuration, fmtTime } from '../lib/time'
import { fromGlobal, globalId, juzOf, juzRange, pageOf, pagesInJuz, SURAH } from '../lib/quran'
import { defaultData, sanitize } from '../services/store'
import { instantAt, planReminders } from '../services/notifications'
import { khatamStats } from '../features/khatam/logic'
import { widgetPayload } from '../services/widget'
import { ASMAUL_HUSNA } from '../data/asmaul-husna'
import { DOA } from '../data/doa'
import { CITIES, guessTz } from '../data/cities'

const jakarta = { lat: -6.2088, lng: 106.8456, method: 'kemenag' as const, madhab: 'syafii' as const, imsakMinutes: 10, adjust: { imsak: 0, subuh: 0, terbit: 0, dzuhur: 0, ashar: 0, maghrib: 0, isya: 0 } }
const cal = { hijriOffset: 0, ramadanStart: '', syawalStart: '' }

describe('prayer times', () => {
  test('Jakarta, 8 Feb 2027 (Kemenag criteria) within a few minutes of published schedules', () => {
    const t = computeDay('2027-02-08', jakarta)!
    const tz = 'Asia/Jakarta'
    // Kemenag publishes ~04:37/04:38 Subuh and ~18:18/18:19 Maghrib for central Jakarta in early February
    const min = (x: number) => { const [h, m] = fmtTime(x, tz).split(':').map(Number); return h * 60 + m }
    expect(Math.abs(min(t.subuh) - (4 * 60 + 38))).toBeLessThanOrEqual(3)
    expect(Math.abs(min(t.maghrib) - (18 * 60 + 19))).toBeLessThanOrEqual(3)
    expect(t.subuh - t.imsak).toBe(10 * 60000)
    expect(t.imsak < t.subuh && t.subuh < t.terbit && t.terbit < t.dzuhur && t.dzuhur < t.ashar && t.ashar < t.maghrib && t.maghrib < t.isya).toBe(true)
  })
  test('manual adjustment shifts one time only', () => {
    const a = computeDay('2027-02-08', jakarta)!
    const b = computeDay('2027-02-08', { ...jakarta, adjust: { ...jakarta.adjust, maghrib: 3 } })!
    expect(b.maghrib - a.maghrib).toBe(3 * 60000)
    expect(b.isya).toBe(a.isya)
  })
  test('Hanafi asr is later', () => {
    expect(computeDay('2027-02-08', { ...jakarta, madhab: 'hanafi' })!.ashar).toBeGreaterThan(computeDay('2027-02-08', jakarta)!.ashar)
  })
  test('invalid coordinates give no schedule', () => {
    expect(computeDay('2027-02-08', { ...jakarta, lat: 120 })).toBeNull()
  })
  test('qibla from Jakarta is about 295°', () => {
    expect(qiblaBearing(-6.2088, 106.8456)).toBeGreaterThan(294)
    expect(qiblaBearing(-6.2088, 106.8456)).toBeLessThan(296)
  })
})

describe('hijri & ramadan', () => {
  test('Ramadan 1448 estimate', () => {
    const r = ramadanFor('2026-12-19', cal)!
    expect(r.year).toBe(1448)
    expect(r.start).toBe('2027-02-08')
    expect(r.idulfitri).toBe('2027-03-09')
    expect(r.days).toBe(29)
    expect(ramadanDay('2027-02-19', r)).toBe(12)
    expect(ramadanDay('2027-03-09', r)).toBe(0)
  })
  test('during Ramadan returns the running period', () => {
    expect(ramadanFor('2027-02-20', cal)!.start).toBe('2027-02-08')
  })
  test('offset shifts hijri date', () => {
    expect(toHijri('2027-02-08', { hijriOffset: -1 }).d).toBe(30)
    expect(ramadanFor('2026-12-19', { ...cal, hijriOffset: -1 })!.start).toBe('2027-02-09')
  })
  test('manual dates win', () => {
    const r = ramadanFor('2027-01-01', { hijriOffset: 0, ramadanStart: '2027-02-09', syawalStart: '2027-03-10' })!
    expect(r.start).toBe('2027-02-09')
    expect(r.idulfitri).toBe('2027-03-10')
    expect(r.manual && !r.estimated).toBe(true)
  })
})

describe('time helpers', () => {
  test('day arithmetic', () => {
    expect(addDays('2027-02-27', 2)).toBe('2027-03-01')
    expect(diffDays('2027-02-08', '2027-03-09')).toBe(29)
  })
  test('duration text', () => {
    expect(fmtDuration((2 * 60 + 15) * 60000)).toBe('02 jam 15 menit')
    expect(fmtDuration(5 * 60000)).toBe('5 menit')
  })
  test('instantAt respects zone', () => {
    expect(fmtTime(instantAt('2027-02-08', '04:30', 'Asia/Makassar'), 'Asia/Makassar')).toBe('04:30')
    expect(fmtTime(instantAt('2027-02-08', '04:30', 'Asia/Makassar'), 'Asia/Jakarta')).toBe('03:30')
  })
})

describe('quran data', () => {
  test('114 surah, 6236 ayat', () => {
    expect(SURAH).toHaveLength(114)
    expect(SURAH.reduce((a, s) => a + s.ayat, 0)).toBe(6236)
  })
  test('juz boundaries', () => {
    expect(juzRange(2).from).toEqual({ s: 2, a: 142 })
    expect(juzRange(30).from).toEqual({ s: 78, a: 1 })
    expect(juzRange(30).to).toEqual({ s: 114, a: 6 })
    expect(juzOf(2, 255)).toBe(3)
    expect(pageOf(2, 255)).toBe(42)
    expect(pageOf(114, 6)).toBe(604)
    expect(Array.from({ length: 30 }, (_, i) => pagesInJuz(i + 1)).reduce((a, b) => a + b, 0)).toBe(604)
  })
  test('global id round trip', () => {
    for (const [s, a] of [[1, 1], [2, 286], [114, 6], [36, 83]]) expect(fromGlobal(globalId(s, a))).toEqual({ s, a })
  })
})

describe('content', () => {
  test('99 asmaul husna, unique', () => {
    expect(ASMAUL_HUSNA).toHaveLength(99)
    expect(new Set(ASMAUL_HUSNA.map((x) => x[1])).size).toBe(99)
  })
  test('every doa has a source and either arabic or an ayah reference', () => {
    for (const d of DOA) {
      expect(d.sumber.length).toBeGreaterThan(5)
      expect(!!d.ar || !!d.ayat).toBe(true)
    }
  })
  test('cities and time zones', () => {
    expect(CITIES.length).toBeGreaterThan(80)
    expect(guessTz(106.8, -6.2)).toBe('Asia/Jakarta')
    expect(guessTz(115.2, -8.6)).toBe('Asia/Makassar')
    expect(guessTz(140.7, -2.5)).toBe('Asia/Jayapura')
    for (const c of CITIES) expect(guessTz(c.lng, c.lat)).toBe(c.tz)
  })
})

describe('store & planners', () => {
  test('sanitize rejects junk and keeps defaults', () => {
    const d = sanitize({ settings: { lat: 999, method: 'nope', arabSize: 500 }, journal: [{ id: 1 }], donations: [{ id: 'x', type: 'bad', date: '2027-01-01' }] })
    expect(d.settings.lat).toBeNull()
    expect(d.settings.method).toBe('kemenag')
    expect(d.settings.arabSize).toBe(48)
    expect(d.journal).toHaveLength(0)
    expect(d.donations).toHaveLength(0)
    expect(d.habits.items.length).toBe(15)
  })
  test('sanitize round-trips default data', () => {
    const d = defaultData()
    expect(sanitize(JSON.parse(JSON.stringify(d)))).toEqual(d)
  })
  test('reminders: only during Ramadan when configured', () => {
    const d = defaultData()
    Object.assign(d.settings, { lat: -6.2088, lng: 106.8456, tz: 'Asia/Jakarta' })
    d.reminders.berbuka = true
    d.reminders.shalat.subuh = true
    const before = planReminders(d, Date.UTC(2026, 11, 19, 0, 0))
    expect(before.filter((p) => p.title.includes('berbuka'))).toHaveLength(0)
    expect(before.filter((p) => p.title.includes('Subuh')).length).toBeGreaterThanOrEqual(6)
    const during = planReminders(d, Date.UTC(2027, 1, 10, 0, 0))
    expect(during.filter((p) => p.title.includes('berbuka')).length).toBeGreaterThanOrEqual(6)
  })
  test('khatam stats', () => {
    const r = ramadanFor('2027-02-19', cal)
    const k = { goal: { type: 'khatam' as const, rounds: 1, perDay: 1, customJuz: 30, customLabel: '', setAt: '' }, done: [Object.fromEntries(Array.from({ length: 12 }, (_, i) => [String(i + 1), '2027-02-19']))], logs: [] }
    const s = khatamStats(k, '2027-02-19', r)
    expect(s.doneJuz).toBe(12)
    expect(Math.round(s.pct)).toBe(40)
    expect(s.remaining).toBe(18)
    expect(s.left).toBe(18) // 19 Feb .. 8 Mar
    expect(s.daily).toBe(1)
  })
  test('widget payload has upcoming days', () => {
    const d = defaultData()
    Object.assign(d.settings, { lat: -6.2088, lng: 106.8456, tz: 'Asia/Jakarta', locName: 'Jakarta' })
    const p = widgetPayload(d, Date.UTC(2027, 1, 10, 0, 0))
    expect(p.days).toHaveLength(4)
    expect(p.days[0].ramadanDay).toBe(3)
    expect(p.tz).toBe('Asia/Jakarta')
  })
})
