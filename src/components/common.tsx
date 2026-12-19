import { Copy, Heart, MapPin } from 'lucide-react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { useAyat, SURAH } from '../lib/quran'
import { copyText } from '../services/share'
import { useSettings } from '../services/store'
import { toast } from '../services/toast'
import { cx } from '../utils/util'
import { Button, Card, IconButton, Notice } from './ui'

export function Arab({ children, size, className, quran = true }: { children: ReactNode; size?: number; className?: string; quran?: boolean }) {
  const s = useSettings()
  return (
    <p lang="ar" dir="rtl" className={cx(quran ? 'arab' : 'arab-doa', 'text-ink', className)} style={{ fontSize: size ?? s.arabSize }}>
      {children}
    </p>
  )
}

/** Qur'anic verses read from the bundled mushaf. */
export function AyatText({ s, a, to, showRef = true, compact }: { s: number; a: number; to?: number; showRef?: boolean; compact?: boolean }) {
  const { list, error } = useAyat(s, a, to ?? a)
  const st = useSettings()
  if (error) return <p className="text-sm text-danger">Teks ayat tidak dapat dimuat.</p>
  if (!list) return <div className="h-16 animate-pulse rounded-xl bg-surface-2" />
  const sur = SURAH[s - 1]
  return (
    <div>
      <Arab size={compact ? Math.min(st.arabSize, 26) : undefined}>{list.map((v) => v.ar + ' ۝' + toAr(v.n) + ' ').join('')}</Arab>
      <p className="mt-2 leading-relaxed text-ink/90" style={{ fontSize: compact ? Math.min(st.terjemahSize, 15) : st.terjemahSize }}>
        {list.map((v) => (list.length > 1 ? `(${v.n}) ` : '') + v.id).join(' ')}
      </p>
      {showRef && (
        <p className="mt-1.5 text-xs font-medium text-muted">
          QS. {sur.latin} ({s}): {a}
          {to && to !== a ? `–${to}` : ''}
        </p>
      )}
    </div>
  )
}

const toAr = (n: number) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)])

export function CopyButton({ text, label = 'Salin' }: { text: string; label?: string }) {
  return (
    <Button
      size="sm"
      variant="ghost"
      icon={<Copy size={16} />}
      onClick={async () => {
        const ok = await copyText(text)
        toast(ok ? 'Teks disalin' : 'Gagal menyalin', ok ? 'ok' : 'error')
      }}
    >
      {label}
    </Button>
  )
}

export function FavButton({ on, onToggle, label = 'Favorit' }: { on: boolean; onToggle: () => void; label?: string }) {
  return (
    <IconButton label={on ? `Hapus dari ${label.toLowerCase()}` : `Tambah ke ${label.toLowerCase()}`} onClick={onToggle} aria-pressed={on}>
      <Heart size={20} className={cx(on ? 'fill-danger text-danger' : 'text-muted')} />
    </IconButton>
  )
}

export function NeedLocation({ text = 'Atur lokasi agar jadwal shalat dan imsakiyah dapat dihitung di perangkat.' }: { text?: string }) {
  const nav = useNavigate()
  return (
    <Card>
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gold-soft text-gold-ink">
          <MapPin size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">Lokasi belum diatur</p>
          <p className="mt-0.5 text-sm text-muted">{text}</p>
          <Button variant="primary" size="sm" className="mt-3" onClick={() => nav('/pengaturan/lokasi')}>
            Atur lokasi
          </Button>
        </div>
      </div>
    </Card>
  )
}

export function Sumber({ children, title = 'Sumber' }: { children: ReactNode; title?: string }) {
  return (
    <div className="mt-3 rounded-2xl bg-surface-2/70 px-3.5 py-3 text-xs leading-relaxed text-muted">
      <span className="font-semibold text-ink/80">{title}: </span>
      {children}
    </div>
  )
}

export function Disclaimer({ children }: { children: ReactNode }) {
  return (
    <Notice tone="info" className="text-xs">
      {children}
    </Notice>
  )
}

export function Crescent({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden>
      <path d="M20.5 4.2A12 12 0 1 0 27.8 21 9.6 9.6 0 1 1 20.5 4.2Z" fill="currentColor" />
      <path d="m24.5 7.5.9 2 2.1.3-1.5 1.5.4 2.1-1.9-1-1.9 1 .4-2.1-1.5-1.5 2.1-.3Z" fill="currentColor" opacity=".9" />
    </svg>
  )
}

export function Lantern({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size * 1.5} viewBox="0 0 40 60" className={className} aria-hidden>
      <path d="M20 0v6" stroke="currentColor" strokeWidth="1.5" />
      <path d="M13 8h14l-2 4H15Z" fill="currentColor" />
      <path d="M12 12h16c3 6 3 22 0 30H12c-3-8-3-24 0-30Z" fill="currentColor" opacity=".25" stroke="currentColor" strokeWidth="1.5" />
      <path d="M20 14c-3 6-3 20 0 26M20 14c3 6 3 20 0 26" stroke="currentColor" strokeWidth="1" opacity=".7" fill="none" />
      <ellipse cx="20" cy="28" rx="3.5" ry="5" fill="currentColor" opacity=".8" />
      <path d="M14 42h12l-2 5h-8Z" fill="currentColor" />
      <path d="M20 47v6" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

export function PctRing({ pct, size = 64, stroke = 7, children, className }: { pct: number; size?: number; stroke?: number; children?: ReactNode; className?: string }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div className={cx('relative shrink-0', className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--c-surface-2)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--c-accent)" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, Math.max(0, pct / 100)))} className="bar-fill" style={{ transition: 'stroke-dashoffset .5s' }} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-center">{children}</div>
    </div>
  )
}

export const rupiah = (n: number) => 'Rp' + Math.round(n).toLocaleString('id-ID')
/** Parse "1.250.000" or "1250000,50" into a number (Indonesian formatting). */
export function parseRupiah(s: string): number {
  const clean = s.replace(/[^\d,]/g, '').replace(',', '.')
  const n = parseFloat(clean)
  return Number.isFinite(n) ? n : 0
}
