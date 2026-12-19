// Access to the bundled Qur'an: metadata is in the JS bundle, verse text is
// loaded per surah from /quran/<n>.json (shipped inside the APK).
import { useEffect, useState } from 'react'
import meta from '../data/quran-meta.json'

export interface SurahMeta {
  n: number
  ar: string
  latin: string
  arti: string
  type: string
  ayat: number
  start: number // global ayah id of verse 1
}
export const SURAH: SurahMeta[] = meta.surahs
export const JUZ_START: number[] = meta.juz // 30 global ids
export const PAGE_START: number[] = meta.pages // 604 global ids
export const TOTAL_PAGES = 604

export type Verse = [ar: string, id: string]

export const globalId = (s: number, a: number) => SURAH[s - 1].start + a - 1
export function fromGlobal(g: number) {
  let lo = 0
  let hi = 113
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1
    if (SURAH[mid].start <= g) lo = mid
    else hi = mid - 1
  }
  return { s: lo + 1, a: g - SURAH[lo].start + 1 }
}
function bucket(list: number[], g: number) {
  let lo = 0
  let hi = list.length - 1
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1
    if (list[mid] <= g) lo = mid
    else hi = mid - 1
  }
  return lo + 1
}
export const juzOf = (s: number, a: number) => bucket(JUZ_START, globalId(s, a))
export const pageOf = (s: number, a: number) => bucket(PAGE_START, globalId(s, a))
export function juzRange(j: number) {
  const from = fromGlobal(JUZ_START[j - 1])
  const to = fromGlobal(j === 30 ? 6236 : JUZ_START[j] - 1)
  return { from, to }
}
/** Pages that start inside each juz (for page targets). */
export function pagesInJuz(j: number) {
  const a = JUZ_START[j - 1]
  const b = j === 30 ? 6237 : JUZ_START[j]
  return PAGE_START.filter((p) => p >= a && p < b).length
}

const cache = new Map<number, Promise<Verse[]>>()
export function loadSurah(n: number): Promise<Verse[]> {
  let p = cache.get(n)
  if (!p) {
    p = fetch(`./quran/${n}.json`).then((r) => {
      if (!r.ok) throw new Error('quran ' + n)
      return r.json() as Promise<Verse[]>
    })
    p.catch(() => cache.delete(n))
    cache.set(n, p)
  }
  return p
}

export function useSurah(n: number | null) {
  const [state, setState] = useState<{ n: number; verses: Verse[] } | null>(null)
  const [error, setError] = useState(false)
  useEffect(() => {
    if (!n) return
    let alive = true
    setError(false)
    loadSurah(n).then(
      (v) => alive && setState({ n, verses: v }),
      () => alive && setError(true),
    )
    return () => {
      alive = false
    }
  }, [n])
  return { verses: state && state.n === n ? state.verses : null, error }
}

/** Verses s:a..to as [ayah number, arabic, translation]. */
export function useAyat(s: number, a: number, to = a) {
  const { verses, error } = useSurah(s)
  return { list: verses ? verses.slice(a - 1, to).map((v, i) => ({ n: a + i, ar: v[0], id: v[1] })) : null, error }
}

let search: Promise<string[][]> | null = null
export function loadTerjemah() {
  search ??= fetch('./quran/terjemah.json').then((r) => r.json())
  search.catch(() => (search = null))
  return search
}

export const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'`‘-]/g, '')

export function findSurah(q: string) {
  const f = fold(q).replace(/\s+/g, '')
  if (!f) return SURAH
  const n = Number(f)
  return SURAH.filter((s) => s.n === n || fold(s.latin).replace(/\s+/g, '').includes(f) || fold(s.arti).includes(fold(q)) || s.ar.includes(q.trim()))
}

export const ARABIC_DIGITS = (n: number) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)])
