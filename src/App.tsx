import { App as CapApp } from '@capacitor/app'
import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core'
import { Keyboard } from '@capacitor/keyboard'
import { BookOpen, Clock, House, LayoutGrid, Sparkles } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { HashRouter, Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router'
import { ConfirmHost, Toasts } from './components/ui'
import Onboarding from './features/onboarding/Onboarding'
import Home from './features/home/HomeScreen'
import { popBackHandler } from './services/back'
import { syncReminders } from './services/notifications'
import { getData, useData, useSettings, useStorageError } from './services/store'
import { syncWidget } from './services/widget'
import { cx } from './utils/util'

const loaders = {
  Jadwal: () => import('./features/jadwal/JadwalScreen'),
  Imsakiyah: () => import('./features/jadwal/ImsakiyahScreen'),
  Quran: () => import('./features/quran/QuranScreen'),
  Reader: () => import('./features/quran/ReaderScreen'),
  QuranSearch: () => import('./features/quran/SearchScreen'),
  QuranMarks: () => import('./features/quran/MarksScreen'),
  Ibadah: () => import('./features/ibadah/IbadahScreen'),
  HabitCalendar: () => import('./features/ibadah/HabitCalendarScreen'),
  HabitManage: () => import('./features/ibadah/HabitManageScreen'),
  Khatam: () => import('./features/khatam/KhatamScreen'),
  Dzikir: () => import('./features/dzikir/DzikirScreen'),
  DzikirSet: () => import('./features/dzikir/DzikirSetScreen'),
  DzikirStats: () => import('./features/dzikir/DzikirStatsScreen'),
  Kalender: () => import('./features/kalender/KalenderScreen'),
  Jurnal: () => import('./features/jurnal/JurnalScreen'),
  JurnalEditor: () => import('./features/jurnal/JurnalEditor'),
  JurnalView: () => import('./features/jurnal/JurnalView'),
  Sedekah: () => import('./features/sedekah/SedekahScreen'),
  Zakat: () => import('./features/sedekah/ZakatScreen'),
  Fidyah: () => import('./features/sedekah/FidyahScreen'),
  Idul: () => import('./features/idulfitri/IdulfitriScreen'),
  DoaList: () => import('./features/konten/DoaScreen'),
  PanduanList: () => import('./features/konten/PanduanScreen'),
  PanduanView: () => import('./features/konten/PanduanView'),
  Asma: () => import('./features/konten/AsmaulHusnaScreen'),
  ArtikelList: () => import('./features/konten/ArtikelScreen'),
  ArtikelView: () => import('./features/konten/ArtikelView'),
  Kiblat: () => import('./features/kiblat/KiblatScreen'),
  Lainnya: () => import('./features/settings/LainnyaScreen'),
  Settings: () => import('./features/settings/SettingsScreen'),
  Lokasi: () => import('./features/settings/LokasiScreen'),
  JadwalSettings: () => import('./features/settings/JadwalSettingsScreen'),
  KalenderSettings: () => import('./features/settings/KalenderSettingsScreen'),
  Pengingat: () => import('./features/settings/PengingatScreen'),
  Data: () => import('./features/settings/DataScreen'),
  Tentang: () => import('./features/settings/TentangScreen'),
}
const L = Object.fromEntries(Object.entries(loaders).map(([k, v]) => [k, lazy(v)])) as unknown as { [K in keyof typeof loaders]: React.LazyExoticComponent<React.ComponentType> }

const TABS = [
  { to: '/', label: 'Beranda', icon: House, match: (p: string) => p === '/' },
  { to: '/jadwal', label: 'Jadwal', icon: Clock, match: (p: string) => p.startsWith('/jadwal') || p.startsWith('/kalender') || p.startsWith('/kiblat') },
  { to: '/quran', label: 'Al-Qur’an', icon: BookOpen, match: (p: string) => p.startsWith('/quran') || p.startsWith('/khatam') },
  { to: '/ibadah', label: 'Ibadah', icon: Sparkles, match: (p: string) => p.startsWith('/ibadah') || p.startsWith('/dzikir') || p.startsWith('/jurnal') },
  { to: '/lainnya', label: 'Lainnya', icon: LayoutGrid, match: (p: string) => !['/', '/jadwal', '/quran', '/khatam', '/ibadah', '/dzikir', '/jurnal', '/kalender', '/kiblat'].some((x) => (x === '/' ? p === '/' : p.startsWith(x))) },
]
const ROOTS = new Set(TABS.map((t) => t.to))
const FULLSCREEN = [/^\/quran\/\d+/, /^\/dzikir\/tasbih/, /^\/jurnal\/baru/, /^\/jurnal\/[^/]+\/edit/]

function useAppearance() {
  const { theme, fontSize } = useSettings()
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && mq.matches)
      document.documentElement.classList.toggle('dark', dark)
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0b1519' : '#f7f3ea')
      if (Capacitor.isNativePlatform()) SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => {})
    }
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [theme])
  useEffect(() => {
    const root = document.documentElement
    for (const s of ['small', 'large']) root.classList.toggle(`fs-${s}`, fontSize === s)
  }, [fontSize])
}

function useAndroidBack() {
  const nav = useNavigate()
  const loc = useLocation()
  const path = useRef(loc.pathname)
  useEffect(() => {
    path.current = loc.pathname
  }, [loc.pathname])
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return
    const sub = CapApp.addListener('backButton', ({ canGoBack }) => {
      if (popBackHandler()) return
      if (window.dispatchEvent(new CustomEvent('app-back', { cancelable: true })) === false) return
      const p = path.current
      if (p === '/') CapApp.exitApp()
      else if (ROOTS.has(p) || !canGoBack) nav('/', { replace: true })
      else nav(-1)
    })
    return () => {
      sub.then((s) => s.remove())
    }
  }, [nav])
}

function useKeyboardOpen() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return
    const a = Keyboard.addListener('keyboardWillShow', () => setOpen(true))
    const b = Keyboard.addListener('keyboardWillHide', () => setOpen(false))
    return () => {
      a.then((h) => h.remove())
      b.then((h) => h.remove())
    }
  }, [])
  return open
}

/** Keep reminders and the widget in step with settings, and refresh them on resume. */
function useBackgroundSync() {
  const settings = useSettings()
  const reminders = useData((d) => d.reminders)
  const calNotes = useData((d) => d.calNotes)
  useEffect(() => {
    const t = setTimeout(() => {
      const d = getData()
      syncReminders(d)
      syncWidget(d)
    }, 600)
    return () => clearTimeout(t)
  }, [settings, reminders, calNotes])
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return
    const sub = CapApp.addListener('appStateChange', ({ isActive }) => {
      if (isActive) {
        const d = getData()
        syncReminders(d)
        syncWidget(d)
      }
    })
    return () => {
      sub.then((h) => h.remove())
    }
  }, [])
}

function BottomNav({ hidden }: { hidden: boolean }) {
  const { pathname } = useLocation()
  if (hidden || FULLSCREEN.some((r) => r.test(pathname))) return null
  return (
    <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line/70 bg-bg/95 backdrop-blur" aria-label="Navigasi utama">
      <div className="mx-auto flex max-w-3xl">
        {TABS.map(({ to, label, icon: Icon, match }) => {
          const active = match(pathname)
          return (
            <Link
              key={to}
              to={to}
              replace={ROOTS.has(pathname)}
              aria-current={active ? 'page' : undefined}
              className={cx('flex min-h-16 min-w-0 flex-1 flex-col items-center justify-center gap-1 py-1 text-[0.6875rem] font-semibold', active ? 'text-accent-strong' : 'text-muted')}
            >
              <span className={cx('flex h-8 w-14 items-center justify-center rounded-full transition', active && 'bg-accent-soft')}>
                <Icon size={20} strokeWidth={active ? 2.2 : 1.8} />
              </span>
              <span className="max-w-full truncate px-0.5">{label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

function Shell() {
  const onboarded = useData((d) => d.onboarded)
  useAppearance()
  useAndroidBack()
  useBackgroundSync()
  const kb = useKeyboardOpen()
  const storageError = useStorageError()
  const loc = useLocation()
  useEffect(() => {
    const t = setTimeout(() => Object.values(loaders).forEach((l) => l().catch(() => {})), 1500)
    return () => clearTimeout(t)
  }, [])
  useEffect(() => {
    if (!loc.pathname.startsWith('/quran/')) window.scrollTo(0, 0)
  }, [loc.pathname])
  return (
    <div className="px-safe min-h-full">
      {storageError && (
        <div role="alert" className="pt-safe fixed inset-x-0 top-0 z-40 bg-danger px-4 py-2 text-center text-sm text-white">
          Gagal menyimpan ke memori perangkat. Kosongkan sebagian ruang penyimpanan, lalu buat cadangan di Pengaturan.
        </div>
      )}
      <Suspense fallback={<div className="p-8 text-center text-muted">Memuat…</div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/jadwal" element={<L.Jadwal />} />
          <Route path="/jadwal/imsakiyah" element={<L.Imsakiyah />} />
          <Route path="/quran" element={<L.Quran />} />
          <Route path="/quran/cari" element={<L.QuranSearch />} />
          <Route path="/quran/penanda" element={<L.QuranMarks />} />
          <Route path="/quran/:s" element={<L.Reader />} />
          <Route path="/khatam" element={<L.Khatam />} />
          <Route path="/ibadah" element={<L.Ibadah />} />
          <Route path="/ibadah/kalender" element={<L.HabitCalendar />} />
          <Route path="/ibadah/atur" element={<L.HabitManage />} />
          <Route path="/dzikir" element={<L.Dzikir />} />
          <Route path="/dzikir/tasbih/:id" element={<L.Dzikir />} />
          <Route path="/dzikir/set/:waktu" element={<L.DzikirSet />} />
          <Route path="/dzikir/statistik" element={<L.DzikirStats />} />
          <Route path="/kalender" element={<L.Kalender />} />
          <Route path="/jurnal" element={<L.Jurnal />} />
          <Route path="/jurnal/baru" element={<L.JurnalEditor />} />
          <Route path="/jurnal/:id" element={<L.JurnalView />} />
          <Route path="/jurnal/:id/edit" element={<L.JurnalEditor />} />
          <Route path="/sedekah" element={<L.Sedekah />} />
          <Route path="/zakat" element={<L.Zakat />} />
          <Route path="/fidyah" element={<L.Fidyah />} />
          <Route path="/idulfitri" element={<L.Idul />} />
          <Route path="/doa" element={<L.DoaList />} />
          <Route path="/panduan" element={<L.PanduanList />} />
          <Route path="/panduan/:id" element={<L.PanduanView />} />
          <Route path="/asmaul-husna" element={<L.Asma />} />
          <Route path="/artikel" element={<L.ArtikelList />} />
          <Route path="/artikel/:id" element={<L.ArtikelView />} />
          <Route path="/kiblat" element={<L.Kiblat />} />
          <Route path="/lainnya" element={<L.Lainnya />} />
          <Route path="/pengaturan" element={<L.Settings />} />
          <Route path="/pengaturan/lokasi" element={<L.Lokasi />} />
          <Route path="/pengaturan/jadwal" element={<L.JadwalSettings />} />
          <Route path="/pengaturan/kalender" element={<L.KalenderSettings />} />
          <Route path="/pengaturan/pengingat" element={<L.Pengingat />} />
          <Route path="/pengaturan/data" element={<L.Data />} />
          <Route path="/tentang" element={<L.Tentang />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <BottomNav hidden={kb} />
      <ConfirmHost />
      <Toasts />
      {!onboarded && <Onboarding />}
    </div>
  )
}

export default function App() {
  return (
    <HashRouter>
      <Shell />
    </HashRouter>
  )
}
