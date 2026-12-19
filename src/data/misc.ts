// Small fixed lists: featured verses (text read from the bundled mushaf),
// default habits, journal prompts and the Idulfitri checklist.

/** Featured verses for the home screen, by surah:ayat (text comes from the dataset). */
export const AYAT_PILIHAN: [number, number][] = [
  [2, 183], [2, 185], [2, 186], [97, 1], [97, 3], [2, 152], [13, 28], [94, 5], [94, 6], [65, 3],
  [2, 261], [3, 133], [3, 134], [39, 53], [40, 60], [29, 45], [33, 41], [2, 153], [16, 97], [17, 9],
  [20, 114], [24, 22], [49, 13], [55, 13], [57, 4], [64, 16], [3, 92], [2, 286], [93, 5], [14, 7],
]

export interface HabitDef {
  id: string
  nama: string
  grup: 'Shalat' | 'Ibadah' | 'Akhlak'
  aktif: boolean
  custom?: boolean
}

export const DEFAULT_HABITS: HabitDef[] = [
  { id: 'subuh', nama: 'Shalat Subuh', grup: 'Shalat', aktif: true },
  { id: 'dzuhur', nama: 'Shalat Dzuhur', grup: 'Shalat', aktif: true },
  { id: 'ashar', nama: 'Shalat Ashar', grup: 'Shalat', aktif: true },
  { id: 'maghrib', nama: 'Shalat Maghrib', grup: 'Shalat', aktif: true },
  { id: 'isya', nama: 'Shalat Isya', grup: 'Shalat', aktif: true },
  { id: 'tarawih', nama: 'Shalat Tarawih', grup: 'Shalat', aktif: true },
  { id: 'dhuha', nama: 'Shalat Dhuha', grup: 'Shalat', aktif: true },
  { id: 'tahajud', nama: 'Shalat Tahajud', grup: 'Shalat', aktif: true },
  { id: 'quran', nama: 'Membaca Al-Qur’an', grup: 'Ibadah', aktif: true },
  { id: 'dzikir', nama: 'Berdzikir', grup: 'Ibadah', aktif: true },
  { id: 'doa', nama: 'Membaca doa', grup: 'Ibadah', aktif: true },
  { id: 'sedekah', nama: 'Bersedekah', grup: 'Ibadah', aktif: true },
  { id: 'menolong', nama: 'Membantu orang lain', grup: 'Akhlak', aktif: true },
  { id: 'lisan', nama: 'Menjaga lisan', grup: 'Akhlak', aktif: true },
  { id: 'keluarga', nama: 'Berbuat baik kepada keluarga', grup: 'Akhlak', aktif: true },
]

export const PERTANYAAN_REFLEKSI = [
  'Apa hal terbaik yang terjadi hari ini?',
  'Apa yang saya syukuri hari ini?',
  'Apa yang saya pelajari dari puasa hari ini?',
  'Apakah saya sudah menjaga lisan dan perilaku?',
  'Apa kebaikan yang ingin saya lakukan besok?',
  'Apa kebiasaan buruk yang ingin saya tinggalkan?',
  'Bagaimana saya bisa menjadi pribadi yang lebih baik?',
]

export const JURNAL_BAGIAN: { key: JurnalKey; label: string; hint: string }[] = [
  { key: 'pengalaman', label: 'Pengalaman puasa hari ini', hint: 'Bagaimana rasanya berpuasa hari ini?' },
  { key: 'ibadah', label: 'Ibadah yang telah dilakukan', hint: 'Shalat, tilawah, dzikir, sedekah…' },
  { key: 'syukur', label: 'Hal yang disyukuri', hint: 'Sekecil apa pun.' },
  { key: 'kebaikan', label: 'Kebaikan yang dilakukan', hint: 'Untuk keluarga, tetangga, atau orang lain.' },
  { key: 'pelajaran', label: 'Pelajaran yang didapat', hint: 'Dari kejadian, bacaan, atau kajian.' },
  { key: 'perbaikan', label: 'Hal yang ingin diperbaiki', hint: 'Tanpa menyalahkan diri berlebihan.' },
  { key: 'doa', label: 'Doa dan harapan pribadi', hint: 'Tuliskan doa Anda.' },
]
export type JurnalKey = 'pengalaman' | 'ibadah' | 'syukur' | 'kebaikan' | 'pelajaran' | 'perbaikan' | 'doa'

export const IDUL_CHECKLIST = [
  'Membayar zakat fitrah',
  'Menyiapkan kebutuhan keluarga',
  'Membersihkan rumah',
  'Menyiapkan pakaian Idulfitri',
  'Menyiapkan makanan',
  'Menghubungi keluarga',
  'Menyelesaikan tanggung jawab',
  'Menyiapkan rencana silaturahmi',
]

export const SAPAAN = (h: number) => (h < 4 ? 'Selamat malam' : h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam')
