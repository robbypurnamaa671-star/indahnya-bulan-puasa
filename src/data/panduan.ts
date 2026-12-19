// Practical worship guides. Written in plain Indonesian; where schools of fiqh
// differ, the differences are stated. References name the primary sources.
export interface Bacaan {
  judul: string
  ar: string
  latin: string
  arti: string
  sumber: string
}

export interface Panduan {
  id: string
  judul: string
  ikon: string
  ringkas: string
  penjelasan: string[]
  tataCara: string[]
  bacaan?: Bacaan[]
  doaIds?: string[]
  catatan: string[]
  referensi: string[]
}

export const PANDUAN: Panduan[] = [
  {
    id: 'niat-puasa',
    judul: 'Niat Puasa Ramadan',
    ikon: 'moon',
    ringkas: 'Niat adalah syarat sah puasa wajib dan dilakukan pada malam hari sebelum fajar.',
    penjelasan: [
      'Niat adalah kehendak di dalam hati untuk berpuasa karena Allah. Untuk puasa wajib seperti Ramadan, mayoritas ulama mensyaratkan niat dilakukan pada malam hari, yaitu sejak terbenam matahari sampai sebelum terbit fajar.',
      'Makan sahur dengan maksud berpuasa esok hari pada dasarnya sudah menunjukkan adanya niat di dalam hati.',
    ],
    tataCara: [
      'Hadirkan niat di dalam hati pada malam hari, misalnya setelah tarawih atau ketika sahur.',
      'Tentukan bahwa puasa yang dilakukan adalah puasa Ramadan (ta’yin), menurut mazhab Syafi’i dan Hanbali.',
      'Boleh melafazkan niat untuk membantu menghadirkan hati, menurut pendapat yang dianjurkan dalam mazhab Syafi’i.',
    ],
    doaIds: ['niat-puasa'],
    catatan: [
      'Mazhab Syafi’i dan Hanbali: niat diperbarui setiap malam.',
      'Mazhab Maliki: cukup satu niat di awal Ramadan untuk seluruh bulan selama tidak terputus. Sebagian pengikut mazhab Syafi’i menganjurkan niat sebulan di malam pertama sebagai langkah hati-hati jika lupa berniat di suatu malam.',
      'Mazhab Hanafi membolehkan niat puasa Ramadan sampai sebelum tengah hari (waktu dhuha kubra) jika belum makan dan minum.',
    ],
    referensi: ['HR. al-Bukhari no. 1 dan Muslim no. 1907 tentang niat.', 'HR. Abu Dawud no. 2454, at-Tirmidzi no. 730, an-Nasa’i no. 2331: “Barang siapa tidak berniat puasa sebelum fajar, maka tidak ada puasa baginya.”', 'Imam an-Nawawi, al-Majmu’ Syarh al-Muhadzdzab, Kitab ash-Shiyam.', 'Wahbah az-Zuhaili, al-Fiqh al-Islami wa Adillatuhu, bab puasa.'],
  },
  {
    id: 'niat-tarawih',
    judul: 'Niat Shalat Tarawih',
    ikon: 'star',
    ringkas: 'Niat tarawih dilakukan di hati saat takbiratul ihram, setiap dua rakaat.',
    penjelasan: ['Shalat tarawih dikerjakan dua rakaat satu salam, sehingga niat dihadirkan setiap kali memulai dua rakaat. Niat cukup di dalam hati; lafaz di bawah ini adalah contoh yang umum diajarkan di Indonesia.'],
    tataCara: ['Berdiri menghadap kiblat.', 'Hadirkan niat shalat tarawih dua rakaat karena Allah, sebagai imam atau makmum.', 'Lakukan takbiratul ihram bersamaan dengan niat di hati.'],
    bacaan: [
      { judul: 'Lafaz niat tarawih (makmum)', ar: 'أُصَلِّي سُنَّةَ التَّرَاوِيحِ رَكْعَتَيْنِ مَأْمُومًا لِلّٰهِ تَعَالَى', latin: "Ushallī sunnatat tarāwīhi rak'ataini ma'mūman lillāhi ta'ālā.", arti: 'Aku berniat shalat sunnah tarawih dua rakaat sebagai makmum karena Allah Ta’ala.', sumber: 'Rumusan lafaz ulama mazhab Syafi’i. Ganti “ma’mūman” dengan “imāman” jika menjadi imam, atau hilangkan jika shalat sendiri.' },
    ],
    catatan: ['Melafazkan niat bukan syarat sah shalat. Mazhab Syafi’i menganjurkannya untuk membantu hati, sementara ulama lain memandang cukup niat dalam hati.'],
    referensi: ['HR. al-Bukhari no. 1 dan Muslim no. 1907.', 'Imam an-Nawawi, al-Majmu’, bab sifat shalat (niat).'],
  },
  {
    id: 'tarawih',
    judul: 'Panduan Shalat Tarawih',
    ikon: 'moon-star',
    ringkas: 'Qiyam Ramadan yang dikerjakan setelah Isya hingga sebelum fajar, berjamaah atau sendiri.',
    penjelasan: [
      'Shalat tarawih adalah shalat malam (qiyamul lail) khusus di bulan Ramadan. Hukumnya sunnah muakkadah. Nabi ﷺ bersabda bahwa siapa yang menghidupkan malam Ramadan dengan iman dan mengharap pahala, diampuni dosa-dosanya yang telah lalu.',
      'Waktunya dimulai setelah shalat Isya sampai sebelum terbit fajar. Boleh dikerjakan berjamaah di masjid maupun sendiri di rumah.',
    ],
    tataCara: [
      'Kerjakan setelah shalat Isya (dan sunnah ba’diyah Isya jika ingin).',
      'Niat shalat tarawih dua rakaat, lalu takbiratul ihram.',
      'Baca al-Fatihah dan surah atau ayat Al-Qur’an pada setiap rakaat.',
      'Rukuk, i’tidal, sujud, duduk di antara dua sujud, dan sujud kedua seperti shalat biasa.',
      'Setelah dua rakaat, tasyahud akhir lalu salam.',
      'Ulangi sesuai jumlah rakaat yang diikuti, kemudian tutup dengan shalat witir.',
    ],
    catatan: [
      'Jumlah rakaat termasuk persoalan yang diperselisihkan dan keduanya memiliki dasar: 8 rakaat ditambah witir 3 (total 11) berdasarkan hadits ‘Aisyah, dan 20 rakaat ditambah witir 3 (total 23) berdasarkan praktik di masa Umar bin al-Khaththab yang dipegang mayoritas mazhab. Ikuti yang Anda yakini, dan hormati yang berbeda.',
      'Dianjurkan beristirahat sejenak setiap empat rakaat; dari sinilah nama “tarawih” (istirahat-istirahat).',
      'Jika berjamaah, ikuti imam sampai selesai agar mendapat pahala shalat semalam penuh (HR. at-Tirmidzi no. 806).',
    ],
    referensi: ['HR. al-Bukhari no. 37 dan Muslim no. 759 (keutamaan qiyam Ramadan).', 'HR. al-Bukhari no. 1147 dan Muslim no. 738 (hadits ‘Aisyah: tidak lebih dari 11 rakaat).', 'Atsar dalam al-Muwaththa’ Imam Malik dan as-Sunan al-Kubra al-Baihaqi tentang 20 rakaat di masa Umar r.a.', 'HR. at-Tirmidzi no. 806 (shalat bersama imam hingga selesai).'],
  },
  {
    id: 'witir',
    judul: 'Panduan Shalat Witir',
    ikon: 'sparkle',
    ringkas: 'Shalat berjumlah ganjil sebagai penutup shalat malam.',
    penjelasan: ['Witir adalah shalat sunnah muakkadah dengan jumlah rakaat ganjil, minimal satu rakaat dan yang umum paling banyak sebelas rakaat. Waktunya setelah Isya hingga terbit fajar, dan dijadikan penutup shalat malam.'],
    tataCara: [
      'Untuk tiga rakaat, ada dua cara: dua rakaat salam lalu satu rakaat salam, atau tiga rakaat sekaligus dengan satu tasyahud di akhir.',
      'Dianjurkan membaca surah al-A’la pada rakaat pertama, al-Kafirun pada rakaat kedua, dan al-Ikhlas (ditambah al-Falaq dan an-Nas menurut sebagian riwayat) pada rakaat ketiga.',
      'Pada separuh akhir Ramadan, mazhab Syafi’i menganjurkan qunut witir pada rakaat terakhir setelah rukuk.',
      'Setelah salam, dianjurkan membaca dzikir di bawah ini.',
    ],
    bacaan: [
      { judul: 'Dzikir setelah witir', ar: 'سُبْحَانَ الْمَلِكِ الْقُدُّوسِ', latin: 'Subhānal malikil quddūs (3×, yang ketiga dengan suara dipanjangkan).', arti: 'Mahasuci Raja Yang Mahasuci.', sumber: 'HR. Abu Dawud no. 1430 dan an-Nasa’i no. 1699.' },
    ],
    catatan: ['Jika sudah witir di awal malam lalu bangun untuk tahajud, tidak perlu witir lagi, berdasarkan hadits “tidak ada dua witir dalam satu malam” (HR. Abu Dawud no. 1439, at-Tirmidzi no. 470).', 'Waktu qunut witir diperselisihkan: mazhab Syafi’i di separuh akhir Ramadan, mazhab Hanafi sepanjang tahun sebelum rukuk.'],
    referensi: ['HR. al-Bukhari no. 998 dan Muslim no. 751 (jadikan witir penutup shalat malam).', 'HR. Muslim no. 752 (witir satu rakaat di akhir malam).', 'HR. Abu Dawud no. 1423 dan an-Nasa’i no. 1730 (surah yang dibaca saat witir).'],
  },
  {
    id: 'tahajud',
    judul: 'Panduan Shalat Tahajud',
    ikon: 'moon',
    ringkas: 'Shalat malam setelah tidur, waktu yang sangat dianjurkan untuk berdoa.',
    penjelasan: ['Tahajud adalah shalat sunnah di malam hari yang dikerjakan setelah bangun tidur. Waktu terbaiknya sepertiga malam terakhir, saat Allah turun ke langit dunia dan mengabulkan doa. Di bulan Ramadan, waktu ini berdekatan dengan sahur sehingga mudah dibiasakan.'],
    tataCara: ['Bangun tidur, berwudhu.', 'Dianjurkan membuka dengan dua rakaat ringan (HR. Muslim no. 768).', 'Shalat dua rakaat satu salam, sebanyak yang mampu.', 'Perbanyak doa, istighfar, dan bacaan Al-Qur’an.', 'Tutup dengan witir jika belum witir sebelumnya.'],
    catatan: ['Tidak ada batas maksimal jumlah rakaat tahajud. Kebiasaan Nabi ﷺ adalah sebelas atau tiga belas rakaat termasuk witir.', 'Jika sudah tarawih dan witir berjamaah, tahajud tetap boleh dikerjakan tanpa witir lagi.'],
    referensi: ['QS. al-Isra’ (17): 79.', 'HR. al-Bukhari no. 1145 dan Muslim no. 758 (turunnya Allah di sepertiga malam terakhir).', 'HR. Muslim no. 768.'],
  },
  {
    id: 'dhuha',
    judul: 'Panduan Shalat Dhuha',
    ikon: 'sun',
    ringkas: 'Shalat sunnah di pagi hari setelah matahari naik.',
    penjelasan: ['Shalat dhuha dikerjakan setelah matahari naik kira-kira setinggi tombak (sekitar 15–20 menit setelah terbit) sampai menjelang waktu Dzuhur. Waktu utamanya ketika matahari mulai terasa panas.'],
    tataCara: ['Niat shalat dhuha.', 'Shalat minimal dua rakaat, dua rakaat satu salam.', 'Boleh menambah menjadi 4, 6, 8, atau lebih.', 'Setelahnya perbanyak doa dan dzikir.'],
    catatan: ['Jumlah rakaat yang lebih banyak dari delapan diperselisihkan; sebagian ulama membolehkan tanpa batas.', 'Lihat waktu terbit matahari di menu Jadwal untuk memperkirakan awal waktu dhuha.'],
    referensi: ['HR. Muslim no. 720 (dua rakaat dhuha mencukupi sedekah seluruh persendian).', 'HR. al-Bukhari no. 1178 dan Muslim no. 721 (wasiat Nabi ﷺ untuk shalat dhuha).', 'HR. Muslim no. 748 (waktu utama ketika anak unta merasa kepanasan).'],
  },
  {
    id: 'itikaf',
    judul: "Panduan I'tikaf",
    ikon: 'home',
    ringkas: 'Berdiam di masjid untuk beribadah, terutama di sepuluh malam terakhir.',
    penjelasan: ['I’tikaf adalah berdiam diri di masjid dengan niat beribadah kepada Allah. Nabi ﷺ selalu beri’tikaf di sepuluh hari terakhir Ramadan hingga wafat. I’tikaf membantu memfokuskan diri untuk shalat, membaca Al-Qur’an, dzikir, dan mencari Lailatul Qadar.'],
    tataCara: ['Niat i’tikaf ketika masuk masjid.', 'Berdiam di masjid dan isi waktu dengan ibadah.', 'Kurangi pembicaraan yang tidak perlu dan penggunaan gawai untuk hal yang tidak bermanfaat.', 'Keluar masjid hanya untuk keperluan mendesak seperti buang hajat, makan jika tidak tersedia di masjid, atau mandi wajib.'],
    catatan: ['Lama minimal i’tikaf diperselisihkan: mazhab Syafi’i dan Hanbali memandang sah meski sebentar (lebih dari sekadar lewat), sebagian ulama Hanafi dan Maliki mensyaratkan lebih lama, bahkan sehari semalam.', 'Mayoritas ulama mensyaratkan i’tikaf di masjid yang digunakan untuk shalat berjamaah. Untuk perempuan, ada pendapat yang membolehkan di masjid rumah (mushala rumah) menurut mazhab Hanafi.', 'Pastikan izin keluarga dan tanggung jawab di rumah tetap terjaga.'],
    referensi: ['QS. al-Baqarah (2): 187.', 'HR. al-Bukhari no. 2026 dan Muslim no. 1172 (i’tikaf di sepuluh hari terakhir).', 'Sayyid Sabiq, Fiqh as-Sunnah, bab i’tikaf.'],
  },
  {
    id: 'zakat-fitrah',
    judul: 'Panduan Zakat Fitrah',
    ikon: 'wheat',
    ringkas: 'Zakat wajib bagi setiap Muslim yang mampu, dibayar sebelum shalat Idulfitri.',
    penjelasan: ['Zakat fitrah diwajibkan atas setiap Muslim, laki-laki dan perempuan, dewasa dan anak-anak, yang memiliki kelebihan makanan untuk diri dan keluarganya pada malam dan hari raya. Kepala keluarga membayarkan untuk orang yang menjadi tanggungannya. Tujuannya menyucikan orang yang berpuasa dan memberi makan orang miskin.'],
    tataCara: [
      'Hitung jumlah jiwa yang menjadi tanggungan.',
      'Besarnya satu sha’ makanan pokok per jiwa. Di Indonesia umumnya dikonversi menjadi 2,5 kg atau 3,5 liter beras, sesuai ketetapan BAZNAS/Kemenag.',
      'Niatkan zakat fitrah untuk diri atau tanggungan saat menyerahkan.',
      'Serahkan kepada amil zakat resmi atau langsung kepada fakir miskin.',
      'Waktu wajib: sejak terbenam matahari malam Idulfitri. Paling utama sebelum shalat Id. Mazhab Syafi’i membolehkan sejak awal Ramadan.',
    ],
    catatan: [
      'Membayar zakat fitrah dengan uang diperselisihkan: mazhab Hanafi membolehkan, sedangkan mayoritas ulama mensyaratkan makanan pokok. Banyak lembaga di Indonesia menerima keduanya; nominal uang ditetapkan per daerah oleh BAZNAS setempat setiap tahun.',
      'Aplikasi ini tidak menetapkan nominal. Periksa ketetapan BAZNAS atau lembaga zakat di daerah Anda.',
      'Zakat fitrah yang dibayarkan setelah shalat Id dihitung sebagai sedekah biasa (HR. Abu Dawud no. 1609).',
    ],
    referensi: ['HR. al-Bukhari no. 1503 dan Muslim no. 984 (kewajiban satu sha’).', 'HR. Abu Dawud no. 1609 dan Ibnu Majah no. 1827 (penyuci bagi yang berpuasa).', 'Surat Keputusan Ketua BAZNAS tentang nilai zakat fitrah (terbit tiap tahun).'],
  },
  {
    id: 'fidyah',
    judul: 'Panduan Membayar Fidyah',
    ikon: 'hand-heart',
    ringkas: 'Memberi makan orang miskin sebagai ganti puasa bagi yang tidak mampu berpuasa.',
    penjelasan: ['Fidyah adalah memberi makan seorang miskin untuk setiap hari puasa yang ditinggalkan. Fidyah berlaku bagi orang yang tidak mampu berpuasa dan tidak dapat menggantinya di hari lain, seperti orang lanjut usia yang lemah atau orang sakit menahun yang tidak diharapkan sembuh.'],
    tataCara: ['Hitung jumlah hari puasa yang ditinggalkan.', 'Untuk setiap hari, berikan makanan kepada satu orang miskin.', 'Mazhab Syafi’i: satu mud makanan pokok (sekitar 0,6–0,7 kg beras) per hari. Mazhab Hanafi: setengah sha’ (sekitar 1,5–2 kg) atau nilainya.', 'Boleh dibayar sekaligus atau per hari, sesuai kemampuan.', 'Gunakan Kalkulator Fidyah di aplikasi untuk mencatat jumlah dan status pembayaran.'],
    catatan: [
      'Ibu hamil dan menyusui diperselisihkan: ada yang berpendapat cukup qadha, ada yang cukup fidyah, dan ada yang mewajibkan qadha dan fidyah bila yang dikhawatirkan hanya kondisi anak (pendapat mazhab Syafi’i).',
      'Nominal fidyah dalam rupiah ditetapkan berbeda-beda oleh BAZNAS dan lembaga zakat di tiap daerah. Aplikasi tidak menetapkan tarif; isi sendiri sesuai ketetapan setempat.',
      'Orang yang sakit sementara atau musafir wajib mengganti (qadha), bukan membayar fidyah.',
    ],
    referensi: ['QS. al-Baqarah (2): 184.', 'Atsar Ibnu ‘Abbas r.a. tentang orang tua renta (HR. al-Bukhari no. 4505).', 'Wahbah az-Zuhaili, al-Fiqh al-Islami wa Adillatuhu, bab fidyah.'],
  },
  {
    id: 'lailatul-qadar',
    judul: 'Panduan Lailatul Qadar',
    ikon: 'sparkles',
    ringkas: 'Malam yang lebih baik dari seribu bulan, dicari di sepuluh malam terakhir.',
    penjelasan: ['Lailatul Qadar adalah malam diturunkannya Al-Qur’an, lebih baik dari seribu bulan. Waktunya dirahasiakan, namun Nabi ﷺ memerintahkan untuk mencarinya di sepuluh malam terakhir Ramadan, terutama malam-malam ganjil.'],
    tataCara: ['Hidupkan malam dengan shalat malam, membaca Al-Qur’an, dzikir, dan doa.', 'Perbanyak doa “Allāhumma innaka ‘afuwwun tuhibbul ‘afwa fa’fu ‘annī”.', 'Pertimbangkan i’tikaf di masjid.', 'Bangunkan keluarga untuk beribadah, seperti yang dilakukan Nabi ﷺ.', 'Perbanyak sedekah di hari-hari terakhir Ramadan.'],
    doaIds: ['lailatul-qadar'],
    catatan: ['Malam ganjil dihitung dari malam yang mendahului siang harinya. Karena penetapan awal Ramadan bisa berbeda, beribadah di seluruh sepuluh malam terakhir lebih menenangkan.', 'Tanda-tanda Lailatul Qadar yang disebut dalam riwayat (seperti matahari pagi yang tidak menyilaukan) bukan syarat untuk mendapatkan keutamaannya.'],
    referensi: ['QS. al-Qadr (97): 1–5.', 'HR. al-Bukhari no. 2017 dan Muslim no. 1169 (carilah di malam ganjil sepuluh terakhir).', 'HR. al-Bukhari no. 2024 dan Muslim no. 1174 (Nabi ﷺ mengencangkan sarung dan membangunkan keluarga).', 'HR. at-Tirmidzi no. 3513 (doa Lailatul Qadar).'],
  },
  {
    id: 'sunnah-ramadan',
    judul: 'Amalan Sunnah Ramadan',
    ikon: 'heart',
    ringkas: 'Kebiasaan baik yang dicontohkan Nabi ﷺ selama bulan Ramadan.',
    penjelasan: ['Ramadan adalah bulan untuk memperbanyak kebaikan. Berikut amalan yang memiliki dasar kuat. Pilih yang sesuai kemampuan; amalan yang sedikit namun rutin lebih dicintai Allah (HR. al-Bukhari no. 6464).'],
    tataCara: [
      'Makan sahur dan mengakhirkannya mendekati waktu imsak (HR. al-Bukhari no. 1923; HR. al-Bukhari no. 1921).',
      'Menyegerakan berbuka ketika waktu Maghrib tiba (HR. al-Bukhari no. 1957).',
      'Berbuka dengan kurma basah, kurma kering, atau air (HR. Abu Dawud no. 2356).',
      'Memberi makan orang yang berbuka puasa (HR. at-Tirmidzi no. 807).',
      'Memperbanyak membaca dan mempelajari Al-Qur’an (HR. al-Bukhari no. 6).',
      'Memperbanyak sedekah dan kedermawanan (HR. al-Bukhari no. 6).',
      'Shalat tarawih (HR. al-Bukhari no. 37).',
      'Menjaga lisan dari dusta, ghibah, dan perkataan kotor (HR. al-Bukhari no. 1903).',
      'Umrah di bulan Ramadan bagi yang mampu (HR. al-Bukhari no. 1782).',
      'I’tikaf di sepuluh hari terakhir (HR. al-Bukhari no. 2026).',
    ],
    catatan: ['Jangan memaksakan diri hingga mengabaikan kewajiban lain seperti bekerja, mengurus keluarga, dan menjaga kesehatan.'],
    referensi: ['Hadits-hadits sebagaimana tercantum pada setiap poin.', 'Imam an-Nawawi, Riyadhush Shalihin, Kitab al-Fadhail, bab puasa.'],
  },
  {
    id: 'idulfitri',
    judul: 'Panduan Idulfitri',
    ikon: 'gift',
    ringkas: 'Sunnah-sunnah di hari raya dan tata cara shalat Idulfitri.',
    penjelasan: ['Idulfitri jatuh pada 1 Syawal, ditetapkan di Indonesia melalui sidang isbat Kementerian Agama. Hari ini adalah hari syukur setelah sebulan beribadah. Berpuasa pada hari ini dilarang.'],
    tataCara: [
      'Mengumandangkan takbir sejak terbenam matahari malam Idulfitri hingga imam memulai shalat.',
      'Mandi, memakai pakaian terbaik, dan wewangian (bagi laki-laki).',
      'Makan sebelum berangkat shalat, dianjurkan kurma dalam jumlah ganjil (HR. al-Bukhari no. 953).',
      'Menunaikan zakat fitrah sebelum shalat Id.',
      'Shalat Id dua rakaat tanpa azan dan iqamah. Rakaat pertama: takbir tambahan 7 kali setelah takbiratul ihram; rakaat kedua: 5 kali sebelum membaca al-Fatihah (menurut mazhab Syafi’i).',
      'Mendengarkan khutbah setelah shalat.',
      'Pulang melalui jalan yang berbeda dengan jalan berangkat (HR. al-Bukhari no. 986).',
      'Saling mendoakan, misalnya “Taqabbalallāhu minnā wa minkum”.',
    ],
    bacaan: [
      { judul: 'Lafaz takbir hari raya (salah satu riwayat)', ar: 'اللّٰهُ أَكْبَرُ، اللّٰهُ أَكْبَرُ، لَا إِلٰهَ إِلَّا اللّٰهُ، وَاللّٰهُ أَكْبَرُ، اللّٰهُ أَكْبَرُ، وَلِلّٰهِ الْحَمْدُ', latin: 'Allāhu akbar, Allāhu akbar, lā ilāha illallāh, wallāhu akbar, Allāhu akbar, wa lillāhil hamd.', arti: 'Allah Mahabesar, Allah Mahabesar, tiada tuhan selain Allah, Allah Mahabesar, Allah Mahabesar, dan segala puji bagi Allah.', sumber: 'Atsar Ibnu Mas’ud r.a. dalam Mushannaf Ibnu Abi Syaibah. Takbir di hari raya diperintahkan dalam QS. al-Baqarah (2): 185.' },
      { judul: 'Ucapan saling mendoakan', ar: 'تَقَبَّلَ اللّٰهُ مِنَّا وَمِنْكُمْ', latin: 'Taqabbalallāhu minnā wa minkum.', arti: 'Semoga Allah menerima (amal) dari kami dan dari kalian.', sumber: 'Diamalkan para sahabat Nabi ﷺ; disebut oleh Ibnu Hajar dalam Fath al-Bari (bab al-‘Idain) dengan sanad hasan.' },
    ],
    catatan: ['Jumlah takbir tambahan dalam shalat Id diperselisihkan: 7 dan 5 menurut Syafi’i dan mayoritas ulama; 3 dan 3 menurut Hanafi.', 'Disunnahkan puasa enam hari di bulan Syawal (HR. Muslim no. 1164).', 'Aplikasi ini tidak menetapkan tanggal hari raya. Ikuti keputusan resmi pemerintah atau organisasi yang Anda ikuti.'],
    referensi: ['QS. al-Baqarah (2): 185.', 'HR. al-Bukhari no. 953 dan 986.', 'HR. Abu Dawud no. 1151 (takbir 7 dan 5).', 'HR. Muslim no. 1164 (puasa Syawal).'],
  },
]
