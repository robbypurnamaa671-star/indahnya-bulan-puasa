import { Heart, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Arab, AyatText, CopyButton, FavButton, Sumber } from '../../components/common'
import { Card, Chip, Empty, Input, Page } from '../../components/ui'
import { DOA, KATEGORI_DOA, type Doa } from '../../data/doa'
import { fold, SURAH, useAyat } from '../../lib/quran'
import { update, useData, useSettings } from '../../services/store'

export function DoaCard({ doa, compact }: { doa: Doa; compact?: boolean }) {
  const st = useSettings()
  const fav = useData((d) => d.fav.doa).includes(doa.id)
  const ay = useAyat(doa.ayat?.s ?? 1, doa.ayat?.a ?? 1, doa.ayat?.to ?? doa.ayat?.a ?? 1)
  const arabText = doa.ar ?? (doa.ayat ? ay.list?.map((v) => v.ar).join(' ') ?? '' : '')
  const arti = doa.arti ?? (doa.ayat ? ay.list?.map((v) => v.id).join(' ') ?? '' : '')
  const copy = `${doa.judul}\n\n${arabText}\n\n${doa.latin}\n\nArtinya: ${arti}\n\nSumber: ${doa.sumber}`
  return (
    <Card>
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-[0.7rem] font-semibold uppercase tracking-wider text-gold-ink">{doa.kategori}</p>
          <h3 className="font-semibold leading-snug">{doa.judul}</h3>
        </div>
        <FavButton on={fav} onToggle={() => update((d) => void (d.fav.doa = fav ? d.fav.doa.filter((x) => x !== doa.id) : [...d.fav.doa, doa.id]))} />
      </div>
      {doa.ayat ? (
        <div className="mt-2">
          <AyatText s={doa.ayat.s} a={doa.ayat.a} to={doa.ayat.to} showRef={false} compact={compact} />
          {st.showLatin && <p className="mt-2 text-sm italic text-muted">{doa.latin}</p>}
        </div>
      ) : (
        <>
          <Arab quran={false} size={compact ? Math.min(st.arabSize, 26) : st.arabSize} className="mt-2">{doa.ar}</Arab>
          {st.showLatin && <p className="mt-2 text-sm italic text-muted">{doa.latin}</p>}
          <p className="mt-2 leading-relaxed" style={{ fontSize: compact ? Math.min(st.terjemahSize, 15) : st.terjemahSize }}>{doa.arti}</p>
        </>
      )}
      {!compact && doa.catatan && <p className="mt-3 rounded-2xl bg-gold-soft/60 px-3 py-2 text-sm leading-relaxed">{doa.catatan}</p>}
      <Sumber>{doa.ayat && !doa.sumber.startsWith('QS') ? `QS. ${SURAH[doa.ayat.s - 1].latin} (${doa.ayat.s}): ${doa.ayat.a}. ` : ''}{doa.sumber}</Sumber>
      <div className="mt-2 flex justify-end">
        <CopyButton text={copy} label="Salin doa" />
      </div>
    </Card>
  )
}

export default function DoaScreen() {
  const [kat, setKat] = useState<string>('Semua')
  const [q, setQ] = useState('')
  const favs = useData((d) => d.fav.doa)
  const list = useMemo(() => {
    const f = fold(q.trim())
    return DOA.filter((d) => (kat === 'Semua' ? true : kat === 'Favorit' ? favs.includes(d.id) : d.kategori === kat)).filter((d) => !f || fold(d.judul + ' ' + d.kategori + ' ' + d.latin + ' ' + (d.arti ?? '')).includes(f))
  }, [kat, q, favs])
  return (
    <Page title="Doa Harian" subtitle={`${DOA.length} doa dengan sumber`} back>
      <Input type="search" placeholder="Cari doa" value={q} onChange={(e) => setQ(e.target.value)} className="mb-3" />
      <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4">
        {['Semua', 'Favorit', ...KATEGORI_DOA].map((k) => (
          <Chip key={k} active={kat === k} onClick={() => setKat(k)}>
            {k === 'Favorit' && <Heart size={14} />}
            {k}
          </Chip>
        ))}
      </div>
      {list.length === 0 ? (
        <Empty icon={kat === 'Favorit' ? <Heart size={28} /> : <Search size={28} />} title={kat === 'Favorit' ? 'Belum ada doa favorit' : 'Doa tidak ditemukan'} text={kat === 'Favorit' ? 'Ketuk ikon hati pada doa untuk menyimpannya di sini.' : undefined} />
      ) : (
        <div className="space-y-3">
          {list.map((d) => (
            <DoaCard key={d.id} doa={d} />
          ))}
        </div>
      )}
      <p className="mt-6 text-center text-xs text-muted">Teks ayat Al-Qur’an dan terjemahannya diambil dari data mushaf di aplikasi. Penilaian derajat hadits mengikuti penilaian ulama yang disebutkan.</p>
    </Page>
  )
}
