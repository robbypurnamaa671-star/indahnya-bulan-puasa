// Prayer times computed on the device with adhan-js (MIT). No network needed.
import { CalculationMethod, CalculationParameters, Coordinates, HighLatitudeRule, Madhab, PrayerTimes, Qibla, Rounding } from 'adhan'
import { parseKey } from './time'

export type MethodId = 'kemenag' | 'muhammadiyah' | 'mwl' | 'singapore' | 'jakim' | 'ummalqura' | 'egyptian' | 'isna'

export const METHODS: { id: MethodId; name: string; desc: string }[] = [
  { id: 'kemenag', name: 'Kementerian Agama RI', desc: 'Subuh 20°, Isya 18°, ihtiyat 2 menit (pendekatan kriteria Kemenag)' },
  { id: 'muhammadiyah', name: 'Muhammadiyah', desc: 'Subuh 18°, Isya 18°, ihtiyat 2 menit (kriteria Subuh −18° sejak 2021)' },
  { id: 'singapore', name: 'MUIS Singapura', desc: 'Subuh 20°, Isya 18°' },
  { id: 'jakim', name: 'JAKIM Malaysia', desc: 'Subuh 20°, Isya 18°, ihtiyat 2 menit' },
  { id: 'mwl', name: 'Muslim World League', desc: 'Subuh 18°, Isya 17°' },
  { id: 'ummalqura', name: 'Umm al-Qura, Makkah', desc: 'Subuh 18,5°, Isya 90 menit setelah Maghrib' },
  { id: 'egyptian', name: 'Egyptian General Authority', desc: 'Subuh 19,5°, Isya 17,5°' },
  { id: 'isna', name: 'ISNA (Amerika Utara)', desc: 'Subuh 15°, Isya 15°' },
]

export type PrayerKey = 'imsak' | 'subuh' | 'terbit' | 'dzuhur' | 'ashar' | 'maghrib' | 'isya'
export const PRAYER_KEYS: PrayerKey[] = ['imsak', 'subuh', 'terbit', 'dzuhur', 'ashar', 'maghrib', 'isya']
export const PRAYER_NAMES: Record<PrayerKey, string> = { imsak: 'Imsak', subuh: 'Subuh', terbit: 'Terbit', dzuhur: 'Dzuhur', ashar: 'Ashar', maghrib: 'Maghrib', isya: 'Isya' }
/** The five obligatory prayers. */
export const WAJIB: PrayerKey[] = ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya']

export interface PrayerSettings {
  lat: number
  lng: number
  method: MethodId
  madhab: 'syafii' | 'hanafi'
  imsakMinutes: number // minutes before Subuh
  adjust: Record<PrayerKey, number> // manual minutes per time
}

export type DayTimes = Record<PrayerKey, number> // epoch ms

function params(method: MethodId): CalculationParameters {
  let p: CalculationParameters
  const ihtiyat = { fajr: 2, sunrise: -2, dhuhr: 2, asr: 2, maghrib: 2, isha: 2 }
  switch (method) {
    case 'kemenag':
      p = new CalculationParameters('Other', 20, 18)
      p.methodAdjustments = ihtiyat
      p.rounding = Rounding.Up
      break
    case 'muhammadiyah':
      p = new CalculationParameters('Other', 18, 18)
      p.methodAdjustments = ihtiyat
      p.rounding = Rounding.Up
      break
    case 'jakim':
      p = new CalculationParameters('Other', 20, 18)
      p.methodAdjustments = ihtiyat
      break
    case 'singapore':
      p = CalculationMethod.Singapore()
      break
    case 'mwl':
      p = CalculationMethod.MuslimWorldLeague()
      break
    case 'ummalqura':
      p = CalculationMethod.UmmAlQura()
      break
    case 'egyptian':
      p = CalculationMethod.Egyptian()
      break
    case 'isna':
      p = CalculationMethod.NorthAmerica()
      break
  }
  p.highLatitudeRule = HighLatitudeRule.MiddleOfTheNight
  return p
}

const MIN = 60000

/** Prayer times for a calendar day (day key) at the configured location. */
export function computeDay(k: string, s: PrayerSettings): DayTimes | null {
  if (!Number.isFinite(s.lat) || !Number.isFinite(s.lng) || Math.abs(s.lat) > 90 || Math.abs(s.lng) > 180) return null
  const p = params(s.method)
  p.madhab = s.madhab === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi
  const { y, m, d } = parseKey(k)
  try {
    const t = new PrayerTimes(new Coordinates(s.lat, s.lng), new Date(y, m - 1, d, 12), p)
    const a = s.adjust
    const v = (x: Date, adj: number) => x.getTime() + adj * MIN
    const subuh = v(t.fajr, a.subuh)
    if ([t.fajr, t.sunrise, t.dhuhr, t.asr, t.maghrib, t.isha].some((x) => !x || Number.isNaN(x.getTime()))) return null
    return {
      imsak: subuh - s.imsakMinutes * MIN + a.imsak * MIN,
      subuh,
      terbit: v(t.sunrise, a.terbit),
      dzuhur: v(t.dhuhr, a.dzuhur),
      ashar: v(t.asr, a.ashar),
      maghrib: v(t.maghrib, a.maghrib),
      isya: v(t.isha, a.isya),
    }
  } catch {
    return null
  }
}

export function qiblaBearing(lat: number, lng: number) {
  return Qibla(new Coordinates(lat, lng))
}

/** Great-circle distance to the Ka'bah in km. */
export function distanceToKaaba(lat: number, lng: number) {
  const R = 6371
  const toR = (x: number) => (x * Math.PI) / 180
  const [la2, lo2] = [21.4225, 39.8262]
  const dLa = toR(la2 - lat)
  const dLo = toR(lo2 - lng)
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(toR(lat)) * Math.cos(toR(la2)) * Math.sin(dLo / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}
