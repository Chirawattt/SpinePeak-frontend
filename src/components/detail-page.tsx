// โครงของหน้ารายละเอียด ใช้ร่วมกันระหว่างหน้าคอร์สกับหน้า SET

import Image from 'next/image'
import Link from 'next/link'
import type { Cover, CoursePreview, NavLink, ReviewQuote, SetSavings, Stat } from '@/catalog'
import { contactHref, type ContactItem } from '@/contact'
import { ContactButton } from '@/components/contact-button'
import { ContactNote } from '@/components/contact-note'
import { CoverBox } from '@/components/cover-box'
import { Reveal, Stagger, StaggerItem } from '@/components/motion/reveal'
import { cardVariants } from '@/components/ui/card'

/**
 * ส่วนหัว: breadcrumb, ชื่อ (children), การ์ดราคา (aside) แถวตัวเลข และของต่อท้าย (after เช่น คลิปตัวอย่าง)
 * มือถือ: การ์ดราคาอยู่ต่อจากชื่อทันที เห็นราคาและปุ่มติดต่อโดยไม่ต้องเลื่อน · จอใหญ่: คอลัมน์ขวา
 * columns: ความกว้างคอลัมน์ขวาบนจอใหญ่ ยืดตามจอแบบ design (คอลัมน์ flex สองฝั่งแบ่งที่เหลือเท่ากัน)
 */
export function DetailTop({
  columns = 'lg:grid-cols-[minmax(0,1fr)_calc(50%-112px)]',
  crumbs,
  current,
  aside,
  stats,
  after,
  children,
}: {
  columns?: string
  crumbs: NavLink[]
  current: string
  aside: React.ReactNode
  stats: Stat[]
  after?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    // พื้นเน้นขาวแบบ hero หน้าแรก: แสงจางสองมุมบน ลายจุด แล้วไล่เป็นขาวช่วงล่าง
    <section className="relative overflow-hidden border-b border-card-line bg-white bg-[radial-gradient(circle_at_6%_12%,var(--color-glow-soft)_0,transparent_34%),radial-gradient(circle_at_78%_6%,var(--color-glow-faint)_0,transparent_30%)]">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(var(--color-dot)_1.4px,transparent_1.5px)] bg-size-[26px_26px] opacity-35" />
        <div className="absolute inset-x-0 bottom-0 h-[60%] bg-linear-to-b from-transparent to-white to-85%" />
      </div>

      <nav aria-label="breadcrumb" className="relative px-gutter py-5 text-sm text-muted">
        {crumbs.map((crumb) => (
          <span key={crumb.href}>
            <Link href={crumb.href} className="hover:text-ink">
              {crumb.label}
            </Link>
            {' / '}
          </span>
        ))}
        <span aria-current="page" className="text-ink">
          {current}
        </span>
      </nav>

      <div className={`relative grid gap-x-9 gap-y-7 px-gutter pt-1 pb-14 lg:grid-rows-[auto_1fr] lg:pb-16 ${columns}`}>
        <Reveal trigger="mount" className="min-w-0 lg:col-start-1 lg:row-start-1">
          {children}
        </Reveal>

        {aside}

        <Reveal trigger="mount" delay={0.2} className="flex flex-col gap-8 lg:col-start-1 lg:row-start-2">
          {stats.length > 0 && (
            <dl className="flex flex-wrap content-start gap-x-7 gap-y-4">
              {stats.map((stat) => (
                <div key={stat.label} className="flex flex-col-reverse">
                  <dt className="text-sm text-muted">{stat.label}</dt>
                  <dd className="font-heading text-2xl font-bold">{stat.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {after}
        </Reveal>
      </div>
    </section>
  )
}

export function DetailHeading({ title, tagline }: { title: string; tagline: string }) {
  return (
    <>
      <h1 className="mb-3.5 font-heading text-[clamp(28px,5.2vw,44px)] leading-[1.2] font-bold text-pretty">{title}</h1>
      <p className="max-w-[600px] text-lg leading-[1.75] text-ink-soft">{tagline}</p>
    </>
  )
}

/** คลิปตัวอย่างใต้แถวตัวเลข · id="preview" เป็นปลายทางของปุ่ม "ดูคลิปตัวอย่างฟรี" */
export function PreviewClip({ preview, title }: { preview: CoursePreview; title: string }) {
  return (
    <div id="preview" className="max-w-[600px] scroll-mt-[calc(var(--header-h)+16px)]">
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <div className='flex flex-1 items-center justify-between'>
          <h2 className="font-heading text-[19px] font-semibold">{title}</h2>
          <p className="mt-0.5 text-sm text-muted">ดูคลิปตัวอย่างฟรี</p>
        </div>
        {preview.channelUrl && (
          <a
            href={preview.channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[14.5px] font-semibold hover:text-link-hover"
          >
            ดูช่อง YouTube →
          </a>
        )}
      </div>
      <div className="relative aspect-video overflow-hidden rounded-2xl border border-card-line bg-brand-wash shadow-card">
        <iframe
          src={preview.embedUrl}
          title={title}
          loading="lazy"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      </div>
    </div>
  )
}

/** ข้อเดียวที่บรรทัดใต้ราคาและแถวตัวเลขยังไม่ได้บอก (PDF กับอายุคอร์สอยู่ใน note แล้ว) */
const COURSE_DEVICES = 'เรียนได้ทั้งคอมและมือถือ'

/**
 * การ์ดราคาของหน้าคอร์ส · ปกแสดงทุกขนาดจอ
 * ทางติดต่อหลักมีทางเดียว (LINE) · Messenger เป็นลิงก์ตัวหนังสือเล็กท้ายการ์ด ไม่แย่งปุ่มหลัก
 */
export function PriceCard({
  cover,
  coverLabel,
  title,
  price,
  lifetime,
  note,
  contactItem,
  secondary,
  media,
  savings,
}: {
  cover: Cover
  coverLabel: string
  title: string
  price: string
  lifetime: string
  /** บรรทัดเล็กใต้ราคา เช่น "ไฟล์ PDF + คลิปวิดีโอ (ไม่จำกัดอายุ)" · ไม่มีค่าใช้ป้ายอายุคอร์สแทน */
  note?: string
  contactItem: ContactItem
  /** ปุ่มรองใต้ปุ่มสมัคร พาไปส่วนอื่นในหน้านี้ (คลิปตัวอย่าง / เนื้อหาในคอร์ส) · ไม่ส่ง = ไม่มีปุ่มรอง */
  secondary?: React.ReactNode
  /** ใช้แทนรูปปก เช่น พัดปกคอร์สของ SET · กล่อง 16:9 ขนาดเดียวกับปก */
  media?: React.ReactNode
  /** SET ที่ถูกกว่าซื้อแยก: ราคาเต็มขีดฆ่าข้างราคา + บรรทัดยอดประหยัด */
  savings?: SetSavings
}) {
  return (
    <Reveal
      as="aside"
      trigger="mount"
      delay={0.12}
      className="min-w-0 self-start rounded-[20px] border border-card-line bg-white p-5 text-ink shadow-card lg:col-start-2 lg:row-span-2 lg:row-start-1"
    >
      {media ?? <CoverBox cover={cover} label={coverLabel} title={title} eager className="mb-[18px]" />}
      <div className="mb-[18px]">
        <div className="mb-1 flex flex-wrap items-baseline gap-x-2.5">
          <span className="font-heading text-[clamp(31px,4.4vw,38px)] font-bold">{price}</span>
          {savings && (
            <span className="text-base text-strike line-through">
              <span className="sr-only">ราคาปกติ </span>
              {savings.regularPrice}
            </span>
          )}
        </div>
        {savings && (
          // ยอดเงินกับ % เป็นก้อนเดียว ไม่ตัดบรรทัดกลาง
          <div className="mb-0.5 text-[15px] text-ink">
            ประหยัด{' '}
            <span className="font-semibold whitespace-nowrap">
              {savings.amount} ({savings.percent})
            </span>{' '}
            เทียบกับซื้อแยก
          </div>
        )}
        <div className="text-sm text-eyebrow">
          {note ?? lifetime} · <span className="whitespace-nowrap">{COURSE_DEVICES}</span>
        </div>
      </div>
      <ContactButton item={contactItem} size="lg" watched className="mb-2.5" />
      <ContactNote className="mb-3 text-center text-muted" />
      {secondary}
      <p className="mt-3.5 text-center text-sm text-muted">
        หรือ{' '}
        <a
          href={contactHref(contactItem, 'facebook')}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-ink underline decoration-outline underline-offset-4 hover:text-link-hover hover:decoration-current"
        >
          ทักทาง Messenger
        </a>
      </p>
    </Reveal>
  )
}

export function SectionTitle({ children, className = '', id }: { children: React.ReactNode; className?: string; id?: string }) {
  return (
    <h2 id={id} className={`mb-4 font-heading text-[clamp(23px,3.4vw,28px)] font-bold ${className}`}>
      {children}
    </h2>
  )
}

/** การ์ดรีวิวในคอลัมน์ขวา */
export function ReviewsCard({ title, reviews }: { title: string; reviews: ReviewQuote[] }) {
  return (
    <aside className={cardVariants()}>
      <h2 className="mb-3.5 font-heading text-lg font-semibold">{title}</h2>
      <ul className="flex flex-col">
        {reviews.map((review, i) => (
          <li key={i} className="border-b border-divider-soft py-3.5 text-[15px] leading-[1.75] first:pt-0 last:border-b-0 last:pb-0">
            “{review.quote}”<div className="mt-2 text-[13.5px] text-muted">{review.by}</div>
          </li>
        ))}
      </ul>
    </aside>
  )
}

/** วงกลมรูปครู · ยังไม่มีรูปก็ใช้วงกลมลายทางแทนที่ไว้ตาม design · รูปไม่มี alt เพราะชื่อครูเป็นข้อความอยู่ข้าง ๆ เสมอ (ไม่ให้อ่านชื่อซ้ำ) */
export function TeacherAvatar({ photo, size = 64 }: { photo?: string; size?: 60 | 64 }) {
  const box = size === 60 ? 'h-[60px] w-[60px]' : 'h-16 w-16'
  if (!photo) {
    return (
      <div
        aria-hidden
        className={`flex flex-none items-center justify-center rounded-full bg-[repeating-linear-gradient(135deg,var(--color-brand-wash),var(--color-brand-wash)_8px,var(--color-brand-soft)_8px,var(--color-brand-soft)_16px)] font-mono text-[10px] text-eyebrow ${box}`}
      >
        รูปครู
      </div>
    )
  }
  return (
    <div className={`flex flex-none items-end justify-center overflow-hidden rounded-full bg-brand ${box}`}>
      <Image src={photo} alt="" width={size + 14} height={size + 14} className="-mb-1.5 h-auto max-w-none" />
    </div>
  )
}

/** แถบท้ายหน้า ปุ่มติดต่ออีกครั้ง · ค่าเริ่มต้นเป็นข้อความของหน้าคอร์ส */
export function ClosingBand({
  title = 'พร้อมเริ่มเรียนแล้วใช่ไหม',
  line,
  button = 'ทักแอดมินเพื่อสมัคร',
  contactItem,
}: {
  title?: string
  line: string
  button?: string
  contactItem: ContactItem
}) {
  return (
    <section className="bg-brand px-gutter py-11">
      <Stagger className="flex flex-wrap items-center justify-between gap-x-8 gap-y-6">
        <StaggerItem>
          <h2 className="mb-2 font-heading text-[clamp(24px,4vw,30px)] font-bold text-band-ink">{title}</h2>
          <p className="text-base">{line}</p>
        </StaggerItem>
        <StaggerItem>
          <ContactButton item={contactItem} size="xl" watched className="whitespace-nowrap">
            {button}
          </ContactButton>
          <ContactNote className="mt-2.5 text-center text-band-ink" />
        </StaggerItem>
      </Stagger>
    </section>
  )
}
