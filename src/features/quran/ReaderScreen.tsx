import { Bookmark, BookmarkCheck, ChevronLeft, ChevronRight, Copy, MoreVertical, NotebookPen, Settings2, Share2, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { ActionSheet, Button, IconButton, Label, Segmented, Sheet, TextArea, Toggle } from '../../components/ui'
import { ARABIC_DIGITS, globalId, JUZ_START, PAGE_START, SURAH, useSurah } from '../../lib/quran'
import { copyText, shareText } from '../../services/share'
import { update, useData, useSettings } from '../../services/store'
import { toast } from '../../services/toast'
import { cx } from '../../utils/util'

export default function ReaderScreen() {
  const { s: sParam } = useParams()
  const [sp] = useSearchParams()
  const n = Math.min(114, Math.max(1, parseInt(sParam ?? '1', 10) || 1))
  const target = parseInt(sp.get('a') ?? '', 10) || 0
  const sur = SURAH[n - 1]
  const nav = useNavigate()
  const st = useSettings()
  const { verses, error } = useSurah(n)
  const bismillah = useSurah(1).verses?.[0]?.[0]
  const q = useData((d) => d.quran)
  const [visible, setVisible] = useState(1)
  const [menu, setMenu] = useState<number | null>(null)
  const [noteFor, setNoteFor] = useState<number | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [showTr, setShowTr] = useState(true)
  const listRef = useRef<HTMLDivElement>(null)
  const marks = useMemo(() => new Set(q.bookmarks.filter((b) => b.s === n).map((b) => b.a)), [q.bookmarks, n])
  const notes = useMemo(() => new Map(q.notes.filter((x) => x.s === n).map((x) => [x.a, x.text])), [q.notes, n])

  // record history once per open
  useEffect(() => {
    update((d) => {
      d.quran.history = [{ s: n, a: target || 1, at: new Date().toISOString() }, ...d.quran.history.filter((h) => h.s !== n)].slice(0, 50)
    })
  }, [n]) // eslint-disable-line react-hooks/exhaustive-deps

  // scroll to target ayah
  useEffect(() => {
    if (!verses) return
    const a = target || 0
    requestAnimationFrame(() => {
      if (a > 1) document.getElementById(`a${a}`)?.scrollIntoView({ block: 'start' })
      else window.scrollTo(0, 0)
    })
  }, [verses, target])

  // track the top-most visible ayah
  useEffect(() => {
    if (!verses || !listRef.current) return
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).map((e) => Number((e.target as HTMLElement).dataset.a))
        if (vis.length) setVisible(Math.min(...vis))
      },
      { rootMargin: '-80px 0px -55% 0px' },
    )
    listRef.current.querySelectorAll('[data-a]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [verses])

  const markLast = (a: number) => {
    update((d) => void (d.quran.lastRead = { s: n, a, at: new Date().toISOString() }))
    toast(`Ditandai: ${sur.latin} ayat ${a}`)
  }
  const toggleBookmark = (a: number) => {
    const on = marks.has(a)
    update((d) => {
      d.quran.bookmarks = on ? d.quran.bookmarks.filter((b) => !(b.s === n && b.a === a)) : [{ s: n, a, at: new Date().toISOString() }, ...d.quran.bookmarks]
    })
    toast(on ? 'Penanda dihapus' : 'Ayat ditandai sebagai favorit')
  }
  const verseText = (a: number) => (verses ? `${verses[a - 1][0]}\n\n${verses[a - 1][1]}\n\n(QS. ${sur.latin} [${n}]: ${a})` : '')

  return (
    <div className="min-h-full pb-28">
      <header className="pt-safe sticky top-0 z-20 border-b border-line/50 bg-bg/92 backdrop-blur">
        <div className="mx-auto flex min-h-14 max-w-3xl items-center gap-1 px-2">
          <IconButton label="Kembali" onClick={() => nav(-1)}><ChevronLeft size={24} /></IconButton>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[1.0625rem] font-semibold leading-tight">{n}. {sur.latin}</h1>
            <p className="truncate text-xs text-muted">{sur.arti} · {sur.ayat} ayat · ayat {visible}</p>
          </div>
          <IconButton label="Pengaturan tampilan" onClick={() => setSettingsOpen(true)}><Settings2 size={20} /></IconButton>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pt-4">
        <div className="hero hero-stars mb-4 rounded-3xl p-5 text-center">
          <p className="font-quran text-4xl text-gold">{sur.ar}</p>
          <p className="mt-2 text-lg font-bold">{sur.latin}</p>
          <p className="text-sm text-white/75">{sur.arti} · {sur.type} · {sur.ayat} ayat</p>
          {n !== 1 && n !== 9 && bismillah && (
            <p lang="ar" dir="rtl" className="font-quran mt-4 text-2xl leading-loose">{bismillah}</p>
          )}
        </div>

        {error && <p className="p-6 text-center text-danger">Surah tidak dapat dimuat.</p>}
        {!verses && !error && <div className="space-y-3">{[0, 1, 2].map((i) => <div key={i} className="h-32 animate-pulse rounded-3xl bg-surface-2" />)}</div>}

        <div ref={listRef}>
          {verses?.map(([ar, tr], i) => {
            const a = i + 1
            const g = globalId(n, a)
            const juz = JUZ_START.indexOf(g)
            const page = PAGE_START.indexOf(g)
            const isLast = q.lastRead?.s === n && q.lastRead.a === a
            return (
              <div key={a}>
                {juz >= 0 && a > 1 && <Divider label={`Juz ${juz + 1}`} strong />}
                {page >= 0 && a > 1 && juz < 0 && <Divider label={`Halaman ${page + 1}`} />}
                <article id={`a${a}`} data-a={a} className={cx('scroll-mt-20 border-b border-line/60 py-4', target === a && 'rounded-2xl bg-gold-soft/40 px-2')}>
                  <div className="mb-2 flex items-center gap-2">
                    <span className="ayah-no">{a}</span>
                    {isLast && <span className="rounded-md bg-accent-soft px-2 py-0.5 text-[0.7rem] font-semibold text-accent-strong">Terakhir dibaca</span>}
                    {notes.has(a) && <NotebookPen size={15} className="text-gold-ink" aria-label="Ada catatan" />}
                    <span className="flex-1" />
                    <IconButton label={marks.has(a) ? 'Hapus penanda' : 'Tandai favorit'} onClick={() => toggleBookmark(a)} className="h-10 w-10">
                      {marks.has(a) ? <BookmarkCheck size={19} className="text-gold-ink" /> : <Bookmark size={19} className="text-muted" />}
                    </IconButton>
                    <IconButton label={`Menu ayat ${a}`} onClick={() => setMenu(a)} className="h-10 w-10"><MoreVertical size={19} className="text-muted" /></IconButton>
                  </div>
                  <p lang="ar" dir="rtl" className="arab text-ink" style={{ fontSize: st.arabSize }}>
                    {ar} <span className="font-quran text-gold-ink">{'\u06DD' + ARABIC_DIGITS(a)}</span>
                  </p>
                  {showTr && <p className="mt-3 leading-relaxed text-ink/90" style={{ fontSize: st.terjemahSize }}>{tr}</p>}
                  {notes.has(a) && (
                    <button type="button" onClick={() => setNoteFor(a)} className="mt-3 w-full rounded-2xl bg-gold-soft/70 px-3 py-2 text-left text-sm">
                      <span className="font-semibold">Catatan: </span>{notes.get(a)}
                    </button>
                  )}
                </article>
              </div>
            )
          })}
        </div>

        {verses && (
          <div className="mt-6 flex gap-2">
            <Button className="flex-1" disabled={n === 1} icon={<ChevronLeft size={18} />} onClick={() => nav(`/quran/${n - 1}`, { replace: true })}>
              {n > 1 ? SURAH[n - 2].latin : 'Sebelumnya'}
            </Button>
            <Button className="flex-1" disabled={n === 114} onClick={() => nav(`/quran/${n + 1}`, { replace: true })}>
              {n < 114 ? SURAH[n].latin : 'Berikutnya'} <ChevronRight size={18} />
            </Button>
          </div>
        )}
        <p className="mt-6 text-center text-xs text-muted">Teks Arab: Mushaf Madinah (KFGQPC) via QuranEnc. Terjemahan: Kementerian Agama RI (edisi penyempurnaan 2019) via QuranEnc.</p>
      </main>

      {verses && (
        <div className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line/70 bg-bg/95 backdrop-blur">
          <div className="mx-auto flex max-w-3xl items-center gap-2 px-4 py-2.5">
            <p className="min-w-0 flex-1 truncate text-sm text-muted">
              Sedang di ayat <b className="text-ink">{visible}</b>
            </p>
            <Button size="sm" variant="primary" icon={<BookmarkCheck size={17} />} onClick={() => markLast(visible)}>
              Tandai terakhir dibaca
            </Button>
          </div>
        </div>
      )}

      <ActionSheet
        open={menu !== null}
        onClose={() => setMenu(null)}
        title={menu ? `${sur.latin} : ${menu}` : ''}
        actions={
          menu
            ? [
                { label: 'Tandai terakhir dibaca', icon: <BookmarkCheck size={19} />, onClick: () => markLast(menu) },
                { label: marks.has(menu) ? 'Hapus dari favorit' : 'Tambah ke favorit', icon: <Bookmark size={19} />, onClick: () => toggleBookmark(menu) },
                { label: notes.has(menu) ? 'Ubah catatan' : 'Tulis catatan', icon: <NotebookPen size={19} />, onClick: () => setNoteFor(menu) },
                { label: 'Salin ayat', icon: <Copy size={19} />, onClick: async () => toast((await copyText(verseText(menu))) ? 'Ayat disalin' : 'Gagal menyalin') },
                { label: 'Bagikan', icon: <Share2 size={19} />, onClick: () => shareText(`QS. ${sur.latin}: ${menu}`, verseText(menu)) },
              ]
            : []
        }
      />
      <NoteSheet s={n} a={noteFor} onClose={() => setNoteFor(null)} initial={noteFor ? notes.get(noteFor) ?? '' : ''} />
      <Sheet open={settingsOpen} onClose={() => setSettingsOpen(false)} title="Tampilan bacaan">
        <ReaderSettings showTr={showTr} setShowTr={setShowTr} />
      </Sheet>
    </div>
  )
}

function Divider({ label, strong }: { label: string; strong?: boolean }) {
  return (
    <div className="my-3 flex items-center gap-3">
      <span className="h-px flex-1 bg-line" />
      <span className={cx('rounded-full px-3 py-1 text-xs font-semibold', strong ? 'bg-accent text-accent-ink' : 'bg-surface-2 text-muted')}>{label}</span>
      <span className="h-px flex-1 bg-line" />
    </div>
  )
}

function NoteSheet({ s, a, onClose, initial }: { s: number; a: number | null; onClose: () => void; initial: string }) {
  const [text, setText] = useState(initial)
  useEffect(() => setText(initial), [initial, a])
  const save = () => {
    const t = text.trim()
    update((d) => {
      d.quran.notes = d.quran.notes.filter((x) => !(x.s === s && x.a === a))
      if (t && a) d.quran.notes.unshift({ s, a, text: t.slice(0, 2000), at: new Date().toISOString() })
    })
    toast(t ? 'Catatan disimpan' : 'Catatan dihapus')
    onClose()
  }
  return (
    <Sheet
      open={a !== null}
      onClose={onClose}
      title={a ? `Catatan ${SURAH[s - 1].latin} : ${a}` : ''}
      footer={
        <>
          {initial && <Button variant="danger" icon={<Trash2 size={17} />} onClick={() => { setText(''); update((d) => void (d.quran.notes = d.quran.notes.filter((x) => !(x.s === s && x.a === a)))); toast('Catatan dihapus'); onClose() }}>Hapus</Button>}
          <Button variant="primary" className="flex-1" onClick={save}>Simpan</Button>
        </>
      }
    >
      <TextArea rows={6} autoFocus value={text} maxLength={2000} placeholder="Tulis renungan atau pelajaran dari ayat ini…" onChange={(e) => setText(e.target.value)} />
      <p className="mt-2 text-xs text-muted">Catatan hanya tersimpan di perangkat ini.</p>
    </Sheet>
  )
}

export function ReaderSettings({ showTr, setShowTr }: { showTr?: boolean; setShowTr?: (v: boolean) => void }) {
  const st = useSettings()
  const set = (p: Partial<typeof st>) => update((d) => void Object.assign(d.settings, p))
  return (
    <div>
      <Label label={`Ukuran teks Arab: ${st.arabSize}px`}>
        <input type="range" min={20} max={44} step={2} value={st.arabSize} onChange={(e) => set({ arabSize: Number(e.target.value) })} className="w-full" />
      </Label>
      <p lang="ar" dir="rtl" className="arab mb-4 rounded-2xl bg-surface-2/60 px-3" style={{ fontSize: st.arabSize }}>ٱلۡحَمۡدُ لِلَّهِ رَبِّ ٱلۡعَٰلَمِينَ</p>
      <Label label={`Ukuran terjemahan: ${st.terjemahSize}px`}>
        <input type="range" min={13} max={22} step={1} value={st.terjemahSize} onChange={(e) => set({ terjemahSize: Number(e.target.value) })} className="w-full" />
      </Label>
      {setShowTr && <Toggle label="Tampilkan terjemahan" checked={!!showTr} onChange={setShowTr} />}
      <Label label="Mode tampilan" group>
        <Segmented value={st.theme} onChange={(v) => set({ theme: v })} options={[{ value: 'light', label: 'Terang' }, { value: 'dark', label: 'Malam' }, { value: 'system', label: 'Sistem' }]} />
      </Label>
    </div>
  )
}
