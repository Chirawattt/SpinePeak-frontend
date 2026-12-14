// satori (ตัววาดรูป OG) ไม่ทำ GSUB ตามบริบทและ GPOS mark-to-mark สระกับวรรณยุกต์ไทยจึงวาดทับกัน
// Anuphan มี glyph ตำแหน่งที่ถูกอยู่แล้วแต่ไม่มีรหัสตัวอักษร · tools/og-font/make.mjs ตั้งรหัสใน PUA ให้ แล้ว shapeThai สลับตัวอักษรตามกฎของฟอนต์
// ใช้กับรูป OG เท่านั้น บนเว็บ browser จัดให้เอง · รหัส PUA ไม่เพิ่มจุดตัดบรรทัด
// import จาก tools/ ด้วย node ตรงๆ จึงห้ามมี import หรือ syntax ที่ลบ type อย่างเดียวไม่ได้

const ABOVE_MARKS = ['0E31', '0E34', '0E35', '0E36', '0E37', '0E47', '0E4D']
const TONES = ['0E48', '0E49', '0E4A', '0E4B', '0E4C']
const AM_TONES = TONES.slice(0, 4)

/** ชื่อ glyph ในฟอนต์ · ลำดับคือรหัส PUA แก้แล้วต้องรัน tools/og-font/make.mjs ใหม่ */
export const OG_GLYPHS: string[] = [
  ...[...ABOVE_MARKS, ...TONES].map((hex) => `uni${hex}.narrow`),
  ...TONES.map((hex) => `uni${hex}.small`),
  ...AM_TONES.flatMap((hex) => [`uni0E4D${hex}`, `uni0E4D${hex}.narrow`]),
  'uni0E2C.short',
  'uni0E0D.less',
  'uni0E10.less',
]

export const PUA_START = 0xe000

export function glyphChar(name: string): string {
  return String.fromCharCode(PUA_START + OG_GLYPHS.indexOf(name))
}

const uni = (char: string) => `uni${char.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')}`

// พยัญชนะ + สระล่าง + สระบน + วรรณยุกต์ + ำ
const CLUSTER = /([ก-ฮ])([ฺุู]?)([ัิ-ืํ็]?)([่-์]?)(ำ?)/g

// shortcut: สระบน + วรรณยุกต์บน ป ฝ ฟ ฬ (เช่น ปั้น ปี่) วรรณยุกต์ยังชนหางพยัญชนะ ต้องวาด glyph ใหม่เพิ่มถ้าเจอในชื่อคอร์ส
// shortcut: lineClamp ของ satori ตัดทีละตัวอักษร จุดตัดอาจแยกวรรณยุกต์ออกจากพยัญชนะ
export function shapeThai(text: string): string {
  return text.replace(CLUSTER, (_match, base: string, below: string, above: string, tone: string, am: string) => {
    const mark = above || tone || am
    // หางพยัญชนะที่สูง: ฟ หลบเฉพาะ ั ็ ํ กับวรรณยุกต์ ตามกฎในฟอนต์
    const tall = 'ปฝฬ'.includes(base) || (base === 'ฟ' && !/[ิ-ื]/.test(above))
    const variant = (char: string, suffix: string) => (char ? glyphChar(uni(char) + suffix) : '')

    let head = base
    if (base === 'ฬ' && mark) head = variant(base, '.short')
    if ((base === 'ญ' || base === 'ฐ') && below) head = variant(base, '.less')

    // ำ ตามวรรณยุกต์: นิคหิตกับวรรณยุกต์เป็น glyph เดียว แล้วตามด้วย า
    if (tone && am && tone !== '์') return `${head}${below}${glyphChar(`uni0E4D${uni(tone).slice(3)}${tall ? '.narrow' : ''}`)}า`

    const upper = tall ? variant(above, '.narrow') : above
    const top = above ? variant(tone, '.small') : tall ? variant(tone, '.narrow') : tone
    return head + below + upper + top + am
  })
}
