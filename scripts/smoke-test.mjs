// End-to-end smoke test in a phone-sized Chrome window with a fixed clock
// inside Ramadan 1448 H (19 Feb 2027, 14:00 WIB = Ramadan day 12).
// Usage: npm run build && npx vite preview --port 4173 &
//        node scripts/smoke-test.mjs [url] [screenshotDir]
import { chromium } from 'playwright-core'
import fs from 'node:fs'

const URL = process.argv[2] ?? 'http://localhost:4173/'
const SHOTS = process.argv[3] ?? ''
const CHROME = process.env.CHROME ?? '/usr/bin/google-chrome'
const results = []
const errors = []
const ok = (name, cond, extra = '') => {
  results.push({ name, pass: !!cond })
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? '  ' + extra : ''}`)
}

const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] })
const ctx = await browser.newContext({ viewport: { width: 393, height: 851 }, deviceScaleFactor: 2.75, isMobile: true, hasTouch: true, acceptDownloads: true, locale: 'id-ID', timezoneId: 'Asia/Jakarta', colorScheme: 'light' })
const page = await ctx.newPage()
await page.clock.install({ time: new Date('2027-02-19T07:00:00Z') })
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
page.on('pageerror', (e) => errors.push(e.message))
page.setDefaultTimeout(8000)
const external = []
ctx.on('request', (r) => !r.url().startsWith(new globalThis.URL(URL).origin) && !r.url().startsWith('data:') && !r.url().startsWith('blob:') && external.push(r.url()))
process.on('uncaughtException', async (e) => {
  console.error('ERROR', e.message)
  await page.screenshot({ path: '/tmp/smoke-fail.png' }).catch(() => {})
  console.error('URL', page.url())
  process.exit(2)
})

let n = 0
const shot = async (name, full = false) => {
  if (!SHOTS) return
  fs.mkdirSync(SHOTS, { recursive: true })
  await page.locator('.pointer-events-auto.anim-pop').first().waitFor({ state: 'detached', timeout: 5000 }).catch(() => {})
  await page.waitForTimeout(450)
  await page.screenshot({ path: `${SHOTS}/${String(++n).padStart(2, '0')}-${name}.png`, fullPage: full })
}
const data = () => page.evaluate(() => new Promise((res) => {
  const r = indexedDB.open('indahnya-bulan-puasa')
  r.onsuccess = () => { const g = r.result.transaction('kv').objectStore('kv').get('data'); g.onsuccess = () => res(g.result) }
}))
const go = async (hash) => {
  await page.evaluate((h) => (location.hash = h), hash)
  await page.waitForTimeout(500)
}
const btn = (name) => page.getByRole('button', { name, exact: true }).first()
const text = (t) => page.getByText(t, { exact: false }).first()
const seen = (t, timeout = 3000) => text(t).waitFor({ state: 'visible', timeout }).then(() => true, () => false)
const confirm = async (label) => {
  await page.getByRole('alertdialog').getByRole('button', { name: label, exact: true }).click()
  await page.waitForTimeout(300)
}
const dialog = () => page.getByRole('dialog').last()
const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
const flush = () => page.waitForTimeout(500)

// ---------- onboarding ----------
await page.goto(URL)
await page.waitForLoadState('networkidle')
ok('onboarding: welcome', await seen('Teman digital Anda'))
await shot('welcome')
await btn('Mulai').click()
ok('onboarding: location', await seen('Di mana Anda berada?'))
await page.getByPlaceholder('Cari kota atau provinsi').fill('jakarta pusat')
await shot('pilih-lokasi')
await page.getByRole('button', { name: /Jakarta Pusat/ }).click()
ok('onboarding: done', await seen('Siap menyambut Ramadan'))
await btn('Masuk ke beranda').click()

// ---------- home ----------
ok('home: greeting', await seen('Assalamu’alaikum'))
ok('home: ramadan day 12', await seen('Ramadan Hari ke-12'))
ok('home: hijri date', await seen('12 Ramadan 1448 H'))
ok('home: berbuka countdown', await seen('Berbuka puasa tinggal'))
ok('home: ayat pilihan loaded', await page.locator('.arab').first().isVisible())
ok('home: no horizontal overflow', (await overflow()) <= 0)
await shot('beranda')
await page.mouse.wheel(0, 900)
await shot('beranda-bawah')
await page.mouse.wheel(0, -2000)

// ---------- jadwal ----------
await page.getByRole('link', { name: 'Jadwal' }).click()
ok('jadwal: times', await seen('Maghrib'))
ok('jadwal: method shown', await seen('Kementerian Agama RI'))
ok('jadwal: next is Ashar', await seen('Menuju Ashar'))
await shot('jadwal')
await go('#/jadwal/imsakiyah')
ok('imsakiyah: 29 days', (await page.locator('tbody tr').count()) === 29)
await shot('imsakiyah')

// ---------- quran ----------
await page.getByRole('link', { name: 'Al-Qur’an' }).click()
await seen('Al-Fatihah')
const surahCount = await page.locator('button:has(.ayah-no)').count()
ok('quran: 114 surah', surahCount === 114, String(surahCount))
await shot('quran')
await page.getByRole('button', { name: /Al-Baqarah/ }).first().click()
ok('reader: Al-Baqarah loaded', await seen('Sapi Betina'))
ok('reader: kemenag translation', await seen('Kitab (Alquran) ini tidak ada keraguan padanya'))
await page.locator('#a5').scrollIntoViewIfNeeded()
await page.waitForTimeout(400)
await shot('baca-surah')
await btn('Tandai terakhir dibaca').click()
await page.getByRole('button', { name: 'Tandai favorit' }).nth(1).click()
await page.getByRole('button', { name: 'Menu ayat 3', exact: true }).click()
await btn('Tulis catatan').click()
await dialog().locator('textarea').fill('Infak dari sebagian rezeki, bukan semuanya.')
await dialog().getByRole('button', { name: 'Simpan', exact: true }).click()
await flush()
let d = await data()
ok('db: last read', d.quran.lastRead?.s === 2)
ok('db: bookmark + note', d.quran.bookmarks.length === 1 && d.quran.notes[0]?.a === 3)
await go('#/quran/cari')
await page.getByPlaceholder('Contoh: sabar, puasa, orang tua').fill('diwajibkan atas kamu berpuasa')
ok('search: finds 2:183', await seen('QS. Al-Baqarah (2): 183', 5000))
await shot('cari-ayat')
await go('#/quran')
await page.getByRole('tab', { name: 'Juz' }).click()
ok('quran: juz list', await seen('Juz 30'))

// ---------- khatam ----------
await go('#/khatam')
await btn('Atur target').click()
await dialog().getByRole('button', { name: 'Simpan target' }).click()
for (let j = 1; j <= 12; j++) await page.getByRole('button', { name: `Juz ${j}`, exact: true }).click()
ok('khatam: 12 of 30', await seen('Progres: 12 dari 30 Juz'))
ok('khatam: 40%', await seen('40% selesai.'))
ok('khatam: remaining', await seen('Sisa 18 Juz untuk menyelesaikan target.'))
await btn('Catat bacaan hari ini').click()
await dialog().getByLabel('Jumlah halaman yang dibaca').fill('12')
await dialog().getByLabel('Juz (opsional)').fill('13')
await dialog().getByRole('button', { name: 'Simpan', exact: true }).click()
await shot('khatam')

// ---------- ibadah ----------
await page.getByRole('link', { name: 'Ibadah' }).click()
for (const h of ['Shalat Subuh', 'Shalat Dzuhur', 'Membaca Al-Qur’an', 'Bersedekah', 'Menjaga lisan']) await page.getByRole('checkbox', { name: h }).click()
ok('habit: 5 recorded', await seen('5 aktivitas tercatat'))
await shot('catatan-ibadah')
await go('#/ibadah/kalender')
await shot('kalender-aktivitas')

// ---------- dzikir ----------
await go('#/dzikir')
await shot('dzikir')
await page.getByRole('button', { name: /Subhanallah/ }).first().click()
const tap = page.getByRole('button', { name: /Tambah hitungan/ })
for (let i = 0; i < 33; i++) await tap.click()
ok('tasbih: 33 reached', await seen('Target tercapai'))
await shot('tasbih')
await btn('Reset').click()
await confirm('Reset')
d = await data()
ok('tasbih: reset keeps history', d.dzikir.current.tasbih === 0 && d.dzikir.logs[0].count === 33)
await go('#/dzikir/set/pagi')
ok('dzikir pagi: ayat kursi', await seen('Ayat Kursi'))
await shot('dzikir-pagi')

// ---------- kalender ----------
await go('#/kalender')
ok('kalender: countdown idulfitri', await seen('hari lagi'))
await shot('kalender')
await page.getByRole('tab', { name: 'Daftar Ramadan' }).click()
await shot('kalender-daftar')

// ---------- jurnal ----------
await go('#/jurnal/baru')
await page.getByLabel('Judul').fill('Hari ke-12, belajar sabar')
await page.getByLabel('Pengalaman puasa hari ini').fill('Siang terasa panjang, tapi tilawah setelah Dzuhur menenangkan.')
await page.getByLabel('Hal yang disyukuri').fill('Bisa berbuka bersama keluarga.')
await page.waitForTimeout(900)
d = await data()
ok('jurnal: draft autosaved', d.draft?.title === 'Hari ke-12, belajar sabar')
await shot('jurnal-tulis')
await page.getByRole('button', { name: 'Simpan jurnal' }).click()
ok('jurnal: saved view', await seen('Bisa berbuka bersama keluarga.'))
await shot('jurnal-lihat')
d = await data()
ok('jurnal: stored, draft cleared', d.journal.length === 1 && d.draft === null)

// ---------- sedekah / zakat / fidyah ----------
await go('#/sedekah')
await btn('Catat').click()
await dialog().getByLabel('Jumlah (Rp)').fill('50000')
await dialog().getByLabel('Penerima atau lembaga').fill('Masjid Al-Ikhlas')
await dialog().getByRole('button', { name: 'Simpan', exact: true }).click()
ok('sedekah: total', await seen('Rp50.000'))
await shot('sedekah')
await go('#/zakat')
await page.getByLabel('Harga emas per gram (Rp)').fill('2000000')
await page.getByLabel('Total uang, tabungan & deposito (Rp)').fill('250000000')
await page.getByRole('switch', { name: /haul/ }).click()
ok('zakat: 2.5% of 250 jt', await seen('Rp6.250.000'))
await shot('kalkulator-zakat', true)
await go('#/fidyah')
await page.getByLabel('Jumlah hari puasa yang ditinggalkan').fill('5')
await page.getByLabel('Nilai fidyah per hari (Rp)').fill('60000')
ok('fidyah: total', await seen('Rp300.000'))
await shot('fidyah')

// ---------- idulfitri ----------
await go('#/idulfitri')
await page.getByRole('checkbox', { name: 'Membayar zakat fitrah' }).click()
await page.getByPlaceholder('Misalnya: kue kering 3 toples').fill('Kue kering 3 toples')
await page.getByRole('button', { name: 'Tambah' }).nth(1).click()
ok('idul: checklist progress', await seen('Checklist persiapan · 1/8'))
await shot('idulfitri')

// ---------- content ----------
await go('#/doa')
ok('doa: berbuka', await seen('Dzahabazh zhama'))
await shot('doa')
await go('#/panduan/tarawih')
ok('panduan: khilafiyah', await seen('8 rakaat'))
await shot('panduan-tarawih')
await go('#/asmaul-husna')
ok('asmaul husna: 99', (await page.locator('.ayah-no').count()) === 99)
await shot('asmaul-husna')
await go('#/artikel/sepuluh-malam')
await shot('artikel')
await go('#/kiblat')
ok('kiblat: bearing shown', await seen('295'))
await page.waitForTimeout(2800)
ok('kiblat: no-sensor warning', await seen('Sensor kompas tidak tersedia'))
await shot('kiblat')

// ---------- settings ----------
await go('#/pengaturan/pengingat')
await shot('pengingat')
await go('#/lainnya')
await shot('lainnya')
await go('#/pengaturan')
await page.getByRole('tab', { name: 'Malam' }).click()
await go('#/')
await shot('beranda-malam')
await go('#/quran/1')
await page.waitForTimeout(400)
await shot('baca-malam')
await go('#/jadwal')
await shot('jadwal-malam')

// ---------- backup ----------
await go('#/pengaturan/data')
const [dl] = await Promise.all([page.waitForEvent('download'), btn('Ekspor cadangan (JSON)').click()])
const backup = JSON.parse(fs.readFileSync(await dl.path(), 'utf8'))
ok('backup: valid file', backup.app === 'indahnya-bulan-puasa' && backup.data.journal.length === 1)

// ---------- before Ramadan (today) ----------
const p2 = await ctx.newPage()
await p2.clock.install({ time: new Date('2026-12-19T03:00:00Z') })
await p2.goto(URL)
await p2.waitForTimeout(800)
ok('pre-ramadan: countdown to ramadan', await p2.getByText('Ramadan 1448 H sekitar 51 hari lagi').first().isVisible())
await p2.close()

ok('no console errors', errors.length === 0, errors.slice(0, 3).join(' | '))
ok('no external requests', external.length === 0, external.slice(0, 3).join(' | '))
await browser.close()
const failed = results.filter((r) => !r.pass)
console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
process.exit(failed.length ? 1 : 0)
