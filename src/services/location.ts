import { Capacitor } from '@capacitor/core'

/** One-shot position. Uses the Capacitor plugin on Android (no network needed for GPS). */
export async function getCurrentPosition(): Promise<{ lat: number; lng: number } | { error: string }> {
  try {
    if (Capacitor.isNativePlatform()) {
      const { Geolocation } = await import('@capacitor/geolocation')
      let perm = await Geolocation.checkPermissions()
      if (perm.location !== 'granted' && perm.coarseLocation !== 'granted') perm = await Geolocation.requestPermissions({ permissions: ['coarseLocation'] })
      if (perm.location !== 'granted' && perm.coarseLocation !== 'granted') return { error: 'Izin lokasi ditolak. Pilih kota dari daftar atau isi koordinat manual.' }
      const p = await Geolocation.getCurrentPosition({ enableHighAccuracy: false, timeout: 20000, maximumAge: 600000 })
      return { lat: p.coords.latitude, lng: p.coords.longitude }
    }
    if (!navigator.geolocation) return { error: 'Perangkat tidak mendukung lokasi. Pilih kota dari daftar.' }
    return await new Promise((res) =>
      navigator.geolocation.getCurrentPosition(
        (p) => res({ lat: p.coords.latitude, lng: p.coords.longitude }),
        (e) => res({ error: e.code === 1 ? 'Izin lokasi ditolak. Pilih kota dari daftar atau isi koordinat manual.' : 'Lokasi tidak dapat ditemukan. Pastikan GPS aktif, atau pilih kota dari daftar.' }),
        { timeout: 20000, maximumAge: 600000 },
      ),
    )
  } catch {
    return { error: 'Lokasi tidak dapat ditemukan. Pastikan GPS aktif, atau pilih kota dari daftar.' }
  }
}
