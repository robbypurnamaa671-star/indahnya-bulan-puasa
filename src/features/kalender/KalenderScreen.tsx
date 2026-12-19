import { Bell, ChevronLeft, ChevronRight, Gift, Moon, Star, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { Button, Card, IconButton, Input, Label, Notice, Page, Section, Segmented, Sheet, TextArea, Toggle } from '../../components/ui'
import { BULAN_HIJRI, fmtHijri, ramadanDay } from '../../lib/hijri'
import { PRAYER_KEYS, PRAYER_NAMES } from '../../lib/prayer'
import { hijriOf, timesFor, useCtx } from '../../lib/schedule'
import { addDays, BULAN, diffDays, fmtDate, fmtTime, HARI, parseKey, useNow, weekday, ymdKey } from '../../lib/time'
import { ensurePermission } from '../../services/notifications'
import { update, useData } from '../../services/store'
import { toast } from '../../services/toast'
import { cx } from '../../utils/util'

export default function KalenderScreen() {
  const now = useNow(60000)
  const { s, tz, today, ramadan } = useCtx(now)
  const nav = useNavigate()
  const notes = useData((d) => d.calNotes)
  const [view, setView] = useState<'bulan' | 'daftar'>('bulan')
  const base = parseKey(ramadan && today < ramadan.start && diffDays(today, ramadan.start) < 45 ? ramadan.start : today)
  const [ym, setYm] = useState({ y: base.y, m: base.m })
  const [sel, setSel] = useState<string | null>(null)
  const move = (n: number) => setYm(({ y, m }) => ({ y: m + n > 12 ? y + 1 : m + n < 1 ? y - 1 : y, m: ((m + n + 11) % 12) + 1 }))
  const cells = useMemo(() => {
    const first = ymdKey({ y: ym.y, m: ym.m, d: 1 })
    const days = new Date(Date.UTC(ym.y, ym.m, 0)).getUTCDate()
    const pad = weekday(first)
    return [...Array(pad).fill(null), ...Array.from({ length: days }, (_, i) => ymdKey({ y: ym.y, m: ym.m, d: i + 1 }))]
  }, [ym])
  const idulIn = ramadan ? diffDays(today, ramadan.idulfitri) : 0
  const hijriRange = useMemo(() => {
    const a = hijriOf(cells.find(Boolean)!, s)
    const b = hijriOf(cells[cells.length - 1]!, s)
    return a.m === b.m ? `${BULAN_HIJRI[a.m - 1]} ${a.y} H` : `${BULAN_HIJRI[a.m - 1]} – ${BULAN_HIJRI[b.m - 1]} ${b.y} H`
  }, [cells, s])
  const isLast10 = (k: string) => ramadan && k < ramadan.idulfitri && diffDays(k, ramadan.idulfitri) <= 10 && k >= ramadan.start

  return (
    <Page title="Kalender Ramadan" back>
      {ramadan && (
        <Card className="hero hero-stars mb-4 border-0">
          {idulIn > 0 ? (
            <>
              <p className="text-xs font-semibold uppercase tracking-wider text-white/70">Menuju Idulfitri {ramadan.year} H</p>
              <p className="mt-1 text-3xl font-extrabold">{idulIn} hari lagi</p>
              <p className="text-sm text-white/75">Perkiraan 1 Syawal: {fmtDate(ramadan.idulfitri, { weekday: true })}</p>
            </>
          ) : (
            <p className="text-lg font-bold">Selamat Hari Raya Idulfitri</p>
          )}
          <p className="mt-2 text-xs text-white/65">Ramadan: {fmtDate(ramadan.start, { short: true })} – {fmtDate(addDays(ramadan.idulfitri, -1), { short: true })} ({ramadan.days} hari{ramadan.manual ? ', diatur manual' : ', perkiraan'})</p>
        </Card>
      )}
      <Notice tone="warn" className="mb-4 text-xs">
        Tanggal Hijriah dihitung dengan kalender Umm al-Qura{s.hijriOffset ? ` (disesuaikan ${s.hijriOffset > 0 ? '+' : ''}${s.hijriOffset} hari)` : ''} dan bukan keputusan resmi. Penetapan awal Ramadan dan Idulfitri di Indonesia mengikuti sidang isbat pemerintah.{' '}
        <button type="button" className="font-semibold underline" onClick={() => nav('/pengaturan/kalender')}>Sesuaikan tanggal</button>
      </Notice>

      <Segmented className="mb-4" value={view} onChange={setView} options={[{ value: 'bulan', label: 'Bulanan' }, { value: 'daftar', label: 'Daftar Ramadan' }]} />

      {view === 'bulan' ? (
        <>
          <div className="mb-2 flex items-center">
            <IconButton label="Bulan sebelumnya" onClick={() => move(-1)}><ChevronLeft size={22} /></IconButton>
            <div className="flex-1 text-center">
              <p className="font-semibold">{BULAN[ym.m - 1]} {ym.y}</p>
              <p className="text-xs text-muted">{hijriRange}</p>
            </div>
            <IconButton label="Bulan berikutnya" onClick={() => move(1)}><ChevronRight size={22} /></IconButton>
          </div>
          <Card className="p-2">
            <div className="mb-1 grid grid-cols-7 text-center text-[0.7rem] font-semibold text-muted">
              {HARI.map((d, i) => <span key={d} className={cx(i === 5 && 'text-accent-strong')}>{d.slice(0, 3)}</span>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {cells.map((k, i) => {
                if (!k) return <span key={'p' + i} />
                const h = hijriOf(k, s)
                const rd = ramadanDay(k, ramadan)
                const idul = ramadan?.idulfitri === k
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setSel(k)}
                    className={cx(
                      'relative flex min-h-[3.6rem] flex-col items-center justify-center rounded-xl px-0.5 py-1 text-center',
                      rd ? (isLast10(k) ? 'bg-gold-soft' : 'bg-accent-soft') : '',
                      idul && 'bg-gold text-[#1d1606]',
                      k === today && 'ring-2 ring-accent',
                    )}
                  >
                    <span className={cx('text-sm font-semibold', weekday(k) === 5 && !idul && 'text-accent-strong')}>{parseKey(k).d}</span>
                    <span className="text-[0.6rem] leading-tight text-muted">{rd ? `R${rd}` : idul ? '1 Syawal' : h.d === 1 ? BULAN_HIJRI[h.m - 1].slice(0, 6) : h.d}</span>
                    {notes[k] && <span className={cx('absolute right-1 top-1 h-1.5 w-1.5 rounded-full', notes[k].special ? 'bg-gold' : 'bg-accent')} />}
                  </button>
                )
              })}
            </div>
          </Card>
          <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted">
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-accent-soft" /> Ramadan</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-gold-soft" /> 10 malam terakhir</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-gold" /> Idulfitri</span>
            <span className="flex items-center gap-1.5"><span className="font-semibold text-accent-strong">Jum</span> Jumat</span>
          </div>
        </>
      ) : ramadan ? (
        <Card className="divide-y divide-line/60 p-0">
          {Array.from({ length: ramadan.days + 1 }, (_, i) => addDays(ramadan.start, i)).map((k, i) => {
            const t = timesFor(k, s)
            const idul = k === ramadan.idulfitri
            return (
              <button key={k} type="button" onClick={() => setSel(k)} className={cx('flex w-full items-center gap-3 px-4 py-3 text-left active:bg-surface-2', k === today && 'bg-accent-soft', isLast10(k) && k !== today && 'bg-gold-soft/40')}>
                <span className={cx('flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl text-xs font-bold', idul ? 'bg-gold text-[#1d1606]' : 'bg-surface-2')}>
                  {idul ? <Gift size={18} /> : <><span className="text-[0.6rem] font-medium text-muted">Hari</span>{i + 1}</>}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{fmtDate(k, { weekday: true })}</span>
                  <span className="block text-xs text-muted">{idul ? 'Idulfitri (perkiraan)' : fmtHijri(hijriOf(k, s))}{weekday(k) === 5 ? ' · Jumat' : ''}{isLast10(k) ? ' · 10 malam terakhir' : ''}</span>
                  {notes[k] && <span className="block truncate text-xs text-accent-strong">{notes[k].text}</span>}
                </span>
                {t && !idul && (
                  <span className="text-right text-xs tabular-nums">
                    <span className="block text-gold-ink">Imsak {fmtTime(t.imsak, tz)}</span>
                    <span className="block font-semibold text-accent-strong">Buka {fmtTime(t.maghrib, tz)}</span>
                  </span>
                )}
              </button>
            )
          })}
        </Card>
      ) : null}

      <DaySheet k={sel} onClose={() => setSel(null)} />
    </Page>
  )
}

function DaySheet({ k, onClose }: { k: string | null; onClose: () => void }) {
  const now = useNow(60000)
  const { s, tz, ramadan } = useCtx(now)
  const note = useData((d) => (k ? d.calNotes[k] : undefined))
  const [text, setText] = useState('')
  const [special, setSpecial] = useState(false)
  const [remind, setRemind] = useState(false)
  const [time, setTime] = useState('08:00')
  const [lastK, setLastK] = useState<string | null>(null)
  if (k !== lastK) {
    setLastK(k)
    setText(note?.text ?? '')
    setSpecial(note?.special ?? false)
    setRemind(!!note?.time)
    setTime(note?.time ?? '08:00')
  }
  if (!k) return null
  const t = timesFor(k, s)
  const rd = ramadanDay(k, ramadan)
  const save = async () => {
    if (remind) await ensurePermission()
    update((d) => {
      if (text.trim()) d.calNotes[k] = { text: text.trim().slice(0, 500), special, ...(remind ? { time } : {}) }
      else delete d.calNotes[k]
    })
    toast(text.trim() ? 'Catatan disimpan' : 'Catatan dihapus')
    onClose()
  }
  return (
    <Sheet
      open={!!k}
      onClose={onClose}
      title={fmtDate(k, { weekday: true })}
      footer={
        <>
          {note && <Button variant="danger" icon={<Trash2 size={17} />} onClick={() => { update((d) => void delete d.calNotes[k]); onClose() }}>Hapus</Button>}
          <Button variant="primary" className="flex-1" onClick={save}>Simpan</Button>
        </>
      }
    >
      <p className="text-sm text-muted">
        {fmtHijri(hijriOf(k, s))}
        {rd ? ` · Ramadan hari ke-${rd}` : ''}
        {ramadan?.idulfitri === k ? ' · Idulfitri (perkiraan)' : ''}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {weekday(k) === 5 && <span className="flex items-center gap-1 rounded-md bg-accent-soft px-2 py-1 text-xs font-semibold text-accent-strong"><Star size={13} /> Hari Jumat</span>}
        {ramadan && rd > ramadan.days - 10 && <span className="flex items-center gap-1 rounded-md bg-gold-soft px-2 py-1 text-xs font-semibold text-gold-ink"><Moon size={13} /> Sepuluh malam terakhir</span>}
      </div>
      {t && (
        <div className="mt-3 grid grid-cols-4 gap-1.5 rounded-2xl bg-surface-2/60 p-2 text-center">
          {PRAYER_KEYS.map((p) => (
            <div key={p} className="py-1">
              <p className="text-[0.65rem] text-muted">{PRAYER_NAMES[p]}</p>
              <p className="text-sm font-semibold tabular-nums">{fmtTime(t[p], tz)}</p>
            </div>
          ))}
        </div>
      )}
      <Section title="Catatan harian" className="mt-4">
        <TextArea rows={3} value={text} maxLength={500} placeholder="Rencana, kegiatan, atau catatan hari ini" onChange={(e) => setText(e.target.value)} />
        <Toggle label="Tandai sebagai hari spesial" checked={special} onChange={setSpecial} />
        <Toggle label="Ingatkan saya" hint="Notifikasi lokal pada hari tersebut" checked={remind} onChange={setRemind} />
        {remind && (
          <Label label="Jam pengingat">
            <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </Label>
        )}
        {remind && <p className="flex items-center gap-1 text-xs text-muted"><Bell size={12} /> Pengingat dijadwalkan saat hari tersebut sudah dalam 7 hari ke depan.</p>}
      </Section>
    </Sheet>
  )
}
