import { AlertTriangle, Compass, Info } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { NeedLocation } from '../../components/common'
import { Button, Card, Notice, Page, Section } from '../../components/ui'
import { distanceToKaaba, qiblaBearing } from '../../lib/prayer'
import { useSettings } from '../../services/store'
import { cx } from '../../utils/util'

type SensorState = 'waiting' | 'ok' | 'none' | 'relative'

function useHeading() {
  const [heading, setHeading] = useState<number | null>(null)
  const [state, setState] = useState<SensorState>('waiting')
  const [accuracy, setAccuracy] = useState<number | null>(null)
  const smooth = useRef<number | null>(null)
  useEffect(() => {
    let got = false
    const onAbs = (e: DeviceOrientationEvent & { webkitCompassHeading?: number; webkitCompassAccuracy?: number }) => {
      let h: number | null = null
      if (typeof e.webkitCompassHeading === 'number') {
        h = e.webkitCompassHeading
        setAccuracy(e.webkitCompassAccuracy ?? null)
      } else if (e.absolute && typeof e.alpha === 'number') {
        // alpha grows counter-clockwise from north; adjust for screen rotation
        const screenAngle = (screen.orientation?.angle ?? 0) as number
        h = (360 - e.alpha + screenAngle) % 360
      }
      if (h === null) return
      got = true
      // low-pass filter on the circle
      const prev = smooth.current
      if (prev === null) smooth.current = h
      else {
        let d = h - prev
        if (d > 180) d -= 360
        if (d < -180) d += 360
        smooth.current = (prev + d * 0.25 + 360) % 360
      }
      setHeading(smooth.current)
      setState('ok')
    }
    const onRel = (e: DeviceOrientationEvent) => {
      if (!got && typeof e.alpha === 'number' && !e.absolute) setState((s) => (s === 'waiting' ? 'relative' : s))
    }
    window.addEventListener('deviceorientationabsolute', onAbs as EventListener)
    window.addEventListener('deviceorientation', onAbs as EventListener)
    window.addEventListener('deviceorientation', onRel)
    const t = setTimeout(() => !got && setState((s) => (s === 'waiting' ? 'none' : s)), 2500)
    return () => {
      clearTimeout(t)
      window.removeEventListener('deviceorientationabsolute', onAbs as EventListener)
      window.removeEventListener('deviceorientation', onAbs as EventListener)
      window.removeEventListener('deviceorientation', onRel)
    }
  }, [])
  return { heading, state, accuracy }
}

export default function KiblatScreen() {
  const s = useSettings()
  const { heading, state } = useHeading()
  if (s.lat === null || s.lng === null)
    return (
      <Page title="Arah Kiblat" back>
        <NeedLocation text="Arah kiblat dihitung dari koordinat lokasi Anda." />
      </Page>
    )
  const bearing = qiblaBearing(s.lat, s.lng)
  const dist = distanceToKaaba(s.lat, s.lng)
  const rel = heading === null ? null : (bearing - heading + 360) % 360
  const diff = rel === null ? null : rel > 180 ? rel - 360 : rel
  const aligned = diff !== null && Math.abs(diff) <= 4
  const dial = heading ?? 0
  return (
    <Page title="Arah Kiblat" subtitle={s.locName} back>
      <Card className="mb-4 text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">Sudut arah kiblat</p>
        <p className="text-4xl font-extrabold tabular-nums text-accent-strong">{bearing.toFixed(1).replace('.', ',')}°</p>
        <p className="text-sm text-muted">dari arah utara sejati, searah jarum jam · ±{Math.round(dist).toLocaleString('id-ID')} km ke Ka’bah</p>
      </Card>

      <div className="relative mx-auto my-6 aspect-square w-full max-w-[19rem]">
        <div className={cx('absolute inset-0 rounded-full border-[10px] transition-colors', aligned ? 'border-good/60' : 'border-surface-2')} />
        <div className="absolute inset-[10px] rounded-full bg-surface" style={{ transform: `rotate(${-dial}deg)`, transition: 'transform .15s linear' }}>
          <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full" aria-hidden>
            {Array.from({ length: 72 }, (_, i) => {
              const big = i % 18 === 0
              const mid = i % 2 === 0
              return <line key={i} x1="100" y1={4} x2="100" y2={big ? 16 : mid ? 11 : 8} stroke={big ? 'var(--c-ink)' : 'var(--c-muted)'} strokeWidth={big ? 2 : 1} transform={`rotate(${i * 5} 100 100)`} />
            })}
            {['U', 'T', 'S', 'B'].map((l, i) => {
              const a = (i * 90 * Math.PI) / 180
              return (
                <text key={l} x={100 + Math.sin(a) * 74} y={100 - Math.cos(a) * 74} textAnchor="middle" dominantBaseline="central" fontSize="14" fontWeight="700" fill={l === 'U' ? 'var(--c-danger)' : 'var(--c-muted)'} transform={`rotate(${dial} ${100 + Math.sin(a) * 74} ${100 - Math.cos(a) * 74})`}>
                  {l}
                </text>
              )
            })}
          </svg>
          {/* qibla needle */}
          <div className="absolute left-1/2 top-1/2 h-[46%] w-0" style={{ transform: `translate(-50%,-100%) rotate(${bearing}deg)`, transformOrigin: '50% 100%' }}>
            <div className="absolute -left-[3px] top-6 h-[calc(100%-1.5rem)] w-[6px] rounded-full bg-gold" />
            <div className="absolute -left-5 -top-1 flex h-10 w-10 items-center justify-center rounded-xl bg-ink text-bg shadow-lg" style={{ transform: `rotate(${-bearing + dial}deg)` }} aria-hidden>
              <svg viewBox="0 0 24 24" width="22" height="22"><rect x="5" y="6" width="14" height="13" rx="1" fill="currentColor" /><rect x="5" y="9" width="14" height="2" fill="#c99a3d" /></svg>
            </div>
          </div>
        </div>
        <div className="absolute left-1/2 top-[-6px] h-0 w-0 -translate-x-1/2 border-x-[9px] border-t-[14px] border-x-transparent border-t-accent" aria-hidden />
        <div className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent" />
      </div>

      {state === 'ok' && diff !== null && (
        <p className={cx('mb-4 text-center text-lg font-semibold', aligned ? 'text-good' : '')} aria-live="polite">
          {aligned ? 'Bagian atas ponsel menghadap kiblat' : diff > 0 ? `Putar ke kanan ${Math.round(diff)}°` : `Putar ke kiri ${Math.round(-diff)}°`}
        </p>
      )}
      {state === 'waiting' && <p className="mb-4 text-center text-sm text-muted">Menunggu sensor kompas…</p>}
      {(state === 'none' || state === 'relative') && (
        <Notice tone="warn" icon={<AlertTriangle size={18} />} title="Sensor kompas tidak tersedia" className="mb-4">
          Perangkat ini tidak memberikan data magnetometer atau orientasi absolut, sehingga kompas tidak dapat diputar otomatis. Gunakan sudut {bearing.toFixed(1).replace('.', ',')}° dari utara dengan kompas fisik atau patokan arah lain.
        </Notice>
      )}

      <Section title="Panduan penggunaan">
        <Card>
          <ul className="space-y-2 text-sm leading-relaxed">
            <li className="flex gap-2"><Compass size={17} className="mt-0.5 shrink-0 text-accent-strong" /> Letakkan ponsel mendatar (layar menghadap ke atas), jauh dari benda logam, magnet, speaker, atau perangkat elektronik.</li>
            <li className="flex gap-2"><Compass size={17} className="mt-0.5 shrink-0 text-accent-strong" /> Putar badan perlahan sampai ikon Ka’bah berada tepat di penanda atas dan lingkaran berubah hijau.</li>
            <li className="flex gap-2"><Info size={17} className="mt-0.5 shrink-0 text-accent-strong" /> Kalibrasi: jika arah terasa melompat, gerakkan ponsel membentuk angka 8 di udara beberapa kali.</li>
          </ul>
        </Card>
      </Section>
      <Notice tone="info" className="text-xs">
        Sensor ponsel dapat meleset beberapa derajat, terutama di dalam bangunan. Gunakan hasil ini sebagai perkiraan; untuk masjid atau mushala, rujuk pengukuran arah kiblat oleh Kemenag atau ahli falak setempat. Sudut dihitung dari koordinat yang tersimpan, bukan dari internet.
      </Notice>
      {state !== 'ok' && <Button variant="ghost" className="mt-3 w-full" onClick={() => location.reload()}>Coba lagi</Button>}
    </Page>
  )
}
