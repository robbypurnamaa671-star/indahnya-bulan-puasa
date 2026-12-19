package id.indahnyabulanpuasa.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.SystemClock;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;

/**
 * Home-screen widget: Ramadan day, a live countdown to the next prayer time,
 * and today's imsak / berbuka times. It reads the schedule the app computed
 * (SharedPreferences "CapacitorStorage", key "ibp_widget"); it never computes
 * or fetches anything itself, so it works offline.
 */
public class RamadanWidget extends AppWidgetProvider {
    private static final String PREFS = "CapacitorStorage";
    private static final String KEY = "ibp_widget";
    private static final String[] ORDER = {"imsak", "subuh", "terbit", "dzuhur", "ashar", "maghrib", "isya"};
    private static final String[] NAMES = {"Imsak", "Subuh", "Terbit", "Dzuhur", "Ashar", "Maghrib", "Isya"};

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        for (int id : ids) render(context, manager, id);
        scheduleNext(context);
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        String a = intent.getAction();
        if (Intent.ACTION_TIME_CHANGED.equals(a) || Intent.ACTION_TIMEZONE_CHANGED.equals(a) || Intent.ACTION_DATE_CHANGED.equals(a)) {
            updateAll(context);
        }
    }

    @Override
    public void onDisabled(Context context) {
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am != null) am.cancel(updateIntent(context));
    }

    public static void updateAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, RamadanWidget.class));
        if (ids == null || ids.length == 0) return;
        for (int id : ids) render(context, manager, id);
        scheduleNext(context);
    }

    private static JSONObject load(Context context) {
        try {
            SharedPreferences sp = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            String raw = sp.getString(KEY, null);
            return raw == null ? null : new JSONObject(raw);
        } catch (Exception e) {
            return null;
        }
    }

    private static PendingIntent openApp(Context context) {
        Intent i = new Intent(context, MainActivity.class);
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        return PendingIntent.getActivity(context, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static PendingIntent updateIntent(Context context) {
        Intent i = new Intent(context, RamadanWidget.class);
        i.setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE);
        int[] ids = AppWidgetManager.getInstance(context).getAppWidgetIds(new ComponentName(context, RamadanWidget.class));
        i.putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids);
        return PendingIntent.getBroadcast(context, 1, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** Wake shortly after the next event so the countdown moves on to the following one. */
    private static void scheduleNext(Context context) {
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        long now = System.currentTimeMillis();
        long next = now + 30L * 60L * 1000L;
        JSONObject data = load(context);
        long[] ev = nextEvent(data, now);
        if (ev != null && ev[0] + 5000 < next) next = ev[0] + 5000;
        am.set(AlarmManager.RTC, next, updateIntent(context));
    }

    /** Returns {timeMillis, index into ORDER} of the next event, or null. */
    private static long[] nextEvent(JSONObject data, long now) {
        if (data == null) return null;
        JSONArray days = data.optJSONArray("days");
        if (days == null) return null;
        for (int d = 0; d < days.length(); d++) {
            JSONObject day = days.optJSONObject(d);
            if (day == null) continue;
            for (int i = 0; i < ORDER.length; i++) {
                if (i == 2) continue; // skip sunrise for the "next prayer" countdown
                long t = day.optLong(ORDER[i], 0);
                if (t > now) return new long[] {t, i};
            }
        }
        return null;
    }

    private static long nextOf(JSONObject data, String key, long now) {
        JSONArray days = data.optJSONArray("days");
        if (days == null) return 0;
        for (int d = 0; d < days.length(); d++) {
            JSONObject day = days.optJSONObject(d);
            if (day != null && day.optLong(key, 0) > now) return day.optLong(key, 0);
        }
        return 0;
    }

    private static int ramadanDayFor(JSONObject data, long now, SimpleDateFormat dayFmt) {
        JSONArray days = data.optJSONArray("days");
        if (days == null) return 0;
        String today = dayFmt.format(new Date(now));
        for (int d = 0; d < days.length(); d++) {
            JSONObject day = days.optJSONObject(d);
            if (day != null && today.equals(day.optString("date"))) return day.optInt("ramadanDay", 0);
        }
        return 0;
    }

    static void render(Context context, AppWidgetManager manager, int id) {
        RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.widget_ramadan);
        v.setOnClickPendingIntent(R.id.widget_root, openApp(context));
        JSONObject data = load(context);
        long now = System.currentTimeMillis();
        long[] ev = nextEvent(data, now);
        if (data == null || ev == null) {
            v.setTextViewText(R.id.widget_title, "Indahnya Bulan Puasa");
            v.setTextViewText(R.id.widget_label, data == null ? "Buka aplikasi dan atur lokasi" : "Buka aplikasi untuk memperbarui jadwal");
            v.setViewVisibility(R.id.widget_countdown, View.GONE);
            v.setTextViewText(R.id.widget_times, "");
            manager.updateAppWidget(id, v);
            return;
        }
        String tzId = data.optString("tz", "");
        TimeZone tz = tzId.isEmpty() ? TimeZone.getDefault() : TimeZone.getTimeZone(tzId);
        SimpleDateFormat hm = new SimpleDateFormat("HH:mm", Locale.US);
        hm.setTimeZone(tz);
        SimpleDateFormat dayFmt = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
        dayFmt.setTimeZone(tz);

        int rd = ramadanDayFor(data, now, dayFmt);
        String loc = data.optString("location", "");
        v.setTextViewText(R.id.widget_title, rd > 0 ? "Ramadan hari ke-" + rd : (loc.isEmpty() ? "Indahnya Bulan Puasa" : loc));

        int idx = (int) ev[1];
        String name = NAMES[idx];
        boolean berbuka = rd > 0 && "maghrib".equals(ORDER[idx]);
        v.setTextViewText(R.id.widget_label, (berbuka ? "Berbuka" : name) + " pukul " + hm.format(new Date(ev[0])) + " · dalam");
        v.setViewVisibility(R.id.widget_countdown, View.VISIBLE);
        long base = SystemClock.elapsedRealtime() + (ev[0] - now);
        v.setChronometer(R.id.widget_countdown, base, null, true);
        v.setChronometerCountDown(R.id.widget_countdown, true);

        long imsak = nextOf(data, "imsak", now);
        long maghrib = nextOf(data, "maghrib", now);
        StringBuilder sb = new StringBuilder();
        if (imsak > 0) sb.append("Imsak ").append(hm.format(new Date(imsak)));
        if (maghrib > 0) {
            if (sb.length() > 0) sb.append("   ·   ");
            sb.append(rd > 0 ? "Berbuka " : "Maghrib ").append(hm.format(new Date(maghrib)));
        }
        v.setTextViewText(R.id.widget_times, sb.toString());
        manager.updateAppWidget(id, v);
    }
}
