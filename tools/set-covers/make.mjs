// สร้างปก SET 1280x720 ลง public/sets/ จากปกคอร์สใน SET · รันเองเมื่อมี SET ใหม่: node tools/set-covers/make.mjs
// สร้างเฉพาะ SET ที่ยังไม่มีไฟล์ปก ไม่เขียนทับปกที่มีอยู่ (เจ้าของออกแบบเองได้) · อยากสร้างใหม่ให้ลบไฟล์ปกนั้นก่อน
// --crops <ไฟล์.png> = แผ่นรวมปกหนังสือที่ตัดจากทุกคอร์ส ไว้ตรวจกรอบตัด
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = fileURLToPath(new URL('../../', import.meta.url))
const read = (path) => JSON.parse(readFileSync(join(ROOT, path), 'utf8'))
const sets = read('content/sets.json')
const courses = new Map(read('content/courses.json').map((c) => [c.slug, c]))
const titles = read('tools/set-covers/titles.json')
const url = (path) => pathToFileURL(join(ROOT, path)).href

// กรอบปกหนังสือบนปกคอร์ส 1280x720 [x, y, กว้าง, สูง] · แต่ละแม่แบบวางไม่ตรงกัน
const CROP = { prathom: [46, 74, 387, 548], mton: [44, 73, 391, 554], mplai: [31, 70, 398, 560] }
const CROP_BY_SLUG = {}
const cropOf = (c) => CROP_BY_SLUG[c.slug] ?? CROP[c.group]
const BACKGROUND = { prathom: '#d3b0ea', mton: '#8aa2e4', mplai: '#99d9f5' }
const KIND = { foundation: 'ปูพื้นฐาน', practice: 'ตะลุยโจทย์' }
const FONT = 'https://fonts.googleapis.com/css2?family=Mitr:wght@600;700&display=block'

function book(course, left, top, width) {
  const [x, y, w, h] = cropOf(course)
  const k = width / w
  return `<div class="book" style="left:${left}px;top:${top}px;width:${width}px;height:${h * k}px"><img src="${url('public' + course.coverImage)}" style="width:${1280 * k}px;left:${-x * k}px;top:${-y * k}px"></div>`
}

/** แถวหนังสือไม่ซ้อนกัน จัดกึ่งกลางพื้นที่ล่างซ้าย (x 40-860, y 322-662) */
function shelf(members) {
  const n = members.length
  const perRow = n <= 4 ? [n] : [Math.ceil(n / 2), Math.floor(n / 2)]
  const width = n <= 2 ? 215 : n <= 4 ? 190 : 112
  const gap = n <= 4 ? 18 : 16
  const heightOf = (c) => (width * cropOf(c)[3]) / cropOf(c)[2]
  const height = Math.max(...members.map(heightOf))
  const top = 322 + (340 - (perRow.length * height + (perRow.length - 1) * 14)) / 2
  let i = 0
  return perRow
    .flatMap((count, row) => {
      const left = 40 + (820 - (count * width + (count - 1) * gap)) / 2
      return Array.from({ length: count }, (_, col) => book(members[i++], left + col * (width + gap), top + row * (height + 14), width))
    })
    .join('')
}

// ขอบกระดาษฉีก สุ่มแบบคงที่ สร้างกี่ครั้งก็ได้รูปเดิม
function torn() {
  let r = 7
  const jag = () => (((r = (r * 37 + 11) % 101) / 101) * 2.6).toFixed(2)
  const top = []
  const bottom = []
  for (let x = 0; x <= 100; x += 2) {
    top.push(`${x}% ${jag()}%`)
    bottom.unshift(`${x}% ${(100 - jag()).toFixed(2)}%`)
  }
  return `polygon(${[...top, ...bottom]})`
}

const page = (body, width = 1280, height = 720) => `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="${FONT}"><style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:${width}px;height:${height}px;overflow:hidden;position:relative;background:#f0efed;font-family:Mitr;color:#0b2b33}
div,img{position:absolute}
.book{overflow:hidden;border-radius:10px;box-shadow:0 12px 22px #0005}
.book img{max-width:none}
.line{display:flex;align-items:center;gap:26px;white-space:nowrap;left:50px}
.line span{display:block}
.big{font-weight:700;-webkit-text-stroke:18px #fff;paint-order:stroke fill;filter:drop-shadow(0 6px 0 #0b2b3333)}
</style>${body}`

function cover(set, members) {
  return page(`
<div style="left:0;right:0;top:48px;bottom:36px;background:radial-gradient(#fff6 1px,transparent 1.5px) 0 0/9px 9px,${BACKGROUND[set.group]};clip-path:${torn()}"></div>
<img src="${url('public/spine-peak-logo.png')}" style="width:150px;right:14px;top:-28px">
<div class="line" style="top:58px">
  <span class="big" style="font-size:122px;line-height:1.15;color:#e8487f">SET</span>
  <span style="font-weight:600;font-size:44px;line-height:1.65;background:#ffe36e;border-radius:16px;padding:0 28px;transform:rotate(-3deg);box-shadow:0 6px 0 #0b2b3333">${KIND[set.kind]}</span>
</div>
<div style="left:870px;top:96px;white-space:nowrap;font-weight:600;font-size:34px;line-height:1.8;background:#0b2b33;color:#fff;border-radius:60px;padding:0 28px;transform:rotate(3deg)">รวม ${members.length} คอร์ส</div>
<div class="line" style="top:184px"><span id="title" class="big" style="font-size:112px;line-height:1.2">${titles[set.code]}</span></div>
${shelf(members)}
<img src="${url('public/kru-nam-hero.png')}" style="width:540px;right:-100px;bottom:36px;filter:drop-shadow(0 0 3px #fff) drop-shadow(0 10px 14px #0004)">
<script>
// ชื่อยาวย่อให้พอดี ไม่ให้ชนรูปครู
document.fonts.ready.then(() => { const t = document.getElementById('title'); for (let s = 112; s > 50 && t.offsetWidth > 860; s -= 2) t.style.fontSize = s + 'px' })
</script>`)
}

function browser() {
  const found = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
  ].find((p) => p && existsSync(p))
  if (!found) throw new Error('ไม่พบ Chrome / Edge · ตั้ง CHROME_PATH')
  return found
}

function shoot(html, target, work, width = 1280, height = 720) {
  const source = join(work, 'page.html')
  writeFileSync(source, html)
  rmSync(target, { force: true })
  execFileSync(browser(), ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', `--user-data-dir=${join(work, 'profile')}`, `--window-size=${width},${height}`, '--virtual-time-budget=15000', `--screenshot=${target}`, pathToFileURL(source).href], { stdio: 'ignore' })
  if (!existsSync(target)) throw new Error('ถ่ายภาพไม่สำเร็จ: ' + target)
}

// ตรวจข้อมูลครบก่อนสร้างรูปแรก
const target = (set) => join(ROOT, 'public', 'sets', `${set.slug}.png`)
const crops = process.argv.includes('--crops')
const jobs = sets.filter((set) => crops || !existsSync(target(set))).map((set) => {
  if (!titles[set.code]) throw new Error(`${set.code}: ยังไม่มีชื่อสั้นใน tools/set-covers/titles.json`)
  const members = set.courseSlugs.map((slug) => {
    const c = courses.get(slug)
    if (!c?.coverImage || !existsSync(join(ROOT, 'public', c.coverImage))) throw new Error(`${set.code}: คอร์ส ${slug} ไม่มีรูปปก`)
    return c
  })
  if (members.length > 10) throw new Error(`${set.code}: เกิน 10 คอร์ส การจัดวางยังไม่รองรับ`)
  return { set, members }
})
// ต่อฟอนต์ไม่ได้ต้องหยุด ไม่งั้นได้ปกฟอนต์สำรองแบบเงียบ ๆ
if (jobs.length > 0 && !(await fetch(FONT)).ok) throw new Error('โหลดฟอนต์ Mitr จาก Google Fonts ไม่ได้')

const work = mkdtempSync(join(tmpdir(), 'set-covers-'))
try {
  const flag = process.argv.indexOf('--crops')
  if (flag > 0) {
    const all = [...courses.values()]
    const height = Math.ceil(all.length / 8) * 250
    const cells = all.map((c, i) => `<div style="left:${(i % 8) * 200}px;top:${Math.floor(i / 8) * 250}px">${book(c, 15, 5, 160)}<div style="left:5px;top:232px;font:10px sans-serif;white-space:nowrap">${c.slug}</div></div>`)
    shoot(page(cells.join(''), 1600, height), resolve(process.argv[flag + 1]), work, 1600, height)
  } else {
    mkdirSync(join(ROOT, 'public', 'sets'), { recursive: true })
    for (const { set, members } of jobs) shoot(cover(set, members), target(set), work)
    console.log(`สร้างปก SET ${jobs.length} ใบ ใน public/sets/ · ข้าม ${sets.length - jobs.length} ใบที่มีปกอยู่แล้ว`)
  }
} finally {
  rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
