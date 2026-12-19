import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Crescent, Lantern } from '../../components/common'
import { Button } from '../../components/ui'
import { update, useSettings } from '../../services/store'
import { LokasiPicker } from '../settings/LokasiScreen'

export default function Onboarding() {
  const [step, setStep] = useState(0)
  const s = useSettings()
  const finish = () => update((d) => void (d.onboarded = true))
  return (
    <div className="fixed inset-0 z-[55] overflow-y-auto bg-bg" role="dialog" aria-modal="true" aria-label="Selamat datang">
      {step === 0 && (
        <div className="hero hero-stars pt-safe flex min-h-full flex-col px-6 pb-[calc(2rem+var(--sab))]">
          <div className="mx-auto flex w-full max-w-md flex-1 flex-col">
            <div className="flex justify-between pt-6">
              <Lantern size={34} className="text-gold" />
              <Lantern size={26} className="mt-6 text-gold/70" />
            </div>
            <div className="flex flex-1 flex-col justify-center">
              <Crescent size={56} className="text-gold" />
              <h1 className="mt-5 text-4xl font-extrabold leading-tight">Indahnya<br />Bulan Puasa</h1>
              <p className="mt-4 text-lg text-white/85">Teman digital Anda dari awal Ramadan hingga Idulfitri.</p>
              <p className="mt-6 border-l-2 border-gold pl-4 text-sm italic text-white/75">“Jadikan setiap hari Ramadan lebih bermakna, setiap ibadah lebih terarah, dan setiap kebaikan lebih dekat kepada Allah.”</p>
              <ul className="mt-8 space-y-2 text-sm text-white/85">
                <li>• Jadwal imsakiyah & shalat, dihitung di ponsel</li>
                <li>• Al-Qur’an 30 juz dengan terjemah Kemenag</li>
                <li>• Doa, dzikir, catatan ibadah, dan jurnal</li>
                <li>• Bekerja tanpa internet; data tetap di perangkat</li>
              </ul>
            </div>
            <Button size="lg" className="mt-8 w-full bg-gold text-[#1d1606]" onClick={() => setStep(1)}>
              Mulai <ArrowRight size={18} />
            </Button>
          </div>
        </div>
      )}
      {step === 1 && (
        <div className="pt-safe mx-auto max-w-md px-5 pb-[calc(2rem+var(--sab))]">
          <h2 className="mt-8 text-2xl font-bold">Di mana Anda berada?</h2>
          <p className="mt-1 mb-5 text-muted">Lokasi dipakai untuk menghitung jadwal imsak, berbuka, shalat, dan arah kiblat. Lokasi tidak pernah dikirim ke mana pun.</p>
          <LokasiPicker onDone={() => setStep(2)} />
          <Button variant="ghost" className="mt-4 w-full" onClick={() => setStep(2)}>Lewati, atur nanti</Button>
        </div>
      )}
      {step === 2 && (
        <div className="pt-safe mx-auto flex min-h-full max-w-md flex-col px-5 pb-[calc(2rem+var(--sab))]">
          <div className="flex flex-1 flex-col justify-center">
            <h2 className="text-2xl font-bold">Siap menyambut Ramadan</h2>
            <p className="mt-2 text-muted">{s.locName ? `Jadwal dihitung untuk ${s.locName} dengan metode Kementerian Agama RI. Anda dapat mengubahnya kapan saja di menu Jadwal.` : 'Anda dapat mengatur lokasi nanti dari menu Jadwal.'}</p>
            <div className="mt-6 rounded-3xl border border-line bg-surface p-4 text-sm leading-relaxed text-muted">
              Tanggal awal Ramadan dan Idulfitri di aplikasi adalah perkiraan kalender. Penetapan resmi mengikuti sidang isbat pemerintah; Anda bisa menyesuaikannya di Pengaturan › Kalender.
            </div>
          </div>
          <Button variant="primary" size="lg" className="w-full" onClick={finish}>Masuk ke beranda</Button>
        </div>
      )}
    </div>
  )
}
