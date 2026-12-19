import { ChevronRight, Clock } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Card, Chip, Page } from '../../components/ui'
import { ARTIKEL } from '../../data/artikel'

export default function ArtikelScreen() {
  const nav = useNavigate()
  const kats = ['Semua', ...Array.from(new Set(ARTIKEL.map((a) => a.kategori)))]
  const [kat, setKat] = useState('Semua')
  return (
    <Page title="Kisah & Inspirasi" subtitle="Bacaan offline seputar Ramadan" back>
      <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4">
        {kats.map((k) => (
          <Chip key={k} active={kat === k} onClick={() => setKat(k)}>{k}</Chip>
        ))}
      </div>
      <div className="space-y-2">
        {ARTIKEL.filter((a) => kat === 'Semua' || a.kategori === kat).map((a) => (
          <Card key={a.id} onClick={() => nav(`/artikel/${a.id}`)} className="flex items-center gap-3 p-4">
            <span className="min-w-0 flex-1">
              <span className="text-[0.7rem] font-semibold uppercase tracking-wider text-gold-ink">{a.kategori}</span>
              <span className="block font-semibold leading-snug">{a.judul}</span>
              <span className="mt-0.5 line-clamp-2 block text-xs text-muted">{a.isi[0]}</span>
              <span className="mt-1 flex items-center gap-1 text-xs text-muted"><Clock size={12} /> {a.menit} menit baca</span>
            </span>
            <ChevronRight size={18} className="shrink-0 text-muted" />
          </Card>
        ))}
      </div>
    </Page>
  )
}
