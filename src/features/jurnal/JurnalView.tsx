import { Heart, Pencil, Share2, Trash2 } from 'lucide-react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { Button, confirmDialog, IconButton, Page, Section } from '../../components/ui'
import { JURNAL_BAGIAN } from '../../data/misc'
import { ramadanDay } from '../../lib/hijri'
import { useCtx } from '../../lib/schedule'
import { fmtDate, fmtDateTime, useNow } from '../../lib/time'
import { shareText } from '../../services/share'
import { update, useData } from '../../services/store'
import { toast } from '../../services/toast'
import { cx } from '../../utils/util'

export default function JurnalView() {
  const { id } = useParams()
  const nav = useNavigate()
  const now = useNow(60000)
  const { ramadan } = useCtx(now)
  const e = useData((d) => d.journal.find((x) => x.id === id))
  if (!e) return <Navigate to="/jurnal" replace />
  const rd = ramadanDay(e.date, ramadan)
  const asText = () =>
    [e.title || 'Jurnal Ramadan', fmtDate(e.date, { weekday: true }), '', ...JURNAL_BAGIAN.filter((b) => e.parts[b.key]).map((b) => `${b.label}:\n${e.parts[b.key]}\n`), ...Object.entries(e.prompts).filter(([, v]) => v).map(([k, v]) => `${k}\n${v}\n`)].join('\n')
  return (
    <Page
      title={e.title || 'Jurnal'}
      subtitle={fmtDate(e.date, { weekday: true }) + (rd ? ` · Ramadan ke-${rd}` : '')}
      back
      actions={
        <>
          <IconButton label={e.fav ? 'Hapus dari favorit' : 'Jadikan favorit'} onClick={() => update((d) => void (d.journal.find((x) => x.id === e.id)!.fav = !e.fav))}>
            <Heart size={20} className={cx(e.fav ? 'fill-danger text-danger' : 'text-muted')} />
          </IconButton>
          <IconButton label="Bagikan" onClick={() => shareText(e.title || 'Jurnal Ramadan', asText())}><Share2 size={20} /></IconButton>
        </>
      }
    >
      <h2 className="mb-4 text-2xl font-bold">{e.title || 'Tanpa judul'}</h2>
      {JURNAL_BAGIAN.filter((b) => e.parts[b.key]?.trim()).map((b) => (
        <Section key={b.key} title={b.label}>
          <p className="prose-text">{e.parts[b.key]}</p>
        </Section>
      ))}
      {Object.entries(e.prompts).filter(([, v]) => v.trim()).map(([k, v]) => (
        <Section key={k} title={k}>
          <p className="prose-text">{v}</p>
        </Section>
      ))}
      <p className="mb-4 text-xs text-muted">Dibuat {fmtDateTime(e.createdAt)} · diperbarui {fmtDateTime(e.updatedAt)}</p>
      <div className="flex gap-2">
        <Button className="flex-1" icon={<Pencil size={17} />} onClick={() => nav(`/jurnal/${e.id}/edit`)}>Ubah</Button>
        <Button
          variant="danger"
          icon={<Trash2 size={17} />}
          onClick={async () => {
            if (!(await confirmDialog({ title: 'Hapus jurnal ini?', text: 'Jurnal yang dihapus tidak dapat dikembalikan kecuali dari cadangan.', confirm: 'Hapus', danger: true }))) return
            update((d) => void (d.journal = d.journal.filter((x) => x.id !== e.id)))
            toast('Jurnal dihapus')
            nav('/jurnal', { replace: true })
          }}
        >
          Hapus
        </Button>
      </div>
    </Page>
  )
}
