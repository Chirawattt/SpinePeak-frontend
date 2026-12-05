# ขึ้นเว็บบน Cloudflare Workers

เว็บ build เป็นไฟล์ static ทั้งหมดลงโฟลเดอร์ `out/` ทำขั้นตอนนี้ครั้งเดียว หลังจากนั้น push เข้า `main` จะ deploy เอง

โฟลเดอร์ที่จะขึ้นเว็บกำหนดใน `wrangler.jsonc` (หน้าตั้งค่าของ Workers จึงไม่มีช่อง Build output directory)

## ขั้นตอน

1. สมัคร/เข้า <https://dash.cloudflare.com> (ของจริงควรเป็นบัญชีของผู้ว่าจ้าง)
2. **Workers & Pages → Create** แล้วเลือก repo นี้
3. ตั้งค่า
   - Project name: ต้องตรงกับ `name` ใน `wrangler.jsonc`
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy` (ค่าเดิม)
4. Build variable: `SITE_URL` = URL เต็มของเว็บ (ตอนยังไม่มีโดเมนใช้ `https://<ชื่อโปรเจกต์>.<subdomain>.workers.dev`)
   **ต้องตั้ง** ไม่อย่างนั้น sitemap ว่างและภาพแชร์ชี้ผิดที่
5. กด **Deploy**
6. มีโดเมนแล้ว: **Settings → Domains & Routes** แล้วแก้ `SITE_URL` และ deploy ใหม่

Node ใช้รุ่นตามไฟล์ `.node-version`

## เช็กหลัง deploy ครั้งแรก

- `/sets?group=mton` ต้องพาไป `/courses` โดยตัวกรองยังอยู่
- `/sitemap.xml` มีรายการหน้า และเป็นโดเมนที่ถูก
- ส่งลิงก์หน้าคอร์สใน LINE แล้วรูปแชร์ขึ้น
- เปิดบนมือถือ รูปปกคมและโหลดไว

## สิ่งที่เกี่ยวกับ static

- `public/_redirects` ลิงก์เก่า · `public/_headers` บอกชนิดไฟล์ภาพแชร์
- รูปถูกย่อเป็น WebP ลง `public/_img/` โดย `tools/resize-images.mjs` ทุกครั้งก่อน `dev` และ `build`
  เพิ่มรูปใหม่ระหว่างเปิด `npm run dev` ให้รัน `node tools/resize-images.mjs` อีกครั้ง
- ดูผล build ในเครื่อง: เสิร์ฟโฟลเดอร์ `out/` ด้วย static server ใดก็ได้ (`next start` ใช้ไม่ได้แล้ว)
