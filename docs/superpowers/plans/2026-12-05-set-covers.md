# ปก SET Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans

**Goal:** สร้างปก PNG ให้ SET ทั้ง 27 ตัว และให้เว็บแสดงปกนั้น

**Spec:** `docs/superpowers/specs/2026-12-05-set-covers-design.md`

## Global Constraints

- 1280×720 · จัดวาง B3 + ตัวหนังสือ T2 · ชื่อสั้นตามตารางใน spec
- ไม่เพิ่ม dependency · ไม่ commit

## Review Focus

- ปกหนังสือถูกตัดเกินหรือเหลือพื้นหลัง → ตรวจแผ่นรวมปกที่ตัดครบ 44 ใบ
- SET ใหม่ที่ไม่มีชื่อสั้น หรือคอร์สไม่มีปก → สคริปต์หยุดและบอกรหัส
- ต่อ Google Fonts ไม่ได้ → สคริปต์หยุด ไม่สร้างปกด้วยฟอนต์สำรอง
- SET ที่ไม่มีไฟล์ปก → เว็บแสดงพัดปกแบบเดิม
- ป้ายบนการ์ดทับคำว่า SET บนปก → ซ่อนป้ายจำนวนคอร์สเมื่อมีปก

### Task 1: สคริปต์สร้างปก

**Files:** Create `tools/set-covers/make.mjs`, `tools/set-covers/titles.json` (`{ "<code>": "<ชื่อสั้น>" }`), ผลลัพธ์ `public/sets/<slug>.png`

- [ ] เขียนสคริปต์: ตรวจข้อมูลครบก่อน แล้วถ่ายภาพ HTML ด้วย Edge/Chrome headless · `--crops <ไฟล์>` สร้างแผ่นรวมปกหนังสือที่ตัด
- [ ] ตรวจแผ่นรวม 44 ปก ปรับกรอบตัดรายแม่แบบ
- [ ] รัน `node tools/set-covers/make.mjs` ได้ 27 ไฟล์ 1280×720 และตรวจด้วยตาทุกใบ

### Task 2: sheet-sync และข้อมูล

**Files:** Modify `tools/sheet-sync/sheet_sync.py`, `test_sheet_sync.py`, `content/sets.json`

**Interfaces:** `find_cover(slug, folder="courses") -> str | None` · SET ได้ `coverImage: "/sets/<ไฟล์>"`

- [ ] เทสต์: `find_cover` หาในโฟลเดอร์ `sets` ได้ และคืน `None` เมื่อไม่มีไฟล์ → fail → implement → `python -m unittest discover -s tools/sheet-sync` ผ่าน
- [ ] ใส่ `coverImage` ใน `content/sets.json` ทั้ง 27 ตัว

### Task 3: หน้าเว็บ

**Files:** Modify `src/catalog/course-detail.ts`, `src/catalog/review-cards.ts`, `src/components/set-list-card.tsx`, `src/components/set-offers.tsx`, `src/app/sets/[slug]/page.tsx` + เทสต์ที่คู่กัน

**Interfaces:** `SetCard` รับ `image?: string` · `SetOffer.image?: string`

- [ ] เทสต์: การ์ดรีวิวของ SET ที่มี `coverImage` ใช้รูปนั้น, ข้อเสนอ SET ในหน้าคอร์สมี `image` → fail
- [ ] implement: มีรูปแสดงรูป (การ์ดซ่อนป้าย "SET · N คอร์ส", ป้ายเจ้าของย้ายลงมุมขวาล่าง) ไม่มีรูปแสดงพัดเดิม
- [ ] `npm test`, `npm run typecheck`, `npm run lint`, `npm run build` ผ่าน
- [ ] ตรวจหน้า `/courses`, `/sets/<slug>`, หน้าคอร์ส ทั้งมือถือและเดสก์ท็อป
