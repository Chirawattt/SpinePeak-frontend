import { afterEach, expect, test, vi } from 'vitest'
import { catalog } from '@/catalog'
import sitemap from './sitemap'

afterEach(() => vi.unstubAllEnvs())

test('มีทุกหน้า: หน้าแรก หน้าคอร์ส ทุกคอร์ส ทุก SET เป็น URL เต็มตาม SITE_URL', () => {
  vi.stubEnv('SITE_URL', 'https://example.test')
  const urls = sitemap().map((e) => e.url)
  expect(urls).toContain('https://example.test/')
  expect(urls).toContain('https://example.test/courses')
  expect(urls).toContain(`https://example.test/courses/${catalog.courseSlugs()[0]}`)
  expect(urls).toContain(`https://example.test/sets/${catalog.setSlugs()[0]}`)
  expect(urls).toHaveLength(2 + catalog.courseSlugs().length + catalog.setSlugs().length)
})

test('ไม่ได้ตั้ง SITE_URL ใช้โดเมน production ของ Vercel · ไม่มีทั้งคู่ = ว่าง', () => {
  vi.stubEnv('SITE_URL', '')
  vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', 'spine.vercel.app')
  expect(sitemap()[0].url).toBe('https://spine.vercel.app/')
  vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', '')
  expect(sitemap()).toEqual([])
})
