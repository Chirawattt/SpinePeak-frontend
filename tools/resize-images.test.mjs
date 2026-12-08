import { mkdtemp, mkdir, rm, utimes } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import sharp from 'sharp'
import { expect, test } from 'vitest'
import imageLoader from '../src/lib/image-loader'
import { resizeImages } from './resize-images.mjs'

sharp.cache(false) // Windows ลบโฟลเดอร์ชั่วคราวไม่ได้ถ้า sharp ยังถือไฟล์ไว้

test('ทุก URL ที่ loader สร้าง มีไฟล์ที่สคริปต์ย่อไว้จริง และไม่ขยายรูปเล็ก', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'img-'))
  try {
    await mkdir(join(dir, 'courses'))
    await sharp({ create: { width: 800, height: 450, channels: 3, background: '#c00' } }).png().toFile(join(dir, 'courses', 'a.png'))
    await resizeImages(dir)
    const meta = (width) => sharp(join(dir, imageLoader({ src: '/courses/a.png', width }))).metadata()
    expect(await meta(256)).toMatchObject({ format: 'webp', width: 256 })
    expect(await meta(1920)).toMatchObject({ width: 800 })
    expect(await resizeImages(dir)).toBe(0) // รันซ้ำไม่ย่อใหม่ และไม่ย่อไฟล์ใน _img ซ้อนอีกชั้น
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('ย่อใหม่เมื่อเปลี่ยนรูป แม้ไฟล์ใหม่จะมีเวลาแก้ไขเก่ากว่ารูปที่ย่อไว้ (เช่น ก๊อปมาจากที่อื่น)', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'img-'))
  try {
    const source = join(dir, 'a.png')
    await sharp({ create: { width: 300, height: 300, channels: 3, background: '#c00' } }).png().toFile(source)
    await resizeImages(dir)
    await sharp({ create: { width: 300, height: 300, channels: 3, background: '#00c' } }).png().toFile(source)
    await utimes(source, new Date('2020-01-01'), new Date('2020-01-01'))
    expect(await resizeImages(dir)).toBeGreaterThan(0)
    const { dominant } = await sharp(join(dir, imageLoader({ src: '/a.png', width: 256 }))).stats()
    expect(dominant.b).toBeGreaterThan(dominant.r)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('ที่ไม่ใช่รูป raster ในเว็บเราปล่อยตามเดิม', () => {
  expect(imageLoader({ src: '/logo.svg', width: 256 })).toBe('/logo.svg')
  expect(imageLoader({ src: 'https://example.test/a.png', width: 256 })).toBe('https://example.test/a.png')
})
