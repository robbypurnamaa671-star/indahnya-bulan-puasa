import { Bookmark, BookOpen, ChevronRight, Search, Target } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { Card, Input, MenuRow, Page, Section, Segmented } from '../../components/ui'
import { findSurah, juzRange, pagesInJuz, SURAH } from '../../lib/quran'
import { useData } from '../../services/store'
import { fmtDateTime } from '../../lib/time'

export default function QuranScreen() {
  const nav = useNavigate()
  const [tab, setTab] = useState<'surah' | 'juz'>('surah')
  const [q, setQ] = useState('')
  const lastRead = useData((d) => d.quran.lastRead)
  const list = useMemo(() => findSurah(q), [q])
  return (
    <Page title="Al-Qur’an" subtitle="Teks Utsmani · Terjemah Kemenag RI">
      {lastRead ? (
        <Card onClick={() => nav(`/quran/${lastRead.s}?a=${lastRead.a}`)} className="hero hero-stars mb-4 border-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/70">Terakhir dibaca</p>
          <div className="mt-1 flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-xl font-bold">{SURAH[lastRead.s - 1].latin}</p>
              <p className="text-sm text-white/75">Ayat {lastRead.a} · {fmtDateTime(lastRead.at)}</p>
            </div>
            <span className="font-quran text-3xl text-gold">{SURAH[lastRead.s - 1].ar}</span>
          </div>
        </Card>
      ) : (
        <Card className="mb-4">
          <p className="font-semibold">Mulai membaca</p>
          <p className="mt-0.5 text-sm text-muted">Saat membaca, ketuk “Tandai terakhir dibaca” agar mudah melanjutkan.</p>
        </Card>
      )}
      <Card className="mb-5 p-0">
        <MenuRow icon={<Search size={20} />} title="Cari ayat" sub="Berdasarkan terjemahan" onClick={() => nav('/quran/cari')} />
        <MenuRow icon={<Bookmark size={20} />} title="Penanda, catatan & riwayat" onClick={() => nav('/quran/penanda')} />
        <MenuRow icon={<Target size={20} />} title="Target khatam Ramadan" onClick={() => nav('/khatam')} />
      </Card>

      <Segmented className="mb-3" value={tab} onChange={setTab} options={[{ value: 'surah', label: 'Surah' }, { value: 'juz', label: 'Juz' }]} />

      {tab === 'surah' ? (
        <Section>
          <Input type="search" placeholder="Cari surah (nama, arti, atau nomor)" value={q} onChange={(e) => setQ(e.target.value)} className="mb-3" />
          <Card className="divide-y divide-line/60 p-0">
            {list.map((s) => (
              <button key={s.n} type="button" onClick={() => nav(`/quran/${s.n}`)} className="flex min-h-16 w-full items-center gap-3 px-4 py-2.5 text-left active:bg-surface-2">
                <span className="ayah-no shrink-0">{s.n}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{s.latin}</span>
                  <span className="block truncate text-xs text-muted">
                    {s.arti} · {s.ayat} ayat · {s.type}
                  </span>
                </span>
                <span className="font-quran text-xl text-accent-strong">{s.ar}</span>
              </button>
            ))}
            {list.length === 0 && <p className="p-6 text-center text-sm text-muted">Surah tidak ditemukan.</p>}
          </Card>
        </Section>
      ) : (
        <Card className="divide-y divide-line/60 p-0">
          {Array.from({ length: 30 }, (_, i) => i + 1).map((j) => {
            const r = juzRange(j)
            return (
              <button key={j} type="button" onClick={() => nav(`/quran/${r.from.s}?a=${r.from.a}`)} className="flex min-h-16 w-full items-center gap-3 px-4 py-2.5 text-left active:bg-surface-2">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-sm font-bold text-accent-strong">{j}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">Juz {j}</span>
                  <span className="block truncate text-xs text-muted">
                    {SURAH[r.from.s - 1].latin} {r.from.a} – {SURAH[r.to.s - 1].latin} {r.to.a} · {pagesInJuz(j)} hlm
                  </span>
                </span>
                <ChevronRight size={18} className="text-muted" />
              </button>
            )
          })}
        </Card>
      )}
      <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-muted">
        <BookOpen size={14} /> 114 surah · 6.236 ayat · tersedia offline
      </p>
    </Page>
  )
}
