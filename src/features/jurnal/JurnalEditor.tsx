import { ChevronDown, ChevronUp, Save } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Button, Card, confirmDialog, Input, Label, Page, Section, TextArea } from '../../components/ui'
import { JURNAL_BAGIAN, PERTANYAAN_REFLEKSI } from '../../data/misc'
import { useCtx } from '../../lib/schedule'
import { useNow } from '../../lib/time'
import { getData, newId, update, type JournalEntry } from '../../services/store'
import { toast } from '../../services/toast'

function blank(today: string): JournalEntry {
  const at = new Date().toISOString()
  return { id: newId(), date: today, title: '', parts: {}, prompts: {}, fav: false, createdAt: at, updatedAt: at }
}
const isEmpty = (e: JournalEntry) => !e.title.trim() && !Object.values(e.parts).some((v) => v?.trim()) && !Object.values(e.prompts).some((v) => v?.trim())

export default function JurnalEditor() {
  const { id } = useParams()
  const nav = useNavigate()
  const now = useNow(60000)
  const { today } = useCtx(now)
  const existing = id ? getData().journal.find((e) => e.id === id) : null
  const [e, setE] = useState<JournalEntry>(() => existing ?? getData().draft ?? blank(today))
  const [showPrompts, setShowPrompts] = useState(Object.keys(e.prompts).length > 0)
  const [savedAt, setSavedAt] = useState<string | null>(null)
  const saved = useRef(false)

  // autosave: new entries go to the draft slot; existing ones are kept as a draft copy until saved
  useEffect(() => {
    if (saved.current) return
    const t = setTimeout(() => {
      if (existing) return
      update((d) => void (d.draft = isEmpty(e) ? null : e))
      if (!isEmpty(e)) setSavedAt(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }))
    }, 600)
    return () => clearTimeout(t)
  }, [e]) // eslint-disable-line react-hooks/exhaustive-deps

  const dirty = existing ? JSON.stringify(existing) !== JSON.stringify(e) : !isEmpty(e)
  useEffect(() => {
    const onBack = async (ev: Event) => {
      if (!existing || !dirty) return
      ev.preventDefault()
      if (await confirmDialog({ title: 'Buang perubahan?', text: 'Perubahan pada jurnal ini belum disimpan.', confirm: 'Buang', danger: true })) nav(-1)
    }
    window.addEventListener('app-back', onBack)
    return () => window.removeEventListener('app-back', onBack)
  }, [existing, dirty, nav])

  const save = () => {
    if (isEmpty(e)) return toast('Jurnal masih kosong', 'error')
    saved.current = true
    const entry = { ...e, updatedAt: new Date().toISOString() }
    update((d) => {
      const i = d.journal.findIndex((x) => x.id === entry.id)
      if (i >= 0) d.journal[i] = entry
      else d.journal.push(entry)
      if (d.draft?.id === entry.id) d.draft = null
    })
    toast('Jurnal disimpan')
    nav(`/jurnal/${entry.id}`, { replace: true })
  }
  const set = (p: Partial<JournalEntry>) => setE((x) => ({ ...x, ...p }))
  return (
    <Page title={existing ? 'Ubah jurnal' : 'Jurnal baru'} subtitle={!existing && savedAt ? `Draf tersimpan otomatis ${savedAt}` : undefined} back actions={<Button size="sm" variant="primary" icon={<Save size={17} />} onClick={save}>Simpan</Button>}>
      <div className="grid grid-cols-[1fr_auto] gap-2">
        <Label label="Judul">
          <Input value={e.title} maxLength={120} placeholder="Misalnya: Hari ke-5, belajar sabar" onChange={(ev) => set({ title: ev.target.value })} />
        </Label>
        <Label label="Tanggal">
          <Input type="date" value={e.date} max={today} onChange={(ev) => ev.target.value && set({ date: ev.target.value })} />
        </Label>
      </div>
      {JURNAL_BAGIAN.map((b) => (
        <Label key={b.key} label={b.label}>
          <TextArea rows={3} value={e.parts[b.key] ?? ''} maxLength={4000} placeholder={b.hint} onChange={(ev) => set({ parts: { ...e.parts, [b.key]: ev.target.value } })} />
        </Label>
      ))}
      <Section className="mt-2">
        <Card className="p-0">
          <button type="button" onClick={() => setShowPrompts(!showPrompts)} className="flex min-h-14 w-full items-center gap-2 px-4 text-left font-semibold">
            <span className="flex-1">Pertanyaan refleksi</span>
            {showPrompts ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>
          {showPrompts && (
            <div className="px-4 pb-2">
              {PERTANYAAN_REFLEKSI.map((p) => (
                <Label key={p} label={p}>
                  <TextArea rows={2} value={e.prompts[p] ?? ''} maxLength={2000} onChange={(ev) => set({ prompts: { ...e.prompts, [p]: ev.target.value } })} />
                </Label>
              ))}
            </div>
          )}
        </Card>
      </Section>
      <Button variant="primary" size="lg" className="w-full" icon={<Save size={18} />} onClick={save}>Simpan jurnal</Button>
      {!existing && !isEmpty(e) && (
        <Button
          variant="ghost"
          className="mt-2 w-full text-muted"
          onClick={async () => {
            if (!(await confirmDialog({ title: 'Buang draf ini?', confirm: 'Buang', danger: true }))) return
            saved.current = true
            update((d) => void (d.draft = null))
            nav(-1)
          }}
        >
          Buang draf
        </Button>
      )}
      <p className="mt-4 text-center text-xs text-muted">Jurnal hanya tersimpan di perangkat ini dan tidak pernah dikirim ke server.</p>
    </Page>
  )
}
