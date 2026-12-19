import { Heart } from 'lucide-react'
import { useMemo, useState } from 'react'
import { FavButton, Sumber } from '../../components/common'
import { Card, Chip, Empty, Input, Page } from '../../components/ui'
import { ASMAUL_HUSNA } from '../../data/asmaul-husna'
import { fold } from '../../lib/quran'
import { update, useData } from '../../services/store'

export default function AsmaulHusnaScreen() {
  const favs = useData((d) => d.fav.asma)
  const [q, setQ] = useState('')
  const [onlyFav, setOnlyFav] = useState(false)
  const list = useMemo(() => {
    const f = fold(q.trim())
    return ASMAUL_HUSNA.map((x, i) => ({ x, n: i + 1 })).filter(({ x, n }) => (!onlyFav || favs.includes(n)) && (!f || fold(x[1] + ' ' + x[2] + ' ' + x[3]).includes(f) || String(n) === f))
  }, [q, onlyFav, favs])
  return (
    <Page title="Asmaul Husna" subtitle="99 nama Allah yang indah" back>
      <div className="mb-4 flex gap-2">
        <Input type="search" placeholder="Cari nama atau arti" value={q} onChange={(e) => setQ(e.target.value)} />
        <Chip active={onlyFav} onClick={() => setOnlyFav(!onlyFav)}>
          <Heart size={14} /> Favorit
        </Chip>
      </div>
      {list.length === 0 ? (
        <Empty icon={<Heart size={28} />} title={onlyFav ? 'Belum ada favorit' : 'Tidak ditemukan'} />
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {list.map(({ x: [ar, latin, arti, desc], n }) => {
            const fav = favs.includes(n)
            return (
              <Card key={n} className="flex items-start gap-3 p-3.5">
                <span className="ayah-no shrink-0">{n}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-semibold">{latin}</p>
                    <p lang="ar" dir="rtl" className="font-arab text-2xl text-accent-strong">{ar}</p>
                  </div>
                  <p className="text-sm font-medium text-gold-ink">{arti}</p>
                  <p className="mt-0.5 text-sm text-muted">{desc}</p>
                </div>
                <FavButton on={fav} onToggle={() => update((d) => void (d.fav.asma = fav ? d.fav.asma.filter((y) => y !== n) : [...d.fav.asma, n]))} />
              </Card>
            )
          })}
        </div>
      )}
      <Sumber>
        QS. al-A’raf (7): 180 (“Dan Allah memiliki Asmaul Husna, maka bermohonlah kepada-Nya dengan menyebut nama-nama itu”). Hadits 99 nama: HR. al-Bukhari no. 2736 dan Muslim no. 2677. Urutan nama mengikuti riwayat at-Tirmidzi no. 3507 yang masyhur; para ulama menjelaskan bahwa perincian daftar ini diperselisihkan keabsahannya sebagai sabda Nabi ﷺ. Arti mengikuti padanan yang lazim dalam terjemahan Kemenag RI.
      </Sumber>
    </Page>
  )
}
