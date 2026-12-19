import { Download, RotateCcw, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { Button, Card, confirmDialog, Notice, Page, Section } from '../../components/ui'
import { todayKey } from '../../lib/time'
import { exportFile, readFileText } from '../../services/share'
import { defaultData, getData, replaceAll, sanitize } from '../../services/store'
import { toast } from '../../services/toast'

export const BACKUP_APP = 'indahnya-bulan-puasa'

export function makeBackup() {
  return JSON.stringify({ app: BACKUP_APP, version: 1, exportedAt: new Date().toISOString(), data: getData() }, null, 1)
}

export function parseBackup(text: string) {
  const raw = JSON.parse(text)
  if (!raw || raw.app !== BACKUP_APP || typeof raw.data !== 'object') throw new Error('Berkas ini bukan cadangan Indahnya Bulan Puasa.')
  return sanitize(raw.data)
}

export default function DataScreen() {
  const file = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const d = getData()
  const exp = async () => {
    setBusy(true)
    try {
      toast(await exportFile(`indahnya-bulan-puasa-${todayKey()}.json`, makeBackup()))
    } finally {
      setBusy(false)
    }
  }
  const imp = async (f: File) => {
    try {
      const next = parseBackup(await readFileText(f))
      const ok = await confirmDialog({ title: 'Pulihkan dari cadangan?', text: `Data saat ini akan diganti: ${next.journal.length} jurnal, ${next.donations.length} catatan sedekah, ${Object.keys(next.habits.checks).length} hari catatan ibadah.`, confirm: 'Pulihkan' })
      if (!ok) return
      await replaceAll({ ...next, onboarded: true })
      toast('Data berhasil dipulihkan')
    } catch (e) {
      toast(e instanceof SyntaxError ? 'Berkas tidak dapat dibaca.' : (e as Error).message, 'error')
    }
  }
  return (
    <Page title="Cadangan & data" back>
      <Notice tone="info" className="mb-4">
        Semua data hanya tersimpan di perangkat ini. Aplikasi tidak memiliki server dan tidak mengirim data ke mana pun. Buat cadangan secara berkala, terutama sebelum mengganti ponsel.
      </Notice>
      <Section title="Ringkasan data">
        <Card className="grid grid-cols-2 gap-y-2 text-sm">
          <span className="text-muted">Jurnal</span><span className="text-right font-semibold">{d.journal.length}</span>
          <span className="text-muted">Hari catatan ibadah</span><span className="text-right font-semibold">{Object.keys(d.habits.checks).length}</span>
          <span className="text-muted">Ayat favorit & catatan</span><span className="text-right font-semibold">{d.quran.bookmarks.length + d.quran.notes.length}</span>
          <span className="text-muted">Catatan sedekah</span><span className="text-right font-semibold">{d.donations.length}</span>
        </Card>
      </Section>
      <Section title="Cadangan">
        <Card className="space-y-2">
          <Button variant="primary" className="w-full" icon={<Download size={18} />} disabled={busy} onClick={exp}>Ekspor cadangan (JSON)</Button>
          <Button className="w-full" icon={<Upload size={18} />} onClick={() => file.current?.click()}>Pulihkan dari berkas</Button>
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) imp(f) }} />
        </Card>
      </Section>
      <Section title="Hapus data">
        <Card>
          <p className="mb-3 text-sm text-muted">Menghapus semua catatan, pengaturan, dan lokasi dari perangkat ini.</p>
          <Button
            variant="danger"
            icon={<RotateCcw size={18} />}
            onClick={async () => {
              if (!(await confirmDialog({ title: 'Hapus semua data?', text: 'Tindakan ini tidak dapat dibatalkan. Buat cadangan terlebih dahulu jika masih diperlukan.', confirm: 'Hapus semua', danger: true }))) return
              await replaceAll(defaultData())
              toast('Semua data dihapus')
            }}
          >
            Hapus semua data
          </Button>
        </Card>
      </Section>
    </Page>
  )
}
