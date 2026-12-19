import { Check, LocateFixed, MapPin } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { Button, Card, Input, Label, Notice, Page, Section, Select } from '../../components/ui'
import { CITIES, guessTz, TZ_OPTIONS, tzShort, type City } from '../../data/cities'
import { fold } from '../../lib/quran'
import { getCurrentPosition } from '../../services/location'
import { update, useSettings } from '../../services/store'
import { toast } from '../../services/toast'

export function applyCity(c: City) {
  update((d) => void Object.assign(d.settings, { locName: `${c.name}, ${c.prov}`, lat: c.lat, lng: c.lng, locSource: 'kota', tz: c.tz }))
}

export function LokasiPicker({ onDone }: { onDone?: () => void }) {
  const s = useSettings()
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const list = useMemo(() => {
    const f = fold(q.trim())
    return f ? CITIES.filter((c) => fold(c.name + ' ' + c.prov).includes(f)) : CITIES
  }, [q])
  const gps = async () => {
    setBusy(true)
    setErr('')
    const r = await getCurrentPosition()
    setBusy(false)
    if ('error' in r) return setErr(r.error)
    const near = [...CITIES].sort((a, b) => Math.hypot(a.lat - r.lat, a.lng - r.lng) - Math.hypot(b.lat - r.lat, b.lng - r.lng))[0]
    const close = Math.hypot(near.lat - r.lat, near.lng - r.lng) < 0.5
    update((d) => void Object.assign(d.settings, { locName: close ? `Sekitar ${near.name}` : `${r.lat.toFixed(3)}, ${r.lng.toFixed(3)}`, lat: Math.round(r.lat * 1e4) / 1e4, lng: Math.round(r.lng * 1e4) / 1e4, locSource: 'gps', tz: guessTz(r.lng, r.lat) }))
    toast('Lokasi diperbarui dari GPS')
    onDone?.()
  }
  return (
    <>
      <Button variant="primary" className="mb-2 w-full" icon={<LocateFixed size={18} />} disabled={busy} onClick={gps}>
        {busy ? 'Mencari lokasi…' : 'Gunakan lokasi saat ini (GPS)'}
      </Button>
      <p className="mb-4 text-center text-xs text-muted">Koordinat hanya disimpan di perangkat untuk menghitung jadwal dan arah kiblat.</p>
      {err && <Notice tone="warn" className="mb-4">{err}</Notice>}
      <Input type="search" placeholder="Cari kota atau provinsi" value={q} onChange={(e) => setQ(e.target.value)} className="mb-2" />
      <Card className="max-h-[50dvh] divide-y divide-line/50 overflow-y-auto p-0">
        {list.map((c) => {
          const sel = s.lat === c.lat && s.lng === c.lng
          return (
            <button key={c.name} type="button" onClick={() => { applyCity(c); toast(`Lokasi: ${c.name}`); onDone?.() }} className="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left active:bg-surface-2">
              <MapPin size={18} className="shrink-0 text-muted" />
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{c.name}</span>
                <span className="block text-xs text-muted">{c.prov} · {tzShort(c.tz)}</span>
              </span>
              {sel && <Check size={18} className="text-accent-strong" />}
            </button>
          )
        })}
        {list.length === 0 && <p className="p-4 text-sm text-muted">Kota tidak ada di daftar. Gunakan GPS atau isi koordinat manual di bawah.</p>}
      </Card>
    </>
  )
}

export default function LokasiScreen() {
  const s = useSettings()
  const nav = useNavigate()
  const [lat, setLat] = useState(s.lat?.toString() ?? '')
  const [lng, setLng] = useState(s.lng?.toString() ?? '')
  const [name, setName] = useState(s.locSource === 'manual' ? s.locName : '')
  const la = parseFloat(lat.replace(',', '.'))
  const lo = parseFloat(lng.replace(',', '.'))
  const valid = Number.isFinite(la) && Number.isFinite(lo) && Math.abs(la) <= 90 && Math.abs(lo) <= 180
  return (
    <Page title="Lokasi" subtitle={s.locName || 'Belum diatur'} back>
      <LokasiPicker onDone={() => nav(-1)} />
      <Section title="Koordinat manual" className="mt-6">
        <Card>
          <div className="grid grid-cols-2 gap-2">
            <Label label="Lintang (latitude)"><Input inputMode="decimal" value={lat} placeholder="-6.2088" onChange={(e) => setLat(e.target.value)} /></Label>
            <Label label="Bujur (longitude)"><Input inputMode="decimal" value={lng} placeholder="106.8456" onChange={(e) => setLng(e.target.value)} /></Label>
          </div>
          <Label label="Nama lokasi (opsional)"><Input value={name} maxLength={60} placeholder="Misalnya: Rumah" onChange={(e) => setName(e.target.value)} /></Label>
          <Button variant="primary" disabled={!valid} onClick={() => { update((d) => void Object.assign(d.settings, { lat: la, lng: lo, locName: name.trim() || `${la.toFixed(3)}, ${lo.toFixed(3)}`, locSource: 'manual', tz: d.settings.tz === 'auto' && lo > 94 && lo < 142 && la > -12 && la < 7 ? guessTz(lo, la) : d.settings.tz })); toast('Koordinat disimpan') }}>
            Simpan koordinat
          </Button>
        </Card>
      </Section>
      <Section title="Zona waktu">
        <Card>
          <Select value={s.tz} onChange={(v) => update((d) => void (d.settings.tz = v))} options={TZ_OPTIONS.map((o) => ({ value: o.value, label: o.label }))} />
          <p className="mt-2 text-xs text-muted">Zona waktu menentukan jam yang ditampilkan. Pilih “Ikuti perangkat” bila berada di luar Indonesia.</p>
        </Card>
      </Section>
    </Page>
  )
}
