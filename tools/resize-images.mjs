// ย่อรูปใน public/ เป็น WebP ตามความกว้างที่ next/image ขอ เพราะ static export ไม่มีตัวย่อรูปตอนรัน
// รันเองก่อน dev และ build (package.json) · ผลลัพธ์อยู่ public/_img/ ไม่ commit · URL คู่กันอยู่ src/lib/image-loader.ts
import { mkdir, readdir, stat } from 'node:fs/promises'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import sharp from 'sharp'
import widths from './image-widths.json' with { type: 'json' }

const WIDTHS = [...widths.imageSizes, ...widths.deviceSizes]
const mtime = (path) => stat(path).then((s) => s.mtimeMs, () => 0)

export async function resizeImages(publicDir) {
  const out = join(publicDir, '_img')
  const entries = await readdir(publicDir, { recursive: true, withFileTypes: true })
  let written = 0
  for (const entry of entries) {
    const source = join(entry.parentPath, entry.name)
    if (!entry.isFile() || !/\.(png|jpe?g|webp)$/i.test(entry.name) || !relative(out, source).startsWith('..')) continue
    const changed = await mtime(source)
    for (const width of WIDTHS) {
      const target = join(out, `${relative(publicDir, source)}.${width}.webp`)
      if ((await mtime(target)) >= changed) continue
      await mkdir(dirname(target), { recursive: true })
      await sharp(source).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 80 }).toFile(target)
      written++
    }
  }
  return written
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const written = await resizeImages(fileURLToPath(new URL('../public', import.meta.url)))
  console.log(`ย่อรูป: เขียนใหม่ ${written} ไฟล์`)
}
