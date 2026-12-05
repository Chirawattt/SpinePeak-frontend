import type { MetadataRoute } from 'next'
import { catalog } from '@/catalog'
import { siteUrl } from '@/lib/site-url'

export const dynamic = 'force-static' // จำเป็นกับ static export

export default function sitemap(): MetadataRoute.Sitemap {
  // sitemap ต้องเป็น URL เต็ม และ Next ไม่เติมให้เหมือน metadata จึงถอยไปใช้โดเมนที่ Vercel ให้เอง
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
  const base = siteUrl() ?? (vercel ? new URL(`https://${vercel}`) : undefined)
  if (!base) return []

  const paths = [
    '/',
    '/courses',
    ...catalog.courseSlugs().map((slug) => `/courses/${slug}`),
    ...catalog.setSlugs().map((slug) => `/sets/${slug}`),
  ]
  return paths.map((path) => ({ url: new URL(path, base).href }))
}
