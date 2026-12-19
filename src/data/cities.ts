// Indonesian cities for manual location choice. Coordinates are city centres
// (decimal degrees, rounded); a few kilometres of difference shifts prayer times
// by only seconds. tz: WIB (UTC+7), WITA (UTC+8), WIT (UTC+9).
export interface City {
  name: string
  prov: string
  lat: number
  lng: number
  tz: 'Asia/Jakarta' | 'Asia/Makassar' | 'Asia/Jayapura'
}

const J = 'Asia/Jakarta' as const
const M = 'Asia/Makassar' as const
const P = 'Asia/Jayapura' as const

export const CITIES: City[] = [
  { name: 'Banda Aceh', prov: 'Aceh', lat: 5.5483, lng: 95.3238, tz: J },
  { name: 'Lhokseumawe', prov: 'Aceh', lat: 5.1801, lng: 97.1507, tz: J },
  { name: 'Medan', prov: 'Sumatera Utara', lat: 3.5952, lng: 98.6722, tz: J },
  { name: 'Pematangsiantar', prov: 'Sumatera Utara', lat: 2.9595, lng: 99.0687, tz: J },
  { name: 'Padang', prov: 'Sumatera Barat', lat: -0.9471, lng: 100.4172, tz: J },
  { name: 'Bukittinggi', prov: 'Sumatera Barat', lat: -0.3056, lng: 100.3692, tz: J },
  { name: 'Pekanbaru', prov: 'Riau', lat: 0.5071, lng: 101.4478, tz: J },
  { name: 'Dumai', prov: 'Riau', lat: 1.6667, lng: 101.4472, tz: J },
  { name: 'Batam', prov: 'Kepulauan Riau', lat: 1.1301, lng: 104.0529, tz: J },
  { name: 'Tanjungpinang', prov: 'Kepulauan Riau', lat: 0.9186, lng: 104.4554, tz: J },
  { name: 'Jambi', prov: 'Jambi', lat: -1.6101, lng: 103.6131, tz: J },
  { name: 'Palembang', prov: 'Sumatera Selatan', lat: -2.9761, lng: 104.7754, tz: J },
  { name: 'Pangkalpinang', prov: 'Kepulauan Bangka Belitung', lat: -2.1291, lng: 106.1090, tz: J },
  { name: 'Bengkulu', prov: 'Bengkulu', lat: -3.8004, lng: 102.2655, tz: J },
  { name: 'Bandar Lampung', prov: 'Lampung', lat: -5.3971, lng: 105.2668, tz: J },
  { name: 'Metro', prov: 'Lampung', lat: -5.1131, lng: 105.3067, tz: J },
  { name: 'Serang', prov: 'Banten', lat: -6.1200, lng: 106.1503, tz: J },
  { name: 'Tangerang', prov: 'Banten', lat: -6.1783, lng: 106.6319, tz: J },
  { name: 'Tangerang Selatan', prov: 'Banten', lat: -6.2886, lng: 106.7179, tz: J },
  { name: 'Cilegon', prov: 'Banten', lat: -6.0025, lng: 106.0111, tz: J },
  { name: 'Jakarta Pusat', prov: 'DKI Jakarta', lat: -6.1865, lng: 106.8341, tz: J },
  { name: 'Jakarta Utara', prov: 'DKI Jakarta', lat: -6.1384, lng: 106.8634, tz: J },
  { name: 'Jakarta Barat', prov: 'DKI Jakarta', lat: -6.1674, lng: 106.7637, tz: J },
  { name: 'Jakarta Selatan', prov: 'DKI Jakarta', lat: -6.2615, lng: 106.8106, tz: J },
  { name: 'Jakarta Timur', prov: 'DKI Jakarta', lat: -6.2250, lng: 106.9004, tz: J },
  { name: 'Bogor', prov: 'Jawa Barat', lat: -6.5971, lng: 106.8060, tz: J },
  { name: 'Depok', prov: 'Jawa Barat', lat: -6.4025, lng: 106.7942, tz: J },
  { name: 'Bekasi', prov: 'Jawa Barat', lat: -6.2383, lng: 106.9756, tz: J },
  { name: 'Karawang', prov: 'Jawa Barat', lat: -6.3227, lng: 107.3376, tz: J },
  { name: 'Bandung', prov: 'Jawa Barat', lat: -6.9175, lng: 107.6191, tz: J },
  { name: 'Cimahi', prov: 'Jawa Barat', lat: -6.8722, lng: 107.5425, tz: J },
  { name: 'Sukabumi', prov: 'Jawa Barat', lat: -6.9277, lng: 106.9300, tz: J },
  { name: 'Garut', prov: 'Jawa Barat', lat: -7.2279, lng: 107.9087, tz: J },
  { name: 'Tasikmalaya', prov: 'Jawa Barat', lat: -7.3274, lng: 108.2207, tz: J },
  { name: 'Cirebon', prov: 'Jawa Barat', lat: -6.7320, lng: 108.5523, tz: J },
  { name: 'Semarang', prov: 'Jawa Tengah', lat: -6.9667, lng: 110.4167, tz: J },
  { name: 'Surakarta (Solo)', prov: 'Jawa Tengah', lat: -7.5755, lng: 110.8243, tz: J },
  { name: 'Tegal', prov: 'Jawa Tengah', lat: -6.8694, lng: 109.1402, tz: J },
  { name: 'Pekalongan', prov: 'Jawa Tengah', lat: -6.8898, lng: 109.6746, tz: J },
  { name: 'Purwokerto', prov: 'Jawa Tengah', lat: -7.4245, lng: 109.2302, tz: J },
  { name: 'Magelang', prov: 'Jawa Tengah', lat: -7.4797, lng: 110.2177, tz: J },
  { name: 'Kudus', prov: 'Jawa Tengah', lat: -6.8048, lng: 110.8405, tz: J },
  { name: 'Yogyakarta', prov: 'DI Yogyakarta', lat: -7.7956, lng: 110.3695, tz: J },
  { name: 'Surabaya', prov: 'Jawa Timur', lat: -7.2575, lng: 112.7521, tz: J },
  { name: 'Sidoarjo', prov: 'Jawa Timur', lat: -7.4478, lng: 112.7183, tz: J },
  { name: 'Gresik', prov: 'Jawa Timur', lat: -7.1550, lng: 112.6522, tz: J },
  { name: 'Malang', prov: 'Jawa Timur', lat: -7.9666, lng: 112.6326, tz: J },
  { name: 'Kediri', prov: 'Jawa Timur', lat: -7.8480, lng: 112.0178, tz: J },
  { name: 'Madiun', prov: 'Jawa Timur', lat: -7.6298, lng: 111.5239, tz: J },
  { name: 'Jember', prov: 'Jawa Timur', lat: -8.1724, lng: 113.7000, tz: J },
  { name: 'Banyuwangi', prov: 'Jawa Timur', lat: -8.2192, lng: 114.3691, tz: J },
  { name: 'Probolinggo', prov: 'Jawa Timur', lat: -7.7543, lng: 113.2159, tz: J },
  { name: 'Pamekasan', prov: 'Jawa Timur', lat: -7.1568, lng: 113.4746, tz: J },
  { name: 'Pontianak', prov: 'Kalimantan Barat', lat: -0.0263, lng: 109.3425, tz: J },
  { name: 'Singkawang', prov: 'Kalimantan Barat', lat: 0.9060, lng: 108.9872, tz: J },
  { name: 'Palangka Raya', prov: 'Kalimantan Tengah', lat: -2.2161, lng: 113.9135, tz: J },
  { name: 'Sampit', prov: 'Kalimantan Tengah', lat: -2.5313, lng: 112.9496, tz: J },
  { name: 'Banjarmasin', prov: 'Kalimantan Selatan', lat: -3.3186, lng: 114.5944, tz: M },
  { name: 'Banjarbaru', prov: 'Kalimantan Selatan', lat: -3.4572, lng: 114.8103, tz: M },
  { name: 'Samarinda', prov: 'Kalimantan Timur', lat: -0.5022, lng: 117.1536, tz: M },
  { name: 'Balikpapan', prov: 'Kalimantan Timur', lat: -1.2379, lng: 116.8529, tz: M },
  { name: 'Bontang', prov: 'Kalimantan Timur', lat: 0.1333, lng: 117.5000, tz: M },
  { name: 'Tanjung Selor', prov: 'Kalimantan Utara', lat: 2.8375, lng: 117.3653, tz: M },
  { name: 'Tarakan', prov: 'Kalimantan Utara', lat: 3.3000, lng: 117.6333, tz: M },
  { name: 'Denpasar', prov: 'Bali', lat: -8.6705, lng: 115.2126, tz: M },
  { name: 'Mataram', prov: 'Nusa Tenggara Barat', lat: -8.5833, lng: 116.1167, tz: M },
  { name: 'Bima', prov: 'Nusa Tenggara Barat', lat: -8.4606, lng: 118.7270, tz: M },
  { name: 'Kupang', prov: 'Nusa Tenggara Timur', lat: -10.1772, lng: 123.6070, tz: M },
  { name: 'Makassar', prov: 'Sulawesi Selatan', lat: -5.1477, lng: 119.4327, tz: M },
  { name: 'Parepare', prov: 'Sulawesi Selatan', lat: -4.0135, lng: 119.6255, tz: M },
  { name: 'Palopo', prov: 'Sulawesi Selatan', lat: -2.9925, lng: 120.1969, tz: M },
  { name: 'Kendari', prov: 'Sulawesi Tenggara', lat: -3.9985, lng: 122.5129, tz: M },
  { name: 'Palu', prov: 'Sulawesi Tengah', lat: -0.8917, lng: 119.8707, tz: M },
  { name: 'Mamuju', prov: 'Sulawesi Barat', lat: -2.6748, lng: 118.8885, tz: M },
  { name: 'Gorontalo', prov: 'Gorontalo', lat: 0.5435, lng: 123.0568, tz: M },
  { name: 'Manado', prov: 'Sulawesi Utara', lat: 1.4748, lng: 124.8421, tz: M },
  { name: 'Bitung', prov: 'Sulawesi Utara', lat: 1.4404, lng: 125.1217, tz: M },
  { name: 'Ambon', prov: 'Maluku', lat: -3.6954, lng: 128.1814, tz: P },
  { name: 'Tual', prov: 'Maluku', lat: -5.6286, lng: 132.7520, tz: P },
  { name: 'Ternate', prov: 'Maluku Utara', lat: 0.7893, lng: 127.3770, tz: P },
  { name: 'Sofifi', prov: 'Maluku Utara', lat: 0.7373, lng: 127.5588, tz: P },
  { name: 'Jayapura', prov: 'Papua', lat: -2.5337, lng: 140.7181, tz: P },
  { name: 'Manokwari', prov: 'Papua Barat', lat: -0.8615, lng: 134.0620, tz: P },
  { name: 'Sorong', prov: 'Papua Barat Daya', lat: -0.8762, lng: 131.2558, tz: P },
  { name: 'Fakfak', prov: 'Papua Barat', lat: -2.9264, lng: 132.2962, tz: P },
  { name: 'Nabire', prov: 'Papua Tengah', lat: -3.3667, lng: 135.4833, tz: P },
  { name: 'Timika', prov: 'Papua Tengah', lat: -4.5467, lng: 136.8883, tz: P },
  { name: 'Wamena', prov: 'Papua Pegunungan', lat: -4.0961, lng: 138.9481, tz: P },
  { name: 'Merauke', prov: 'Papua Selatan', lat: -8.4932, lng: 140.4018, tz: P },
]

export const TZ_OPTIONS = [
  { value: 'auto', label: 'Ikuti perangkat' },
  { value: 'Asia/Jakarta', label: 'WIB (UTC+7)' },
  { value: 'Asia/Makassar', label: 'WITA (UTC+8)' },
  { value: 'Asia/Jayapura', label: 'WIT (UTC+9)' },
] as const

export const tzShort = (tz?: string) => (tz === 'Asia/Jakarta' ? 'WIB' : tz === 'Asia/Makassar' ? 'WITA' : tz === 'Asia/Jayapura' ? 'WIT' : '')

/** Best guess of the Indonesian zone for a longitude (used after GPS). */
export function guessTz(lng: number, lat: number): City['tz'] {
  if (lng >= 127 || (lng > 125 && lat < -2)) return P
  // Kalimantan Barat & Tengah are WIB; the rest from ~114.5°E is WITA
  if (lng >= 114.5 || (lng >= 115 && lat < -7.5)) return M
  return J
}
