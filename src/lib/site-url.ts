/**
 * URL ของเว็บสำหรับ metadata และ OG อ่านจาก env `SITE_URL` ห้ามเขียนลงโค้ด
 *
 * บน Cloudflare ต้องตั้ง (docs/deploy-cloudflare.md) ไม่อย่างนั้นภาพแชร์ชี้ localhost และ sitemap ว่าง
 */
export function siteUrl(): URL | undefined {
  const raw = process.env.SITE_URL?.trim()
  return raw ? new URL(raw) : undefined
}
