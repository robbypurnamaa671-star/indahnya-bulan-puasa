import { BookOpenText, ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router'
import { Card, Page } from '../../components/ui'
import { PANDUAN } from '../../data/panduan'

export default function PanduanScreen() {
  const nav = useNavigate()
  return (
    <Page title="Panduan Ibadah Ramadan" back>
      <div className="space-y-2">
        {PANDUAN.map((p) => (
          <Card key={p.id} onClick={() => nav(`/panduan/${p.id}`)} className="flex items-center gap-3 p-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent-strong">
              <BookOpenText size={20} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{p.judul}</span>
              <span className="line-clamp-2 block text-xs text-muted">{p.ringkas}</span>
            </span>
            <ChevronRight size={18} className="shrink-0 text-muted" />
          </Card>
        ))}
      </div>
      <p className="mt-6 text-center text-xs text-muted">Panduan ini bersifat ringkas. Untuk persoalan khusus, tanyakan kepada ustaz atau ulama yang Anda percaya.</p>
    </Page>
  )
}
