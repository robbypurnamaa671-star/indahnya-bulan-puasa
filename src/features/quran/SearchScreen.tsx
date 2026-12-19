import { Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { Card, Empty, Input, Page } from '../../components/ui'
import { fold, loadTerjemah, SURAH } from '../../lib/quran'

interface Hit {
  s: number
  a: number
  text: string
}

export default function SearchScreen() {
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [data, setData] = useState<string[][] | null>(null)
  const [error, setError] = useState(false)
  useEffect(() => {
    loadTerjemah().then(setData, () => setError(true))
  }, [])
  const [debounced, setDebounced] = useState('')
  useEffect(() => {
    const t = setTimeout(() => setDebounced(q.trim()), 250)
    return () => clearTimeout(t)
  }, [q])
  const hits = useMemo<Hit[]>(() => {
    if (!data || debounced.length < 3) return []
    const words = fold(debounced).split(/\s+/).filter(Boolean)
    const out: Hit[] = []
    data.forEach((sur, si) =>
      sur.forEach((t, ai) => {
        const f = fold(t)
        if (words.every((w) => f.includes(w))) out.push({ s: si + 1, a: ai + 1, text: t })
      }),
    )
    return out
  }, [data, debounced])
  const first = fold(debounced).split(/\s+/)[0] ?? ''
  return (
    <Page title="Cari ayat" subtitle="Pencarian dalam terjemahan Kemenag" back>
      <Input type="search" autoFocus placeholder="Contoh: sabar, puasa, orang tua" value={q} onChange={(e) => setQ(e.target.value)} className="mb-3" />
      {error && <p className="text-sm text-danger">Data terjemahan tidak dapat dimuat.</p>}
      {debounced.length < 3 ? (
        <Empty icon={<Search size={28} />} title="Ketik minimal 3 huruf" text="Semua kata yang diketik harus ada di terjemahan ayat." />
      ) : !data ? (
        <p className="p-6 text-center text-muted">Memuat terjemahan…</p>
      ) : (
        <>
          <p className="mb-2 text-xs text-muted">{hits.length} ayat ditemukan{hits.length > 200 ? ', menampilkan 200 pertama' : ''}</p>
          <div className="space-y-2">
            {hits.slice(0, 200).map((h) => (
              <Card key={`${h.s}:${h.a}`} onClick={() => nav(`/quran/${h.s}?a=${h.a}`)} className="p-3.5">
                <p className="text-xs font-semibold text-accent-strong">QS. {SURAH[h.s - 1].latin} ({h.s}): {h.a}</p>
                <p className="mt-1 line-clamp-4 text-sm leading-relaxed">{highlight(h.text, first)}</p>
              </Card>
            ))}
          </div>
        </>
      )}
    </Page>
  )
}

function highlight(text: string, word: string) {
  if (!word) return text
  const f = fold(text)
  const i = f.indexOf(word)
  // fold() keeps length for Latin text without combining marks, so indexes line up in practice
  if (i < 0 || f.length !== text.length) return text
  return (
    <>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + word.length)}</mark>
      {text.slice(i + word.length)}
    </>
  )
}
