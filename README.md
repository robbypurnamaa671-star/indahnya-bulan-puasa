# Indahnya Bulan Puasa

Aplikasi Android pendamping Ramadan yang **sepenuhnya offline**: jadwal imsakiyah & shalat, Al-Qur'an 30 juz dengan terjemahan Indonesia, target khatam, catatan ibadah, dzikir & tasbih, kalender Ramadan, jurnal, sedekah & zakat, fidyah, persiapan Idulfitri, doa, panduan ibadah, Asmaul Husna, artikel, dan arah kiblat.

Tidak ada server, akun, iklan, analitik, maupun API berbayar. Semua data tersimpan di perangkat. Izin `INTERNET` dihapus dari manifest.

## Fitur

| Bagian | Isi |
|---|---|
| Beranda | Sapaan, tanggal Hijriah + Masehi, hari ke‑berapa Ramadan, hitung mundur berbuka & imsak, jadwal shalat hari ini, ringkasan ibadah, ayat pilihan, doa harian, pintasan |
| Jadwal | Imsak, Subuh, Terbit, Dzuhur, Ashar, Maghrib, Isya dihitung lokal (adhan-js). Lokasi GPS (perkiraan) atau pilih dari ~88 kota / koordinat manual. Metode: Kemenag RI (20°/18° + ihtiyat), Muhammadiyah, JAKIM, MUIS, MWL, Umm al‑Qura, Mesir, ISNA. Mazhab Ashar, zona waktu, koreksi menit per waktu, tabel imsakiyah sebulan |
| Al-Qur'an | 114 surah, 6.236 ayat, teks Utsmani + terjemahan Kemenag. Terakhir dibaca, penanda, catatan per ayat, riwayat, cari surah & terjemahan, navigasi juz, ukuran teks, mode malam. Struktur siap untuk audio di masa depan |
| Target khatam | 1–3 kali khatam atau target sendiri, juz/halaman per hari, progres manual, statistik |
| Catatan ibadah | Daftar kebiasaan yang bisa diubah, kalender aktivitas, tanpa poin/gamifikasi dan tanpa nada menghakimi |
| Dzikir | Tasbih digital (33/100/custom), konfirmasi reset, getar opsional, riwayat & statistik, dzikir pagi & petang |
| Kalender | Bulanan & daftar Ramadan, Jumat, 10 malam terakhir, Idulfitri, catatan + pengingat per hari, penyesuaian tanggal Hijriah manual |
| Jurnal | Tulis/ubah/hapus, simpan draf otomatis, cari, filter tanggal, favorit, pertanyaan refleksi |
| Sedekah & zakat | Catatan sedekah, kalkulator zakat mal (harga emas & nisab diisi pengguna), kalkulator fidyah (nilai per hari diisi pengguna), disertai catatan perbedaan pendapat |
| Lainnya | Persiapan Idulfitri, doa (14 kategori), 12 panduan ibadah, Asmaul Husna, artikel, kompas kiblat, pengingat lokal (bisa diatur satu per satu), cadangan & pulihkan JSON, widget layar utama |

## Teknologi

React 19 + TypeScript + Vite 8 + Tailwind CSS 4, dibungkus Capacitor 8 untuk Android.
Plugin Capacitor: app, filesystem, geolocation, haptics, keyboard, local-notifications, preferences, share, clipboard, splash-screen. Widget Android ditulis dalam Java (`RamadanWidget`, `WidgetBridgePlugin`).

Data disimpan di IndexedDB (`indahnya-bulan-puasa`) dengan cadangan `localStorage`.

## Membangun APK di Android Studio

Kebutuhan: Node.js 20+, Android Studio (JDK 21, Android SDK 36).

```bash
npm install
npm run android:sync     # build web + salin ke proyek Android
npm run android:open     # buka di Android Studio
```

Lalu di Android Studio: **Build → Build App Bundle(s) / APK(s)**, atau jalankan langsung ke perangkat.
Untuk rilis Play Store, buat keystore sendiri lewat **Build → Generate Signed App Bundle**.

ID aplikasi: `id.indahnyabulanpuasa.app`.

Perintah lain:

```bash
npm run dev      # pratinjau di browser
npm test         # 23 uji Vitest (jadwal, hijriah, khatam, zakat, dll.)
npm run lint
npm run data     # membuat ulang public/quran/* dan src/data/quran-meta.json
node scripts/smoke-test.mjs http://localhost:4173/ ./shots   # uji tampilan (butuh Chrome)
```

## Sumber konten & lisensi

- **Teks Al-Qur'an & terjemahan**: paket npm `quran-json` (CC BY‑SA 4.0) — teks Utsmani dari King Fahd Complex melalui QuranEnc, terjemahan Kementerian Agama RI (edisi 2019) melalui QuranEnc. Nomor catatan kaki dihapus dari terjemahan.
- **Pembagian juz & halaman**: `quran-meta` (MIT).
- **Jadwal shalat & kiblat**: `adhan` (MIT). Parameter Kemenag: Subuh 20°, Isya 18°, ihtiyat 2 menit, imsak 10 menit sebelum Subuh.
- **Tanggal Hijriah**: kalender Umm al‑Qura bawaan `Intl`. Ini perkiraan, bukan keputusan resmi; pengguna bisa menggeser tanggal atau mengisi tanggal 1 Ramadan / 1 Syawal sesuai sidang isbat.
- **Doa, dzikir, panduan, artikel**: disusun dari ayat Al-Qur'an dan hadits yang dicantumkan sumbernya di setiap item. Perbedaan pendapat (khilafiyah) disebutkan bila ada.
- Font: Plus Jakarta Sans, Amiri, Amiri Quran (SIL OFL).

Aplikasi ini bukan fatwa. Untuk zakat, fidyah, dan penentuan hari raya, rujuk lembaga atau ulama setempat.

## Privasi

- Tidak ada koneksi internet; lokasi hanya dipakai di perangkat untuk menghitung jadwal & kiblat.
- `allowBackup=false` dan aturan ekstraksi data, jadi data tidak ikut cadangan cloud Android. Gunakan menu **Lainnya → Cadangan & data** untuk menyimpan file JSON sendiri.

## Catatan

APK debug (`indahnya-bulan-puasa-debug.apk`) sudah dibangun dan diperiksa: tanpa izin `INTERNET`, targetSdk 36. Untuk Play Store tetap buat App Bundle bertanda tangan dengan keystore Anda sendiri di Android Studio. Build pertama di Android Studio akan mengunduh Gradle & SDK.
