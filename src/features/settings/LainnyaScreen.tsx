import { Bell, BookOpenText, CalendarDays, Calculator, Compass, Database, Gift, HandCoins, HandHeart, Info, Library, MapPin, NotebookPen, Settings2, Star } from 'lucide-react'
import { useNavigate } from 'react-router'
import { Card, MenuRow, Page, Section } from '../../components/ui'

export default function LainnyaScreen() {
  const nav = useNavigate()
  const groups: { title: string; rows: { to: string; title: string; sub?: string; icon: React.ReactNode }[] }[] = [
    {
      title: 'Ibadah & ilmu',
      rows: [
        { to: '/doa', title: 'Doa Harian Ramadan', sub: 'Arab, latin, arti, dan sumber', icon: <HandHeart size={20} /> },
        { to: '/panduan', title: 'Panduan Ibadah', sub: 'Tarawih, i’tikaf, zakat fitrah, dan lainnya', icon: <BookOpenText size={20} /> },
        { to: '/asmaul-husna', title: 'Asmaul Husna', icon: <Star size={20} /> },
        { to: '/artikel', title: 'Kisah & Inspirasi', icon: <Library size={20} /> },
        { to: '/kalender', title: 'Kalender Ramadan', icon: <CalendarDays size={20} /> },
        { to: '/kiblat', title: 'Kompas Kiblat', icon: <Compass size={20} /> },
      ],
    },
    {
      title: 'Catatan pribadi',
      rows: [
        { to: '/jurnal', title: 'Jurnal Ramadan', icon: <NotebookPen size={20} /> },
        { to: '/sedekah', title: 'Sedekah & Zakat', icon: <HandCoins size={20} /> },
        { to: '/zakat', title: 'Kalkulator Zakat Mal', icon: <Calculator size={20} /> },
        { to: '/fidyah', title: 'Kalkulator Fidyah', icon: <Calculator size={20} /> },
        { to: '/idulfitri', title: 'Persiapan Idulfitri', icon: <Gift size={20} /> },
      ],
    },
    {
      title: 'Pengaturan',
      rows: [
        { to: '/pengaturan/lokasi', title: 'Lokasi', icon: <MapPin size={20} /> },
        { to: '/pengaturan/pengingat', title: 'Pengingat', icon: <Bell size={20} /> },
        { to: '/pengaturan', title: 'Tampilan & preferensi', icon: <Settings2 size={20} /> },
        { to: '/pengaturan/data', title: 'Cadangan & data', icon: <Database size={20} /> },
        { to: '/tentang', title: 'Tentang, sumber & privasi', icon: <Info size={20} /> },
      ],
    },
  ]
  return (
    <Page title="Lainnya">
      {groups.map((g) => (
        <Section key={g.title} title={g.title}>
          <Card className="divide-y divide-line/50 p-0">
            {g.rows.map((r) => (
              <MenuRow key={r.to} icon={r.icon} title={r.title} sub={r.sub} onClick={() => nav(r.to)} />
            ))}
          </Card>
        </Section>
      ))}
    </Page>
  )
}
