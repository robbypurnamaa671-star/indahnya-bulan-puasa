// Feeds the Android home-screen widget. The widget is native code that reads
// this JSON from SharedPreferences ("CapacitorStorage", key "ibp_widget") and
// shows the next event with a live countdown. Nothing leaves the device.
import { Capacitor, registerPlugin } from '@capacitor/core'
import { Preferences } from '@capacitor/preferences'
import { ramadanDay, ramadanFor } from '../lib/hijri'
import { calSettings, timesFor, tzOf } from '../lib/schedule'
import { addDays, dayKey } from '../lib/time'
import type { AppData } from './store'

interface WidgetBridgePlugin {
  refresh(): Promise<void>
}
const WidgetBridge = registerPlugin<WidgetBridgePlugin>('WidgetBridge')

export function widgetPayload(d: AppData, now: number) {
  const s = d.settings
  const tz = tzOf(s)
  const today = dayKey(now, tz)
  const days = []
  for (let i = 0; i < 4; i++) {
    const k = addDays(today, i)
    const t = timesFor(k, s)
    if (!t) break
    const rd = ramadanDay(k, ramadanFor(k, calSettings(s)))
    days.push({ date: k, ramadanDay: rd, ...t })
  }
  return { v: 1, location: s.locName, tz: tz ?? Intl.DateTimeFormat().resolvedOptions().timeZone, updatedAt: now, days }
}

export async function syncWidget(d: AppData) {
  if (!Capacitor.isNativePlatform()) return
  try {
    await Preferences.set({ key: 'ibp_widget', value: JSON.stringify(widgetPayload(d, Date.now())) })
    await WidgetBridge.refresh()
  } catch {
    /* widget is optional */
  }
}
