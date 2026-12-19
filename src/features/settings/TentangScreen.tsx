import { Crescent } from '../../components/common'
import { Card, Page, Section } from '../../components/ui'

const SOURCES: [string, string][] = [
  ['Teks Arab Al-Qur’an', 'Mushaf Madinah (riwayat Hafs, rasm Utsmani) terbitan Kompleks Raja Fahd (KFGQPC), melalui QuranEnc.com; dikemas oleh proyek quran-json (Risan Bagja Pradana, lisensi CC BY-SA 4.0).'],
  ['Terjemahan Al-Qur’an', 'Al-Qur’an dan Terjemahannya, Kementerian Agama Republik Indonesia (edisi penyempurnaan 2019), melalui QuranEnc.com. Nomor catatan kaki dihapus karena isi catatan kakinya tidak disertakan.'],
  ['Pembagian juz dan halaman', 'Data mushaf Madinah 604 halaman dari pustaka quran-meta (lisensi MIT), diverifikasi silang dengan data KFGQPC dan Tanzil.'],
  ['Jadwal shalat', 'Dihitung di perangkat dengan pustaka adhan-js (lisensi MIT) dari koordinat yang Anda simpan.'],
  ['Kalender Hijriah', 'Kalender Umm al-Qura bawaan sistem (Intl), dengan penyesuaian manual.'],
  ['Doa, dzikir, panduan, artikel', 'Disusun dari Al-Qur’an dan kitab hadits (Shahih al-Bukhari, Shahih Muslim, Sunan Abu Dawud, at-Tirmidzi, an-Nasa’i, Ibnu Majah) serta kitab fikih yang disebutkan pada setiap konten. Teks ayat diambil langsung dari data mushaf di atas.'],
  ['Huruf', 'Amiri dan Amiri Quran (Khaled Hosny, SIL Open Font License), Plus Jakarta Sans (Tokotype, SIL Open Font License).'],
]

export default function TentangScreen() {
  return (
    <Page title="Tentang aplikasi" back>
      <Card className="hero hero-stars mb-5 border-0 text-center">
        <Crescent size={40} className="mx-auto text-gold" />
        <p className="mt-2 text-xl font-bold">Indahnya Bulan Puasa</p>
        <p className="text-sm text-white/75">Versi 1.0.0 · Pendamping Ramadan</p>
        <p className="mt-3 text-sm italic text-white/85">“Jadikan setiap hari Ramadan lebih bermakna, setiap ibadah lebih terarah, dan setiap kebaikan lebih dekat kepada Allah.”</p>
      </Card>
      <Section title="Privasi">
        <Card className="space-y-2 text-sm leading-relaxed">
          <p>Aplikasi ini bekerja sepenuhnya offline. Tidak ada akun, server, iklan, analitik, atau layanan AI eksternal.</p>
          <p>Lokasi hanya dipakai di perangkat untuk menghitung jadwal shalat dan arah kiblat. Jurnal, catatan ibadah, dan catatan sedekah tidak pernah dikirim ke mana pun.</p>
          <p>Aplikasi tidak meminta izin internet. Cadangan dibuat sebagai berkas yang Anda simpan sendiri.</p>
        </Card>
      </Section>
      <Section title="Sumber konten">
        <Card className="divide-y divide-line/50 p-0">
          {SOURCES.map(([k, v]) => (
            <div key={k} className="px-4 py-3">
              <p className="text-sm font-semibold">{k}</p>
              <p className="text-sm text-muted">{v}</p>
            </div>
          ))}
        </Card>
      </Section>
      <Section title="Catatan penting">
        <Card className="space-y-2 text-sm leading-relaxed text-muted">
          <p>Jadwal shalat dan imsakiyah adalah hasil perhitungan dan dapat berbeda beberapa menit dari jadwal resmi setempat.</p>
          <p>Tanggal Hijriah, awal Ramadan, dan Idulfitri di aplikasi bukan keputusan resmi. Ikuti penetapan pemerintah melalui sidang isbat atau organisasi yang Anda ikuti.</p>
          <p>Konten keagamaan bersifat ringkas. Untuk persoalan fikih yang spesifik, tanyakan kepada ulama atau lembaga yang Anda percaya.</p>
          <p>Progres ibadah di aplikasi adalah alat refleksi pribadi, bukan ukuran kualitas iman seseorang.</p>
        </Card>
      </Section>
    </Page>
  )
}
