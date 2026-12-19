import { Capacitor } from '@capacitor/core'
import { Haptics, ImpactStyle } from '@capacitor/haptics'
import { getData } from './store'

/** Short vibration. `force` is used by the tasbih, which has its own on/off switch. */
export function tick(strong = false, force = false) {
  if (!force && !getData().settings.haptics) return
  try {
    if (Capacitor.isNativePlatform()) Haptics.impact({ style: strong ? ImpactStyle.Heavy : ImpactStyle.Light }).catch(() => {})
    else navigator.vibrate?.(strong ? 60 : 12)
  } catch {
    /* optional */
  }
}
