import { Heart, NotebookPen, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { Button, Card, Chip, Empty, Input, Notice, Page } from '../../components/ui'
import { JURNAL_BAGIAN } from '../../data/misc'
import { fold } from '../../lib/quran'
import { ramadanDay } from '../../lib/hijri'
import { useCtx } from '../../lib/schedule'
import { fmtDate, useNow } from '../../lib/time'
import { useData, type JournalEntry } from '../../services/store'

export const entryText = (e: JournalEntry) => [e.title, ...Object.values(e.parts), ...Object.values(e.prompts)].filter(Boolean).join(' ')

export default function JurnalScreen() {
  const nav = useNavigate()
  const now = useNow(60000)
  const { ramadan } = useCtx(now)
  const list = useData((d) => d.journal)
  const draft = useData((d) => d.draft)
  const [q, setQ] = useState('')
  const [fav, setFav] = useState(false)
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [onlyRamadan, setOnlyRamadan] = useState(false)
  const shown = useMemo(() => {
    const f = fold(q.trim())
    return [...list]
      .filter((e) => (!fav || e.fav) && (!from || e.date >= from) && (!to || e.date <= to) && (!onlyRamadan || ramadanDay(e.date, ramadan) > 0) && (!f || fold(entryText(e)).includes(f)))
      .sort((a, b) => (a.date === b.date ? (a.createdAt < b.createdAt ? 1 : -1) : a.date < b.date ? 1 : -1))
  }, [list, q, fav, from, to, onlyRamadan, ramadan])
  return (
    <Page title="Jurnal Ramadan" subtitle={`${list.length} catatan · tersimpan di perangkat`} back actions={<Button size="sm" variant="primary" icon={<Plus size={17} />} onClick={() => nav('/jurnal/baru')}>Tulis</Button>}>
      {draft && (
        <Notice tone="tip" className="mb-4">
          Ada draf yang belum disimpan dari {fmtDate(draft.date)}.{' '}
          <button type="button" className="font-semibold underline" onClick={() => nav('/jurnal/baru')}>Lanjutkan menulis</button>
        </Notice>
      )}
      <Input type="search" placeholder="Cari di jurnal" value={q} onChange={(e) => setQ(e.target.value)} className="mb-2" />
      <div className="no-scrollbar -mx-4 mb-2 flex gap-2 overflow-x-auto px-4">
        <Chip active={fav} onClick={() => setFav(!fav)}><Heart size={14} /> Favorit</Chip>
        <Chip active={onlyRamadan} onClick={() => setOnlyRamadan(!onlyRamadan)}>Selama Ramadan</Chip>
      </div>
      <div className="mb-4 grid grid-cols-2 gap-2">
        <label className="text-xs text-muted">Dari tanggal<Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label className="text-xs text-muted">Sampai<Input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
      </div>
      {shown.length === 0 ? (
        <Empty icon={<NotebookPen size={28} />} title={list.length ? 'Tidak ada yang cocok' : 'Belum ada jurnal'} text={list.length ? undefined : 'Tuliskan pengalaman puasa, rasa syukur, dan doa Anda. Sedikit saja sudah bermakna.'} action={!list.length && <Button variant="primary" onClick={() => nav('/jurnal/baru')}>Tulis jurnal pertama</Button>} />
      ) : (
        <div className="space-y-2">
          {shown.map((e) => {
            const rd = ramadanDay(e.date, ramadan)
            const preview = JURNAL_BAGIAN.map((b) => e.parts[b.key]).find(Boolean) ?? Object.values(e.prompts).find(Boolean) ?? ''
            return (
              <Card key={e.id} onClick={() => nav(`/jurnal/${e.id}`)} className="p-4">
                <div className="flex items-center gap-2">
                  <p className="flex-1 text-xs font-semibold text-gold-ink">{fmtDate(e.date, { weekday: true })}{rd ? ` · Ramadan ke-${rd}` : ''}</p>
                  {e.fav && <Heart size={15} className="fill-danger text-danger" />}
                </div>
                <p className="mt-0.5 font-semibold">{e.title || 'Tanpa judul'}</p>
                {preview && <p className="mt-0.5 line-clamp-2 text-sm text-muted">{preview}</p>}
              </Card>
            )
          })}
        </div>
      )}
    </Page>
  )
}
