import { Bookmark, History, NotebookPen, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Card, confirmDialog, Empty, IconButton, Page, Segmented } from '../../components/ui'
import { SURAH } from '../../lib/quran'
import { fmtDateTime } from '../../lib/time'
import { update, useData } from '../../services/store'

export default function MarksScreen() {
  const nav = useNavigate()
  const q = useData((d) => d.quran)
  const [tab, setTab] = useState<'fav' | 'note' | 'hist'>('fav')
  const open = (s: number, a: number) => nav(`/quran/${s}?a=${a}`)
  return (
    <Page title="Penanda & catatan" back>
      <Segmented className="mb-4" value={tab} onChange={setTab} options={[{ value: 'fav', label: `Favorit (${q.bookmarks.length})` }, { value: 'note', label: `Catatan (${q.notes.length})` }, { value: 'hist', label: 'Riwayat' }]} />
      {tab === 'fav' &&
        (q.bookmarks.length === 0 ? (
          <Empty icon={<Bookmark size={28} />} title="Belum ada ayat favorit" text="Ketuk ikon penanda di samping ayat saat membaca." />
        ) : (
          <Card className="divide-y divide-line/60 p-0">
            {q.bookmarks.map((b) => (
              <div key={`${b.s}:${b.a}`} className="flex items-center">
                <button type="button" className="min-h-14 flex-1 px-4 py-2.5 text-left active:bg-surface-2" onClick={() => open(b.s, b.a)}>
                  <span className="block font-semibold">{SURAH[b.s - 1].latin} : {b.a}</span>
                  <span className="block text-xs text-muted">{fmtDateTime(b.at)}</span>
                </button>
                <IconButton label="Hapus penanda" onClick={() => update((d) => void (d.quran.bookmarks = d.quran.bookmarks.filter((x) => !(x.s === b.s && x.a === b.a))))}>
                  <Trash2 size={17} className="text-muted" />
                </IconButton>
              </div>
            ))}
          </Card>
        ))}
      {tab === 'note' &&
        (q.notes.length === 0 ? (
          <Empty icon={<NotebookPen size={28} />} title="Belum ada catatan ayat" text="Buka menu ayat lalu pilih “Tulis catatan”." />
        ) : (
          <div className="space-y-2">
            {q.notes.map((n) => (
              <Card key={`${n.s}:${n.a}`} onClick={() => open(n.s, n.a)} className="p-3.5">
                <p className="text-xs font-semibold text-accent-strong">{SURAH[n.s - 1].latin} : {n.a} · {fmtDateTime(n.at)}</p>
                <p className="mt-1 line-clamp-4 whitespace-pre-wrap text-sm">{n.text}</p>
              </Card>
            ))}
          </div>
        ))}
      {tab === 'hist' &&
        (q.history.length === 0 ? (
          <Empty icon={<History size={28} />} title="Belum ada riwayat" />
        ) : (
          <>
            <Card className="divide-y divide-line/60 p-0">
              {q.history.map((h) => (
                <button key={h.s + h.at} type="button" className="flex min-h-14 w-full flex-col justify-center px-4 py-2.5 text-left active:bg-surface-2" onClick={() => open(h.s, h.a)}>
                  <span className="font-semibold">{SURAH[h.s - 1].latin}</span>
                  <span className="text-xs text-muted">Dibuka {fmtDateTime(h.at)}</span>
                </button>
              ))}
            </Card>
            <button
              type="button"
              className="mx-auto mt-4 block min-h-10 text-sm text-muted underline"
              onClick={async () => (await confirmDialog({ title: 'Hapus riwayat bacaan?', confirm: 'Hapus', danger: true })) && update((d) => void (d.quran.history = []))}
            >
              Hapus riwayat
            </button>
          </>
        ))}
    </Page>
  )
}
