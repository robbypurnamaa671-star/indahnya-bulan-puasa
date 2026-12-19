import type { RamadanPeriod } from '../../lib/hijri'
import { diffDays } from '../../lib/time'
import type { AppData, KhatamGoal } from '../../services/store'

export const goalLabel = (g: KhatamGoal) =>
  g.type === 'khatam' ? `Khatam ${g.rounds} kali` : g.type === 'juz' ? `${g.perDay} juz per hari` : g.type === 'halaman' ? `${g.perDay} halaman per hari` : g.customLabel || `Target ${g.customJuz} juz`

/** Days left in Ramadan including today (whole month when Ramadan has not started). */
export function daysLeft(today: string, r: RamadanPeriod | null) {
  if (!r) return 30
  if (today < r.start) return r.days
  return Math.max(1, diffDays(today, r.idulfitri))
}

export function khatamStats(k: AppData['khatam'], today: string, r: RamadanPeriod | null) {
  const g = k.goal
  const doneJuz = k.done.reduce((a, round) => a + Object.keys(round).length, 0)
  const pagesTotal = k.logs.reduce((a, l) => a + l.pages, 0)
  const pagesToday = k.logs.filter((l) => l.date === today).reduce((a, l) => a + l.pages, 0)
  const days = r?.days ?? 30
  const left = daysLeft(today, r)
  if (!g) return { goal: null, doneJuz, totalJuz: 30, pct: 0, remaining: 0, daily: 0, weekly: 0, unit: 'juz' as const, pagesToday, pagesTotal, left }
  if (g.type === 'halaman') {
    const target = g.perDay * days
    const remaining = Math.max(0, target - pagesTotal)
    return {
      goal: g, doneJuz, totalJuz: Math.round(target / 20), pct: target ? Math.min(100, (pagesTotal / target) * 100) : 0, remaining,
      daily: g.perDay, weekly: g.perDay * 7, unit: 'halaman' as const, pagesToday, pagesTotal, left, targetPages: target,
    }
  }
  const totalJuz = g.type === 'khatam' ? 30 * g.rounds : g.type === 'juz' ? Math.min(90, g.perDay * days) : g.customJuz
  const remaining = Math.max(0, totalJuz - doneJuz)
  const daily = g.type === 'juz' ? g.perDay : remaining / left
  return {
    goal: g, doneJuz: Math.min(doneJuz, totalJuz), totalJuz, pct: totalJuz ? Math.min(100, (doneJuz / totalJuz) * 100) : 0, remaining,
    daily, weekly: daily * 7, unit: 'juz' as const, pagesToday, pagesTotal, left,
  }
}

/** Rounds needed by a goal (juz checklists). */
export function roundsFor(g: KhatamGoal | null) {
  if (!g) return 1
  if (g.type === 'khatam') return g.rounds
  if (g.type === 'juz') return Math.min(3, Math.max(1, Math.ceil((g.perDay * 30) / 30)))
  if (g.type === 'custom') return Math.min(3, Math.max(1, Math.ceil(g.customJuz / 30)))
  return 1
}

export const fmtNum = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1).replace('.', ','))
