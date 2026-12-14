import { readFileSync } from 'node:fs'
import { afterEach, expect, test, vi } from 'vitest'
import { catalog } from '@/catalog'
import { renderOg } from './render'
import { buildOgFont } from '../../tools/og-font/make.mjs'

afterEach(() => vi.unstubAllGlobals())

/** ปิดเน็ตแล้วเก็บ URL ที่ถูกเรียก */
function blockNetwork(): string[] {
  const outside: string[] = []
  const realFetch = globalThis.fetch
  vi.stubGlobal('fetch', (input: string | URL | Request, init?: RequestInit) => {
    const url = input instanceof Request ? input.url : String(input)
    if (!url.startsWith('http')) return realFetch(input, init)
    outside.push(url)
    return Promise.reject(new Error('no network in tests'))
  })
  return outside
}

// ตัวอักษรที่ฟอนต์ใน assets/ ไม่ถูกหยิบใช้ next/og จะไปโหลด Noto Sans จาก Google Fonts ตอน build แทนแบบเงียบๆ (ไม่หนาด้วย)
test('รูป OG ทุกตัวอักษรใช้ฟอนต์ใน assets ไม่โหลดจากข้างนอก', async () => {
  const cards = [
    catalog.pageOg('landing'),
    catalog.pageOg('courses'),
    ...catalog.courseSlugs().map((slug) => catalog.courseOg(slug)!),
    ...catalog.setSlugs().map((slug) => catalog.setOg(slug)!),
  ]
  const siteName = catalog.siteInfo().name
  // ต่อทั้งข้อความ ไม่ใช่ตัวอักษรเดี่ยว: สระ / วรรณยุกต์ต้องติดกับพยัญชนะจริง
  const text = [...new Set(cards.flatMap((c) => [c.eyebrow, c.title, c.tagline, c.price, c.regularPrice, ...c.badges]))].filter(Boolean).join(' ')

  const outside = blockNetwork()
  const image = await renderOg({ title: text, badges: [] }, siteName)
  await image.arrayBuffer()

  expect(outside).toEqual([])
})

// แก้ OG_GLYPHS (เพิ่ม ลบ เปลี่ยนชื่อ หรือสลับลำดับ) แล้วลืมรัน node tools/og-font/make.mjs จะพังที่นี่
test('ฟอนต์ไทยของ OG ใน assets ตรงกับ OG_GLYPHS', () => {
  expect(buildOgFont().equals(readFileSync('assets/anuphan-thai-700-og.ttf'))).toBe(true)
})
