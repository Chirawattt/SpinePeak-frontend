// สร้าง assets/anuphan-thai-700-og.ttf จาก anuphan-thai-700.woff: ตั้งรหัส PUA ให้ glyph ตามลำดับใน src/og/thai.ts
// เขียนเฉพาะตาราง cmap ใหม่ ตัวอักษรและ glyph เดิมไม่เปลี่ยน · รัน: node tools/og-font/make.mjs
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { inflateSync } from 'node:zlib'
import { OG_GLYPHS, PUA_START } from '../../src/og/thai.ts'

const assets = new URL('../../assets/', import.meta.url)

function readWoff(buf) {
  const tables = new Map()
  for (let i = 0; i < buf.readUInt16BE(12); i++) {
    const at = 44 + i * 20
    const offset = buf.readUInt32BE(at + 4)
    const size = buf.readUInt32BE(at + 8)
    const data = buf.subarray(offset, offset + size)
    tables.set(buf.toString('latin1', at, at + 4), size < buf.readUInt32BE(at + 12) ? inflateSync(data) : Buffer.from(data))
  }
  return tables
}

/** ชื่อ glyph จากตาราง post version 2 */
function glyphIds(post) {
  assert.equal(post.readUInt32BE(0), 0x20000, 'post table ต้องเป็น version 2')
  const count = post.readUInt16BE(32)
  const names = []
  for (let at = 34 + count * 2; at < post.length; at += 1 + post[at]) names.push(post.toString('latin1', at + 1, at + 1 + post[at]))
  return new Map(Array.from({ length: count }, (_, id) => [names[post.readUInt16BE(34 + id * 2) - 258], id]))
}

/** อ่าน cmap subtable format 4 → Map(รหัสตัวอักษร, glyph id) */
function readCmap(cmap) {
  for (let i = 0; i < cmap.readUInt16BE(2); i++) {
    const at = cmap.readUInt32BE(8 + i * 8)
    if (cmap.readUInt16BE(at) !== 4) continue
    const segments = cmap.readUInt16BE(at + 6) / 2
    const map = new Map()
    for (let s = 0; s < segments; s++) {
      const end = cmap.readUInt16BE(at + 14 + s * 2)
      const start = cmap.readUInt16BE(at + 16 + segments * 2 + s * 2)
      const delta = cmap.readUInt16BE(at + 16 + segments * 4 + s * 2)
      const rangeAt = at + 16 + segments * 6 + s * 2
      const range = cmap.readUInt16BE(rangeAt)
      for (let code = start; code <= end && code !== 0xffff; code++) {
        let glyph = range ? cmap.readUInt16BE(rangeAt + range + (code - start) * 2) : code
        if (!range || glyph) glyph = (glyph + delta) & 0xffff
        if (glyph) map.set(code, glyph)
      }
    }
    return map
  }
  throw new Error('ไม่พบ cmap format 4')
}

/** cmap ใหม่ subtable เดียว (Windows BMP, format 4) · segment ละช่วงรหัสและ glyph ที่เรียงติดกัน */
function writeCmap(map) {
  const segments = []
  for (const [code, glyph] of [...map].sort((a, b) => a[0] - b[0])) {
    const last = segments.at(-1)
    if (last && code === last.end + 1 && glyph - code === last.delta) last.end = code
    else segments.push({ start: code, end: code, delta: glyph - code })
  }
  segments.push({ start: 0xffff, end: 0xffff, delta: 1 })
  const n = segments.length
  const length = 16 + n * 8
  const out = Buffer.alloc(12 + length)
  const power = 2 ** Math.floor(Math.log2(n))
  // header + encoding record แล้วตามด้วยหัว format 4
  ;[0, 1, 3, 1, 0, 12, 4, length, 0, n * 2, power * 2, Math.log2(power), (n - power) * 2].forEach((value, i) => out.writeUInt16BE(value, i * 2))
  segments.forEach(({ start, end, delta }, i) => {
    out.writeUInt16BE(end, 26 + i * 2)
    out.writeUInt16BE(start, 28 + n * 2 + i * 2)
    out.writeUInt16BE(delta & 0xffff, 28 + n * 4 + i * 2)
  })
  return out
}

const checksum = (buf) => {
  let sum = 0
  for (let i = 0; i < buf.length; i += 4) sum = (sum + buf.readUInt32BE(i)) >>> 0
  return sum
}

function writeSfnt(tables) {
  const tags = [...tables.keys()].sort()
  const power = 2 ** Math.floor(Math.log2(tags.length))
  const header = Buffer.alloc(12 + tags.length * 16)
  header.writeUInt32BE(0x00010000, 0)
  ;[tags.length, power * 16, Math.log2(power), (tags.length - power) * 16].forEach((value, i) => header.writeUInt16BE(value, 4 + i * 2))
  tables.get('head').writeUInt32BE(0, 8) // checkSumAdjustment ต้องเป็น 0 ตอนคิด checksum
  let offset = header.length
  const bodies = tags.map((tag, i) => {
    const data = tables.get(tag)
    const padded = Buffer.alloc(Math.ceil(data.length / 4) * 4)
    data.copy(padded)
    header.write(tag, 12 + i * 16, 'latin1')
    header.writeUInt32BE(checksum(padded), 16 + i * 16)
    header.writeUInt32BE(offset, 20 + i * 16)
    header.writeUInt32BE(data.length, 24 + i * 16)
    offset += padded.length
    return padded
  })
  const font = Buffer.concat([header, ...bodies])
  const headAt = header.readUInt32BE(20 + tags.indexOf('head') * 16)
  font.writeUInt32BE((0xb1b0afba - checksum(font)) >>> 0, headAt + 8)
  return font
}

/** ไบต์ของ TTF ที่ควรอยู่ใน assets/ · src/og/render.test.ts เทียบกับไฟล์ที่ commit ไว้ */
export function buildOgFont() {
  const tables = readWoff(readFileSync(new URL('anuphan-thai-700.woff', assets)))
  const ids = glyphIds(tables.get('post'))
  const map = readCmap(tables.get('cmap'))
  OG_GLYPHS.forEach((name, i) => {
    assert.ok(ids.has(name), `ฟอนต์ไม่มี glyph ${name}`)
    assert.ok(!map.has(PUA_START + i), 'รหัส PUA ชนกับตัวอักษรเดิม')
    map.set(PUA_START + i, ids.get(name))
  })
  tables.set('cmap', writeCmap(map))
  assert.deepEqual(readCmap(tables.get('cmap')), new Map([...map].sort((a, b) => a[0] - b[0])))
  return writeSfnt(tables)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync(new URL('anuphan-thai-700-og.ttf', assets), buildOgFont())
  console.log(`assets/anuphan-thai-700-og.ttf · เพิ่ม ${OG_GLYPHS.length} รหัส`)
}
