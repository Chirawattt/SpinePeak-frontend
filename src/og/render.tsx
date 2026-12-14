import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import type { OgCard } from '@/catalog'
import { shapeThai } from './thai'

// รูป OG ทุกใบวาดที่นี่: พื้นสีจาก palette ของเว็บ + โลโก้ + ข้อมูลจาก catalog (src/catalog/og.ts)
// satori รองรับแค่ flexbox และต้องฝังฟอนต์เอง ใช้ Anuphan ตัวเดียวกับหัวข้อบนเว็บ ไม่งั้นตัวไทยกลายเป็นกล่อง

export const OG_SIZE = { width: 1200, height: 630 }
export const OG_CONTENT_TYPE = 'image/png'

// สีต้องตรงกับ token ใน globals.css (satori ใช้ CSS variable ไม่ได้)
const BRAND = '#FFD55E'
const WASH = '#FFF6D6'
const INK = '#241D10'
const EYEBROW = '#7A5900'
const STRIKE = '#574B30'

// สองไฟล์ต้องตั้งคนละชื่อ (ดู fonts ด้านล่าง) เพราะ satori หยิบไฟล์เดียวต่อชื่อ + น้ำหนัก · ละตินมาก่อน เพราะไฟล์ไทยมีตัว A ของตัวเองด้วย
// อ่านครั้งเดียวต่อ process ไม่ใช่ทุกรูป (71 รูปตอน build)
// satori อ่าน variable font ไม่ได้ (พังตอนอ่านตาราง glyph) จึงใช้ Anuphan 700 แบบ static แยกชุดอักษรไทยกับละติน (@fontsource/anuphan, OFL)
const read = (path: string) => readFile(join(process.cwd(), path))
const assets = Promise.all([read('assets/anuphan-thai-700-og.ttf'), read('assets/anuphan-latin-700.woff'), read('public/spine-peak-logo.png')])

export async function renderOg(card: OgCard, siteName: string): Promise<ImageResponse> {
  const [thai, latin, logo] = await assets
  const logoSrc = `data:image/png;base64,${logo.toString('base64')}`
  // ชื่อยาวลดขนาดลง ให้พอดีสามบรรทัด
  const titleSize = card.title.length > 60 ? 46 : card.title.length > 36 ? 56 : 68
  // ข้อความไทยทุกชิ้นต้องผ่าน shapeThai ไม่งั้นสระกับวรรณยุกต์ทับกัน (ดู ./thai.ts)
  const name = shapeThai(siteName)
  const title = shapeThai(card.title)
  const eyebrow = card.eyebrow && shapeThai(card.eyebrow)
  const tagline = card.tagline && shapeThai(card.tagline)
  const price = card.price && shapeThai(card.price)
  const regularPrice = card.regularPrice && shapeThai(card.regularPrice)
  const badges = card.badges.map(shapeThai)

  return new ImageResponse(
    (
      <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%', background: BRAND, color: INK, fontFamily: 'Anuphan Latin, Anuphan Thai', padding: 56 }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- satori วาดด้วย <img> ธรรมดา ไม่ใช่ next/image */}
          <img src={logoSrc} width={72} height={72} alt="" style={{ borderRadius: 36 }} />
          <div style={{ display: 'flex', marginLeft: 18, fontSize: 34, fontWeight: 700 }}>{name}</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'center', background: '#FFFFFF', borderRadius: 32, marginTop: 28, padding: '36px 48px' }}>
          {eyebrow && <div style={{ display: 'flex', fontSize: 30, fontWeight: 700, color: EYEBROW, marginBottom: 14 }}>{eyebrow}</div>}
          <div style={{ display: 'flex', fontSize: titleSize, fontWeight: 700, lineHeight: 1.2, lineClamp: 3 }}>{title}</div>
          {tagline && <div style={{ display: 'flex', fontSize: 30, lineHeight: 1.5, color: STRIKE, marginTop: 14, lineClamp: 2 }}>{tagline}</div>}

          {(price || badges.length > 0) && (
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', marginTop: 26 }}>
              {price && <div style={{ display: 'flex', fontSize: 64, fontWeight: 700, marginRight: 20 }}>{price}</div>}
              {regularPrice && <div style={{ display: 'flex', fontSize: 34, color: STRIKE, textDecoration: 'line-through', marginRight: 24 }}>{regularPrice}</div>}
              {badges.map((badge) => (
                <div key={badge} style={{ display: 'flex', fontSize: 26, fontWeight: 700, background: WASH, border: `2px solid ${BRAND}`, borderRadius: 999, padding: '8px 22px', marginRight: 12 }}>
                  {badge}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: [
      { name: 'Anuphan Thai', data: thai, weight: 700, style: 'normal' },
      { name: 'Anuphan Latin', data: latin, weight: 700, style: 'normal' },
    ] },
  )
}
