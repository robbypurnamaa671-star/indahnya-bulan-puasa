// Dzikir presets for the digital tasbih, and the morning/evening dzikir sets.
export interface DzikirPreset {
  id: string
  nama: string
  ar: string
  latin: string
  arti: string
  target: number
  sumber: string
}

export const DZIKIR: DzikirPreset[] = [
  { id: 'tasbih', nama: 'Subhanallah', ar: 'سُبْحَانَ اللّٰهِ', latin: 'Subhānallāh', arti: 'Mahasuci Allah', target: 33, sumber: 'Dzikir setelah shalat 33× — HR. Muslim no. 597.' },
  { id: 'tahmid', nama: 'Alhamdulillah', ar: 'الْحَمْدُ لِلّٰهِ', latin: 'Alhamdulillāh', arti: 'Segala puji bagi Allah', target: 33, sumber: 'HR. Muslim no. 597.' },
  { id: 'takbir', nama: 'Allahu Akbar', ar: 'اللّٰهُ أَكْبَرُ', latin: 'Allāhu akbar', arti: 'Allah Mahabesar', target: 33, sumber: 'HR. Muslim no. 597.' },
  { id: 'istighfar', nama: 'Astaghfirullah', ar: 'أَسْتَغْفِرُ اللّٰهَ', latin: 'Astaghfirullāh', arti: 'Aku memohon ampun kepada Allah', target: 100, sumber: 'Nabi ﷺ beristighfar lebih dari 70× sehari (HR. al-Bukhari no. 6307) dan 100× (HR. Muslim no. 2702).' },
  { id: 'tahlil', nama: 'Laa ilaaha illallah', ar: 'لَا إِلٰهَ إِلَّا اللّٰهُ', latin: 'Lā ilāha illallāh', arti: 'Tidak ada tuhan selain Allah', target: 100, sumber: '“Dzikir yang paling utama adalah lā ilāha illallāh” — HR. at-Tirmidzi no. 3383 (hasan).' },
  { id: 'shalawat', nama: 'Shalawat Nabi', ar: 'اللّٰهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ', latin: "Allāhumma shalli 'alā Muhammad wa 'alā āli Muhammad", arti: 'Ya Allah, limpahkanlah shalawat kepada Muhammad dan keluarga Muhammad', target: 100, sumber: 'Keutamaan shalawat: HR. Muslim no. 408. Lafaz bagian awal shalawat Ibrahimiyah: HR. al-Bukhari no. 3370.' },
]

export interface DzikirItem {
  id: string
  judul: string
  ar?: string
  ayat?: { s: number; a: number; to?: number }
  surahUtuh?: number // whole surah (Al-Ikhlas, Al-Falaq, An-Nas)
  latin?: string
  arti?: string
  ulang: number
  sumber: string
}

const common = (waktu: 'pagi' | 'petang'): DzikirItem[] => [
  { id: `${waktu}-kursi`, judul: 'Ayat Kursi', ayat: { s: 2, a: 255 }, ulang: 1, sumber: 'QS. al-Baqarah (2): 255. Keutamaan dibaca pagi dan petang: HR. an-Nasa’i dalam ‘Amal al-Yaum wa al-Lailah dan al-Hakim (dinilai shahih oleh al-Albani).' },
  { id: `${waktu}-ikhlas`, judul: 'Surah al-Ikhlas', surahUtuh: 112, ulang: 3, sumber: 'HR. Abu Dawud no. 5082 dan at-Tirmidzi no. 3575 (hasan shahih gharib).' },
  { id: `${waktu}-falaq`, judul: 'Surah al-Falaq', surahUtuh: 113, ulang: 3, sumber: 'HR. Abu Dawud no. 5082 dan at-Tirmidzi no. 3575.' },
  { id: `${waktu}-nas`, judul: 'Surah an-Nas', surahUtuh: 114, ulang: 3, sumber: 'HR. Abu Dawud no. 5082 dan at-Tirmidzi no. 3575.' },
  waktu === 'pagi'
    ? { id: 'pagi-doa', judul: 'Allahumma bika ashbahna', ar: 'اللّٰهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ', latin: 'Allāhumma bika ashbahnā, wa bika amsainā, wa bika nahyā, wa bika namūtu, wa ilaikan nusyūr.', arti: 'Ya Allah, dengan-Mu kami memasuki pagi dan petang, dengan-Mu kami hidup dan mati, dan kepada-Mu tempat kebangkitan.', ulang: 1, sumber: 'HR. at-Tirmidzi no. 3391 dan Abu Dawud no. 5068.' }
    : { id: 'petang-doa', judul: 'Allahumma bika amsaina', ar: 'اللّٰهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ', latin: 'Allāhumma bika amsainā, wa bika ashbahnā, wa bika nahyā, wa bika namūtu, wa ilaikal mashīr.', arti: 'Ya Allah, dengan-Mu kami memasuki petang dan pagi, dengan-Mu kami hidup dan mati, dan kepada-Mu tempat kembali.', ulang: 1, sumber: 'HR. at-Tirmidzi no. 3391 dan Abu Dawud no. 5068.' },
  { id: `${waktu}-sayyid`, judul: 'Sayyidul Istighfar', ar: 'اللّٰهُمَّ أَنْتَ رَبِّي لَا إِلٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ لَكَ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ', latin: "Allāhumma anta rabbī lā ilāha illā anta, khalaqtanī wa ana 'abduka, wa ana 'alā 'ahdika wa wa'dika mastatha'tu, a'ūdzu bika min syarri mā shana'tu, abū'u laka bini'matika 'alayya, wa abū'u laka bidzanbī faghfir lī, fa innahū lā yaghfirudz dzunūba illā anta.", ulang: 1, sumber: 'HR. al-Bukhari no. 6306.' },
  { id: `${waktu}-bismillah`, judul: 'Bismillahilladzi la yadhurru', ar: 'بِسْمِ اللّٰهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ', latin: "Bismillāhil ladzī lā yadhurru ma'asmihī syai'un fil ardhi wa lā fis samā'i wa huwas samī'ul 'alīm.", ulang: 3, sumber: 'HR. Abu Dawud no. 5088 dan at-Tirmidzi no. 3388.' },
  { id: `${waktu}-tasbih`, judul: 'Subhanallahi wa bihamdihi', ar: 'سُبْحَانَ اللّٰهِ وَبِحَمْدِهِ', latin: 'Subhānallāhi wa bihamdih.', arti: 'Mahasuci Allah dan dengan memuji-Nya.', ulang: 100, sumber: 'HR. Muslim no. 2692 (dibaca 100× pagi dan petang).' },
]

export const DZIKIR_PAGI = common('pagi')
export const DZIKIR_PETANG = common('petang')
