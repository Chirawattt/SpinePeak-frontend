import Link from 'next/link'
import type { ReactNode } from 'react'
import type { SetSavings } from '@/catalog/set-card'
import type { Cover } from '@/catalog'
import type { SetListCard as SetListCardData } from '@/catalog/set-list'
import { CoverBox } from '@/components/cover-box'
import { Badge } from '@/components/ui/badge'
import { CardMore } from '@/components/card-more'
import { cardVariants } from '@/components/ui/card'

export type SetCardProps = {
  href: string
  /** ปกของ SET · ไม่มีรูปใช้กล่องสีตามกลุ่ม */
  cover: Cover
  /** เช่น "3 คอร์ส" */
  courseCount: string
  eyebrow: string
  title: string
  /** บรรทัดใต้ชื่อ: คำโปรยของ SET หรือ "จ่ายเพิ่ม … ได้อีก N คอร์ส" บนหน้าคอร์ส · ไม่เกิน 2 บรรทัด */
  blurb?: ReactNode
  /** ยอดรวมบรรทัดเดียว เช่น "VDO 20 ชม. · PDF 166 หน้า · 220 ข้อ" */
  facts?: string
  price: string
  savings?: SetSavings
  /** ป้ายที่เจ้าของใส่บนการ์ดของแนะนำ เช่น "ขายดี" */
  label?: string
}

/**
 * การ์ด SET ใบเดียวที่ใช้ทุกหน้า (รายการคอร์ส, หน้าแรก, หน้าคอร์ส) · ขนาดและลำดับช่องเดียวกับการ์ดคอร์ส
 * (ปก 16:9 → หมวดหมู่ → ชื่อ → คำโปรย → ยอดรวม → ราคา + ป้าย → ปุ่ม) · ปกของ SET (ไม่มีรูปใช้กล่องสีที่มีป้าย SET กับชื่อ)
 * รายชื่อคอร์สกับราคาเดี่ยวอยู่ในหน้ารายละเอียด SET · ทั้งใบกดเข้าหน้ารายละเอียด SET
 */
export function SetCard({ href, cover, courseCount, eyebrow, title, blurb, facts, price, savings, label }: SetCardProps) {
  return (
    <Link href={href} className={cardVariants({ variant: 'tile', className: 'group group/card flex w-full flex-col' })}>
      <div className="relative">
        <CoverBox cover={cover} label={`SET · ${courseCount}`} title={title} className="rounded-none!" />
        {/* ปกรูปมีชื่อกับจำนวนคอร์สในรูปแล้ว ป้ายเจ้าของจึงอยู่มุมขวาล่างไม่ให้บังตัวหนังสือ · กล่องสีมีชื่ออยู่ล่าง ป้ายจึงอยู่มุมซ้ายบน */}
        {label && (
          <Badge variant="ink" size="sm" className={`absolute z-10 leading-4 text-white ring-1 ring-brand/40 ${cover.image ? 'right-3 bottom-3' : 'top-3 left-3'}`}>
            {label}
          </Badge>
        )}
        {cover.image && <span className="sr-only">SET · {courseCount}</span>}
      </div>

      <div className="flex flex-1 flex-col gap-[9px] px-5 pt-[18px] pb-5">
        <div className="font-mono text-xs font-semibold text-eyebrow">{eyebrow}</div>
        <h3 className="font-heading text-xl leading-[1.3] font-semibold text-pretty">{title}</h3>
        <p className="line-clamp-2 flex-1 text-[14.5px] leading-[1.6] text-muted">{blurb}</p>
        {facts && <div className="text-[13.5px] text-muted">{facts}</div>}
        <div className="mt-1 flex flex-wrap items-center justify-between gap-2.5">
          <span className="flex items-baseline gap-2">
            <span className="font-heading text-[25px] font-bold">{price}</span>
            {savings && (
              <span className="text-[14px] text-strike line-through">
                <span className="sr-only">ราคาปกติ </span>
                {savings.regularPrice}
              </span>
            )}
          </span>
          {savings && (
            <Badge variant="wash" size="sm">
              ประหยัด {savings.percent}
            </Badge>
          )}
        </div>
        <CardMore>ดู SET นี้</CardMore>
      </div>
    </Link>
  )
}

/** การ์ด SET จากข้อมูลหน้ารายการ · ใช้ในหน้ารายการคอร์สและคอร์สขายดีบนหน้าแรก */
export function SetListCard({ card, label }: { card: SetListCardData; label?: string }) {
  return (
    <SetCard
      href={card.href}
      cover={card.cover}
      courseCount={card.courseCount}
      eyebrow={card.eyebrow}
      title={card.title}
      blurb={card.tagline}
      facts={card.facts}
      price={card.price}
      savings={card.savings}
      label={label}
    />
  )
}
