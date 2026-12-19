// Builds the offline Qur'an data shipped inside the app.
// Sources (see README "Sumber konten"):
//  - Arabic Uthmani text + Indonesian translation (Kementerian Agama RI, via QuranEnc.com)
//    from the `quran-json` package by Risan Bagja Pradana (CC BY-SA 4.0).
//  - Juz / mushaf page boundaries (Madinah mushaf, 604 pages) from `quran-meta` (MIT).
// Run: npm run data
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { JuzList, PageList } from 'quran-meta/hafs'

const require = createRequire(import.meta.url)
const src = require('quran-json/dist/quran_id.json')
const out = path.resolve('public/quran')
fs.mkdirSync(out, { recursive: true })

// QuranEnc's Kemenag text carries footnote markers like "menginfakkan6)" whose
// footnote bodies are not in the dataset; the markers are removed.
const clean = (t) => t.replace(/\s*\d+\)/g, '').replace(/\s{2,}/g, ' ').trim()

if (src.length !== 114) throw new Error('expected 114 surahs')
let total = 0
const surahs = []
const search = []
let start = 1
for (const s of src) {
  if (s.verses.length !== s.total_verses) throw new Error('verse count mismatch ' + s.id)
  s.verses.forEach((v, i) => {
    if (v.id !== i + 1) throw new Error(`order ${s.id}:${v.id}`)
  })
  const verses = s.verses.map((v) => [v.text, clean(v.translation)])
  fs.writeFileSync(path.join(out, `${s.id}.json`), JSON.stringify(verses))
  search.push(verses.map((v) => v[1]))
  surahs.push({ n: s.id, ar: s.name, latin: s.transliteration, arti: s.translation, type: s.type === 'meccan' ? 'Makkiyah' : 'Madaniyah', ayat: s.total_verses, start })
  start += s.total_verses
  total += s.total_verses
}
if (total !== 6236) throw new Error('expected 6236 ayat, got ' + total)
fs.writeFileSync(path.join(out, 'terjemah.json'), JSON.stringify(search))

const juz = JuzList.slice(1, 31)
const pages = PageList.slice(1, 605)
if (juz.length !== 30 || pages.length !== 604) throw new Error('meta lists')
fs.writeFileSync('src/data/quran-meta.json', JSON.stringify({ surahs, juz, pages }))
console.log('ok', total, 'ayat;', fs.readdirSync(out).length, 'files')
