// loader ของ next/image (next.config.ts): ชี้ไปไฟล์ที่ tools/resize-images.mjs ย่อไว้แล้ว
export default function imageLoader({ src, width }: { src: string; width: number }): string {
  if (!/^\/(?!\/).*\.(png|jpe?g|webp)$/i.test(src)) return src
  return `/_img${src}.${width}.webp`
}
