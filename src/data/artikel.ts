// Short offline reading on Ramadan. Each article cites its sources; Qur'anic
// quotations paraphrase or cite the Kemenag translation by surah:ayat.
export interface Artikel {
  id: string
  judul: string
  kategori: 'Makna Ramadan' | 'Keutamaan' | 'Kisah Nabi' | 'Kisah Sahabat' | 'Idulfitri'
  menit: number
  isi: string[]
  sumber: string[]
}

export const ARTIKEL: Artikel[] = [
  {
    id: 'makna-ramadan',
    judul: 'Makna Bulan Ramadan',
    kategori: 'Makna Ramadan',
    menit: 3,
    isi: [
      'Ramadan adalah bulan kesembilan dalam kalender Hijriah. Allah memilihnya sebagai bulan diturunkannya Al-Qur’an, petunjuk bagi manusia dan pembeda antara yang benar dan yang batil (QS. al-Baqarah: 185).',
      'Tujuan puasa disebutkan dengan jelas: agar kita bertakwa (QS. al-Baqarah: 183). Takwa berarti menjaga diri dengan melaksanakan perintah Allah dan menjauhi larangan-Nya. Puasa melatihnya setiap hari: kita meninggalkan hal yang biasanya halal, seperti makan dan minum, karena Allah semata.',
      'Nabi ﷺ menggambarkan Ramadan sebagai bulan ketika pintu-pintu surga dibuka, pintu-pintu neraka ditutup, dan setan-setan dibelenggu (HR. al-Bukhari no. 1899 dan Muslim no. 1079). Suasana ini memudahkan siapa pun yang ingin memperbaiki diri.',
      'Karena itu Ramadan bukan hanya tentang menahan lapar. Ia adalah kesempatan tahunan untuk menata ulang hubungan dengan Allah, dengan keluarga, dan dengan diri sendiri.',
    ],
    sumber: ['QS. al-Baqarah (2): 183–185.', 'HR. al-Bukhari no. 1899 dan Muslim no. 1079.'],
  },
  {
    id: 'keutamaan-puasa',
    judul: 'Keutamaan Berpuasa',
    kategori: 'Keutamaan',
    menit: 3,
    isi: [
      'Dalam hadits qudsi, Allah berfirman bahwa setiap amal anak Adam untuk dirinya kecuali puasa; puasa itu untuk-Nya dan Dia sendiri yang akan membalasnya (HR. al-Bukhari no. 1904 dan Muslim no. 1151). Ini menunjukkan betapa istimewanya puasa, karena ia adalah ibadah yang paling tersembunyi dan paling jauh dari riya.',
      'Orang yang berpuasa Ramadan karena iman dan mengharap pahala akan diampuni dosa-dosanya yang telah lalu (HR. al-Bukhari no. 38 dan Muslim no. 760).',
      'Di surga terdapat pintu bernama ar-Rayyan yang hanya dimasuki oleh orang-orang yang berpuasa (HR. al-Bukhari no. 1896 dan Muslim no. 1152).',
      'Orang yang berpuasa juga memiliki dua kegembiraan: ketika berbuka dan ketika bertemu Tuhannya (HR. Muslim no. 1151). Kegembiraan kecil saat azan Maghrib adalah pengingat akan kegembiraan yang jauh lebih besar.',
    ],
    sumber: ['HR. al-Bukhari no. 38, 1896, 1904.', 'HR. Muslim no. 760, 1151, 1152.'],
  },
  {
    id: 'menahan-nafsu',
    judul: 'Hikmah Menahan Hawa Nafsu',
    kategori: 'Makna Ramadan',
    menit: 3,
    isi: [
      'Puasa bukan sekadar menahan makan dan minum. Nabi ﷺ bersabda, “Barang siapa tidak meninggalkan perkataan dusta dan perbuatan dusta, maka Allah tidak butuh ia meninggalkan makan dan minumnya” (HR. al-Bukhari no. 1903).',
      'Beliau juga mengajarkan sikap ketika diganggu: “Puasa adalah perisai. Jika salah seorang dari kalian berpuasa, janganlah berkata kotor dan berteriak-teriak. Jika ada yang mencelanya atau mengajaknya bertengkar, hendaklah ia berkata: Aku sedang berpuasa” (HR. al-Bukhari no. 1904 dan Muslim no. 1151).',
      'Latihan ini relevan dalam kehidupan sehari-hari: menahan diri dari komentar yang menyakitkan di media sosial, menahan amarah di jalan raya, dan menahan keinginan membeli yang tidak perlu menjelang hari raya.',
      'Ulama menyebut puasa sebagai sekolah kesabaran. Jika selama sebulan kita mampu menahan yang halal karena Allah, semoga setelah Ramadan kita lebih mudah meninggalkan yang haram.',
    ],
    sumber: ['HR. al-Bukhari no. 1903 dan 1904.', 'HR. Muslim no. 1151.'],
  },
  {
    id: 'nabi-yunus',
    judul: 'Kisah Nabi Yunus: Doa dari Kegelapan',
    kategori: 'Kisah Nabi',
    menit: 4,
    isi: [
      'Nabi Yunus a.s. diutus kepada kaumnya, namun mereka menolak dakwahnya. Beliau pergi meninggalkan mereka dalam keadaan marah sebelum datang izin dari Allah (QS. al-Anbiya’: 87). Beliau menaiki kapal yang kemudian penuh muatan, dan melalui undian beliau dilemparkan ke laut lalu ditelan seekor ikan besar (QS. ash-Shaffat: 139–142).',
      'Di dalam kegelapan berlapis, yaitu gelapnya malam, laut, dan perut ikan, beliau berdoa: “Lā ilāha illā anta subhānaka innī kuntu minazh zhālimīn” (Tidak ada tuhan selain Engkau, Mahasuci Engkau, sungguh aku termasuk orang-orang yang zalim).',
      'Allah mengabulkan doanya dan menyelamatkannya dari kesedihan. Allah berfirman, “Demikianlah Kami menyelamatkan orang-orang yang beriman” (QS. al-Anbiya’: 88). Kalau saja beliau tidak termasuk orang yang banyak bertasbih, niscaya beliau akan tetap di perut ikan sampai hari kebangkitan (QS. ash-Shaffat: 143–144).',
      'Pelajaran bagi kita: pengakuan kesalahan dengan jujur dan kembali kepada Allah adalah pintu keluar dari kesempitan. Nabi ﷺ bersabda bahwa tidaklah seorang Muslim berdoa dengan doa ini untuk suatu urusan kecuali Allah mengabulkannya (HR. at-Tirmidzi no. 3505).',
    ],
    sumber: ['QS. al-Anbiya’ (21): 87–88.', 'QS. ash-Shaffat (37): 139–148.', 'HR. at-Tirmidzi no. 3505.'],
  },
  {
    id: 'nabi-ibrahim',
    judul: 'Kisah Nabi Ibrahim dan Doa untuk Keluarga',
    kategori: 'Kisah Nabi',
    menit: 4,
    isi: [
      'Nabi Ibrahim a.s. dikenal sebagai bapak para nabi dan kekasih Allah (khalilullah). Al-Qur’an merekam banyak doa beliau, dan sebagian besar doa itu bukan untuk dirinya sendiri, melainkan untuk keluarga, keturunan, dan negerinya.',
      'Ketika meninggalkan istrinya Hajar dan putranya Isma’il di lembah yang tandus di dekat Ka’bah, beliau berdoa agar hati manusia condong kepada mereka dan mereka diberi rezeki buah-buahan (QS. Ibrahim: 37). Doa itu dikabulkan: Makkah menjadi tujuan jutaan manusia hingga hari ini.',
      'Beliau juga berdoa, “Ya Tuhanku, jadikanlah aku dan anak cucuku orang yang tetap melaksanakan salat,” dan “Ya Tuhan kami, ampunilah aku, kedua ibu bapakku, dan semua orang yang beriman pada hari diadakan perhitungan” (QS. Ibrahim: 40–41).',
      'Ramadan adalah waktu yang tepat untuk meneladani beliau: menyebut nama anggota keluarga satu per satu dalam doa, terutama di waktu sahur dan menjelang berbuka.',
    ],
    sumber: ['QS. Ibrahim (14): 35–41.', 'QS. al-Baqarah (2): 127–129.'],
  },
  {
    id: 'sahabat-sedekah',
    judul: 'Kisah Abu Bakar dan Umar Berlomba dalam Sedekah',
    kategori: 'Kisah Sahabat',
    menit: 3,
    isi: [
      'Umar bin al-Khaththab r.a. menceritakan bahwa suatu hari Rasulullah ﷺ memerintahkan para sahabat untuk bersedekah. Saat itu Umar sedang memiliki harta, maka ia berkata dalam hati, “Hari ini aku akan mengungguli Abu Bakar.”',
      'Umar datang membawa separuh hartanya. Rasulullah ﷺ bertanya apa yang ia sisakan untuk keluarganya, dan Umar menjawab, “Sebanyak ini pula.” Kemudian Abu Bakar datang membawa seluruh hartanya. Ketika ditanya apa yang ia sisakan untuk keluarganya, Abu Bakar menjawab, “Aku sisakan untuk mereka Allah dan Rasul-Nya.” Umar pun berkata, “Aku tidak akan pernah bisa mengunggulinya dalam hal apa pun.”',
      'Kisah ini mengajarkan semangat berlomba dalam kebaikan (fastabiqul khairat), bukan untuk dipuji, melainkan karena keyakinan kepada Allah. Kita tidak diminta meniru jumlahnya, karena setiap orang memiliki kemampuan dan tanggungan berbeda, tetapi meneladani semangatnya.',
    ],
    sumber: ['HR. Abu Dawud no. 1678 dan at-Tirmidzi no. 3675 (hasan shahih menurut at-Tirmidzi).', 'QS. al-Baqarah (2): 148.'],
  },
  {
    id: 'badar',
    judul: 'Perang Badar: Kemenangan di Bulan Ramadan',
    kategori: 'Kisah Sahabat',
    menit: 4,
    isi: [
      'Pada 17 Ramadan tahun ke-2 Hijriah, kaum Muslimin yang berjumlah sekitar 313 orang berhadapan dengan pasukan Quraisy yang jumlahnya sekitar tiga kali lipat di Badar. Kaum Muslimin saat itu dalam keadaan lemah dan perlengkapan terbatas.',
      'Rasulullah ﷺ bermunajat sepanjang malam memohon pertolongan Allah. Allah kemudian menurunkan bantuan malaikat dan ketenangan kepada kaum Muslimin (QS. al-Anfal: 9–12).',
      'Allah mengingatkan peristiwa ini: “Dan sungguh, Allah telah menolong kamu dalam perang Badar, padahal kamu dalam keadaan lemah. Karena itu bertakwalah kepada Allah, agar kamu mensyukuri-Nya” (QS. Ali ‘Imran: 123).',
      'Badar menunjukkan bahwa puasa tidak membuat umat Islam pasif. Justru di bulan ini para sahabat menunjukkan keteguhan, kesungguhan, dan tawakal yang luar biasa.',
    ],
    sumber: ['QS. Ali ‘Imran (3): 123–126.', 'QS. al-Anfal (8): 9–12, 41.', 'HR. Muslim no. 1763 (doa Nabi ﷺ di Badar).', 'Ibnu Hisyam, as-Sirah an-Nabawiyah.'],
  },
  {
    id: 'keutamaan-sedekah',
    judul: 'Keutamaan Sedekah di Bulan Ramadan',
    kategori: 'Keutamaan',
    menit: 3,
    isi: [
      'Ibnu ‘Abbas r.a. menggambarkan bahwa Rasulullah ﷺ adalah orang yang paling dermawan, dan beliau paling dermawan di bulan Ramadan, lebih cepat dalam kebaikan daripada angin yang berembus (HR. al-Bukhari no. 6 dan Muslim no. 2308).',
      'Allah mengumpamakan harta yang diinfakkan di jalan-Nya seperti sebutir benih yang menumbuhkan tujuh tangkai, pada setiap tangkai ada seratus biji (QS. al-Baqarah: 261).',
      'Salah satu bentuk sedekah yang khas di bulan ini adalah memberi makan orang yang berbuka. Nabi ﷺ bersabda bahwa siapa yang memberi makan orang yang berpuasa untuk berbuka, ia mendapat pahala seperti pahala orang yang berpuasa itu tanpa mengurangi pahalanya sedikit pun (HR. at-Tirmidzi no. 807).',
      'Sedekah tidak harus besar. Nabi ﷺ bersabda, “Lindungilah dirimu dari neraka meskipun hanya dengan (bersedekah) separuh kurma” (HR. al-Bukhari no. 1417 dan Muslim no. 1016).',
    ],
    sumber: ['QS. al-Baqarah (2): 261.', 'HR. al-Bukhari no. 6, 1417.', 'HR. Muslim no. 1016, 2308.', 'HR. at-Tirmidzi no. 807.'],
  },
  {
    id: 'keutamaan-quran',
    judul: 'Keutamaan Membaca Al-Qur’an',
    kategori: 'Keutamaan',
    menit: 3,
    isi: [
      'Ramadan disebut juga syahrul Qur’an, bulan Al-Qur’an. Setiap malam di bulan Ramadan, Malaikat Jibril menemui Nabi ﷺ untuk bertadarus Al-Qur’an bersama beliau (HR. al-Bukhari no. 6).',
      'Setiap huruf yang dibaca bernilai satu kebaikan, dan satu kebaikan dilipatgandakan menjadi sepuluh. Nabi ﷺ menegaskan, “Aku tidak mengatakan alif lām mīm satu huruf, tetapi alif satu huruf, lām satu huruf, dan mīm satu huruf” (HR. at-Tirmidzi no. 2910).',
      'Bagi yang masih terbata-bata, ada kabar gembira: orang yang membaca Al-Qur’an dengan susah payah mendapat dua pahala (HR. al-Bukhari no. 4937 dan Muslim no. 798).',
      'Al-Qur’an juga akan datang pada hari kiamat sebagai pemberi syafaat bagi pembacanya (HR. Muslim no. 804). Mulailah dari target yang realistis, misalnya beberapa halaman setiap selesai shalat, lalu tingkatkan perlahan.',
    ],
    sumber: ['HR. al-Bukhari no. 6, 4937.', 'HR. Muslim no. 798, 804.', 'HR. at-Tirmidzi no. 2910 (hasan shahih gharib).'],
  },
  {
    id: 'sepuluh-malam',
    judul: 'Sepuluh Malam Terakhir',
    kategori: 'Keutamaan',
    menit: 3,
    isi: [
      '‘Aisyah r.a. menceritakan bahwa ketika memasuki sepuluh hari terakhir Ramadan, Nabi ﷺ menghidupkan malamnya, membangunkan keluarganya, dan mengencangkan sarungnya, yaitu bersungguh-sungguh dalam ibadah (HR. al-Bukhari no. 2024 dan Muslim no. 1174).',
      'Di antara malam-malam ini terdapat Lailatul Qadar, malam yang lebih baik dari seribu bulan (QS. al-Qadr: 3). Seribu bulan setara dengan lebih dari 83 tahun, lebih panjang dari usia kebanyakan manusia.',
      'Sayangnya, sepuluh hari terakhir sering justru menjadi hari tersibuk karena persiapan mudik dan belanja hari raya. Rencanakan persiapan Idulfitri lebih awal agar malam-malam terakhir bisa lebih tenang.',
      'Amalan yang dianjurkan: shalat malam, membaca Al-Qur’an, i’tikaf, doa memohon ampunan, dan sedekah. Fitur Kalender di aplikasi ini menandai sepuluh malam terakhir untuk membantu Anda bersiap.',
    ],
    sumber: ['QS. al-Qadr (97): 1–5.', 'HR. al-Bukhari no. 2024 dan Muslim no. 1174.'],
  },
  {
    id: 'makna-idulfitri',
    judul: 'Makna Idulfitri',
    kategori: 'Idulfitri',
    menit: 3,
    isi: [
      'Kata ‘īd berarti hari yang kembali berulang, dan fithr berarti berbuka atau tidak berpuasa. Idulfitri adalah hari raya berbuka setelah sebulan penuh berpuasa. Sebagian ulama juga mengaitkannya dengan fitrah, yaitu kesucian asal manusia.',
      'Allah memerintahkan agar kita menyempurnakan bilangan puasa dan mengagungkan-Nya (bertakbir) atas petunjuk yang diberikan, agar kita bersyukur (QS. al-Baqarah: 185). Inilah dasar gema takbir di malam dan pagi hari raya.',
      'Hari raya juga hari berbagi. Zakat fitrah diwajibkan agar tidak ada orang miskin yang kelaparan di hari bahagia ini (HR. Abu Dawud no. 1609).',
      'Tradisi silaturahmi dan saling memaafkan di Indonesia sejalan dengan anjuran menyambung tali persaudaraan (HR. al-Bukhari no. 5986). Yang terpenting, semangat Ramadan terus hidup setelah hari raya, termasuk dengan puasa enam hari di bulan Syawal (HR. Muslim no. 1164).',
    ],
    sumber: ['QS. al-Baqarah (2): 185.', 'HR. Abu Dawud no. 1609.', 'HR. al-Bukhari no. 5986.', 'HR. Muslim no. 1164.'],
  },
]
