# HNM Supply Chain Digital Foundation — UI Project

**Project:** Hanoimilk Supply Chain Digital Foundation Phase 1
**Type:** Frontend SPA thay thế ~30 file Excel
**Architecture:** Vite SPA standalone (backend ABP/.NET 10 sẽ được tích hợp sau)
**Development approach:** Vibe coding với Claude Code
**Design system:** **The Kinetic Architect** (Stitch export — `DESIGN.md`)

---

## 🎯 BIG PICTURE

Đây là **dự án chuyển đổi số** cho Hanoimilk — doanh nghiệp sản xuất sữa OEM/ODM cho 13 thương nhân. Thay thế workflow Excel hiện tại bằng web app duy nhất.

**Scope Phase 1:** 8 module (M1-M8), 18 entity, 42 screens, 5 role RBAC.

**Current stage:** Giai đoạn build UI — dựng toàn bộ pages + shared components với mock data, **KHÔNG tích hợp backend trong giai đoạn này**. Backend ABP integration là Phase riêng sau.

---

## 🎨 DESIGN SYSTEM SOURCE OF TRUTH

### Priority order (khi có conflict)

```
1. DESIGN.md         ← HIGHEST — Kinetic Architect style guide từ Stitch
2. tokens.css        ← CSS variables derived từ DESIGN.md + HNM-specific status/category
3. D03 (trong D00)   ← Design tokens được update retroactive theo DESIGN.md
4. Tailwind default  ← LOWEST — fallback classes khi không có token tương ứng
```

### Files authoritative

| File | Đặt ở đâu | Vai trò |
|------|-----------|---------|
| `DESIGN.md` | `.claude/docs/DESIGN.md` | **Style guide chính** — Kinetic Architect. KHÔNG sửa trừ khi Stitch export lại. |
| `tokens.css` | `src/styles/tokens.css` | CSS variables derived từ DESIGN.md + 8 HNM status + 3 HNM category. Import vào `src/main.tsx`. |
| D00 Foundation Pack | `.claude/docs/D00_HNM_FoundationPack_Phase1.md` | Foundation (components, layouts, RBAC, navigation, async UX) — D03 đã được update theo DESIGN.md. |
| D10 Batch Packs | `.claude/docs/D10_HNM_BatchPack_Batch{N}.md` | Scope + data contract + sample data cho từng batch. |
| D16 Production Prompts | `.claude/docs/D16_HNM_ProductionPrompts_Batch{N}.md` | UI prompts với spec chi tiết. Đã update retroactive theo DESIGN.md. |

### Golden rule khi code

**Luôn dùng CSS variables từ `tokens.css`, KHÔNG hardcode hex/color classes.**

❌ Sai:
```tsx
<div className="bg-blue-600 text-white">Primary button</div>
<div className="border border-slate-200">Card</div>
```

✅ Đúng:
```tsx
<div style={{ background: 'var(--primary)', color: 'var(--on-primary)' }}>
  Primary button
</div>
<div style={{ background: 'var(--surface-container-lowest)' }}>
  Card (no border — background shift)
</div>
```

Hoặc dùng Tailwind arbitrary values:
```tsx
<div className="bg-[var(--primary)] text-[var(--on-primary)]">
  Primary button
</div>
```

---

## 🛠 TECH STACK

### Core

- **React 19.2** functional components + hooks only
- **TypeScript 6** strict mode
- **Vite 8** build tool
- **Tailwind CSS v4** + **shadcn/ui** components (**custom themed** theo Kinetic Architect)
- **TanStack Query v5** for server state (hiện dùng mock, switch API sau)
- **React Router v6** cho routing
- **lucide-react** cho icons
- **Axios 1.14.0** HTTP client (chưa dùng đến giai đoạn này)

### Fonts (Google Fonts CDN — load trong `index.html`)

- **Be Vietnam Pro** (400, 500, 600, 700) — headlines, page titles, hero metrics
- **Inter** (400, 500, 600, 700) — body, UI, tables
- Cả 2 font load **Vietnamese subset** để render tốt diacritics

### KHÔNG dùng

- ❌ Class components
- ❌ localStorage / sessionStorage
- ❌ Inline styles ngoài CSS variables reference
- ❌ Ant Design hay Material UI (chỉ shadcn/ui custom themed)
- ❌ Mobile responsive (desktop-only 1440px baseline)
- ❌ Dark mode
- ❌ CSS-in-JS ngoài Tailwind
- ❌ **Hardcode màu Tailwind (`bg-blue-600`, `text-slate-500`)** — luôn qua CSS variables
- ❌ **Pure black `#000000`** — dùng `var(--on-surface)` (#191C1E)
- ❌ **1px border để sectioning** — dùng Background Shifts
- ❌ **Zebra stripes trong table** — chỉ hover state
- ❌ **Full-box shadow Tailwind** (`shadow-sm`, `shadow-md`) — dùng Cloud Shadow variables

---

## 📁 PROJECT STRUCTURE

```
hnm-supply-chain-ui/
├── CLAUDE.md                          ← File này (constitution)
├── .claude/
│   └── docs/
│       ├── DESIGN.md                               ← Kinetic Architect style guide (Stitch)
│       ├── D00_HNM_FoundationPack_Phase1.md        ← Foundation cho mọi batch
│       ├── D10_HNM_BatchPack_Batch1.md             ← Scope + Data + Sample cho Batch 1
│       ├── D10_HNM_BatchPack_Batch2.md             ← Scope + Data + Sample cho Batch 2
│       ├── D16_HNM_ProductionPrompts_Batch1.md     ← 7 prompts Batch 1
│       ├── D16_HNM_ProductionPrompts_Batch2.md     ← 3 prompts Batch 2
│       └── ...                                     ← Batch 3-7 khi có
├── public/
├── src/
│   ├── main.tsx
│   ├── App.tsx                        ← Router + AppShell wrapper
│   ├── index.css                      ← Tailwind base
│   ├── styles/
│   │   └── tokens.css                 ← ⭐ CSS variables từ DESIGN.md (import trong main.tsx)
│   ├── components/
│   │   ├── shared/                    ← 16 shared components theo Kinetic Architect
│   │   │   ├── AppShell.tsx           ← Sidebar glassmorphism + Topbar + Content
│   │   │   ├── GlowStatusBadge.tsx    ← 4px dot + label pattern
│   │   │   ├── CategoryBadge.tsx      ← NVL 3 variant
│   │   │   ├── DataTable.tsx          ← Zebra-less, 8px padding, hover bg
│   │   │   ├── FilterToolbar.tsx
│   │   │   ├── FormSection.tsx        ← Background shift, no border
│   │   │   ├── UnderlineInput.tsx     ← No border, bottom-only, 2px focus
│   │   │   ├── StateDisplay.tsx
│   │   │   ├── ConfirmDialog.tsx      ← 3 variant (simple/dependency/cascade)
│   │   │   ├── ConflictBanner.tsx
│   │   │   ├── CrudModal.tsx          ← Elevated layer (surface_bright) + Cloud Shadow
│   │   │   ├── Breadcrumb.tsx
│   │   │   ├── StockCards.tsx         ← Batch 2
│   │   │   ├── SupplierSubform.tsx    ← Batch 2
│   │   │   └── ...
│   │   └── ui/                        ← shadcn/ui primitives (custom themed)
│   ├── pages/
│   │   ├── master-data/
│   │   │   ├── merchant/
│   │   │   ├── uom/
│   │   │   ├── supplier/
│   │   │   ├── volume/
│   │   │   ├── product-line/
│   │   │   ├── material/
│   │   │   ├── formula/               ← Batch 3
│   │   │   ├── sku/                   ← Batch 3
│   │   │   └── bom/                   ← Batch 3
│   │   ├── production-plan/           ← Batch 4
│   │   ├── material-demand/           ← Batch 5a
│   │   ├── reports/                   ← Batch 6
│   │   ├── system/                    ← Batch 7
│   │   └── auth/
│   ├── types/                         ← TypeScript DTOs
│   ├── mocks/                         ← Sample data
│   ├── hooks/                         ← TanStack Query wrappers
│   └── lib/
│       ├── utils.ts
│       └── routes.ts
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.ts                 ← Extend với CSS variables
└── index.html                         ← Load Google Fonts
```

### `index.html` (font loading bắt buộc)

```html
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>HNM Supply Chain</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link
    href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap&subset=vietnamese"
    rel="stylesheet"
  />
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>
```

### `src/main.tsx`

```tsx
import './styles/tokens.css';   // ⭐ FIRST — CSS variables
import './index.css';            // Tailwind base
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(<App />);
```

---

## 📋 BATCH ROADMAP

| Batch | Scope | Screens | Docs |
|-------|-------|---------|------|
| 0 | Foundation (tokens, components, layouts, RBAC, navigation) | — | `D00_HNM_FoundationPack_Phase1.md` |
| 1 | Reference Data (Merchant, UoM, Supplier, Volume, ProductLine) | 11 | `D10_HNM_BatchPack_Batch1.md` + `D16_HNM_ProductionPrompts_Batch1.md` |
| 2 | Material CRUD (phức tạp nhất master data) | 3 | `D10_HNM_BatchPack_Batch2.md` + `D16_HNM_ProductionPrompts_Batch2.md` |
| 3 | Formula / SKU / BOM | ~10 | (chưa tạo) |
| 4 | Production Plan (Tháng + Tuần) với PivotGrid | ~7 | (chưa tạo) |
| 5a | Material Demand (tính NVL) | 1 | (chưa tạo) |
| 5b | Migration Import Wizard | 1 | (chưa tạo) |
| 6 | Dashboards + Reports | 3 | (chưa tạo) |
| 7 | Governance (Audit + SystemConfig) + Hardening | 2 | (chưa tạo) |

**Thứ tự build:** 0 → 1 → 2 → 3 → 4 → 5a → 5b → 6 → 7.

---

## 🏛 CONVENTIONS (BẮT BUỘC)

### Naming

- **Entity / DB field**: `snake_case` tiếng Anh (`material_code`, `safety_stock`)
- **React component**: `PascalCase` (`MaterialListPage`, `StockCards`)
- **React prop / variable**: `camelCase` (`materialCode`, `onRowClick`)
- **File name**: `kebab-case` cho pages (`material-list-page.tsx`), `PascalCase` cho components (`StockCards.tsx`)
- **UI label / hiển thị**: **Tiếng Việt** ("Nguyên vật liệu", "Tồn an toàn")

### Entity code prefix (bắt buộc)

- `N1-`: Nguyên liệu chính (category=NL_Chinh)
- `N2-`: Phụ gia (category=Phu_Gia)
- `N3-`: Bao bì (category=Bao_Bi)
- `PLAN-YYYY-MM`: KH tháng
- `PLAN-YYYY-Www`: KH tuần

### AppShell (luôn wrap mọi page, trừ auth)

Theo DESIGN.md Section 2.1 + 6:

- **Sidebar 240px fixed left** với **glassmorphism** (`bg: rgba(242,244,246,0.7)` + `backdrop-filter: blur(24px)`)
- **Background app**: radial gradient subtle trên nền `#F7F9FB` (cho glass effect visible)
- **Topbar 56px**: bg `surface_container_lowest` (#FFFFFF)
- **Content area**: padding-x 32px padding-y 24px, bg transparent (thấy app gradient)

Menu structure BẮT BUỘC đúng 5 groups 15 items (DESIGN.md Section 6.1):

```
[DỮ LIỆU NỀN] (default expanded, icon: database filled indigo)
  Thương nhân / Đơn vị tính / Nhà cung cấp / Thể tích / Dòng sản phẩm
  Nguyên vật liệu / Công thức / SKU / Định mức vật tư
[KH SẢN XUẤT] (icon: factory outline slate)
  KH Tháng / KH Tuần
[NHU CẦU NVL] (icon: clipboard-list outline slate)
  Tính NVL
[BÁO CÁO] (icon: bar-chart outline slate)
  Tổng quan Công thức / Báo cáo KHSX
[HỆ THỐNG] (icon: gear outline slate)
  Nhật ký thay đổi
```

**Menu item styling (DESIGN.md Section 6.3-6.5):**

- Top-level label: UPPERCASE, weight 700, letter-spacing 0.02em, 14px, height 44px
- Sub-item: Sentence case, weight 400, 14px, height 36px, indent 36px from edge
- Sub-item active: `bg: var(--primary-container)` (#D0E1FB), `color: var(--primary)` (#004AC6), weight 500, border-radius 8px, 12px horizontal inset
- Sub-item hover (inactive): `bg: #F1F5F9` (slate-100)
- Active parent group: text stays inactive color (chỉ leaf active)
- **Không có icons trên sub-items**, **không có badge/counter/dot trên menu**

### Design system rules (từ DESIGN.md)

**The "No-Line" Rule (Section 3.1):**

- ❌ Không dùng `border: 1px solid` để ngăn cách section/card
- ✅ Dùng Background Shifts:
  - Base layer: `var(--surface)` (#F7F9FB) — app canvas
  - Sections: `var(--surface-container-low)` (#F2F4F6)
  - Cards/tables: `var(--surface-container-lowest)` (#FFFFFF)
  - Modals: `var(--surface-bright)` (#FFFFFF, elevated với Cloud Shadow)

**Tonal Layering (Section 5):**

- Shadow nổi (cho dropdown, tooltip, modal): `var(--shadow-cloud)` = `0 12px 32px rgba(25,28,30,0.06)` — tinted `on-surface`, **never pure black**
- Khi cần border accessibility: `var(--outline-variant)` = `rgba(100,116,139,0.15)` — Ghost Border 15% opacity

**Typography rules:**

- Page title: `font-family: var(--font-display)` (Be Vietnam Pro), `font-size: var(--text-headline-md-size)` (28px), weight 700
- Section title: `font-family: var(--font-display)`, 24px, weight 600
- Body text: `font-family: var(--font-body)` (Inter), 14px, **line-height 1.6** (bắt buộc cho tiếng Việt diacritics)
- Form label: `font-family: var(--font-body)`, 16px, Medium 500
- Table header: `font-family: var(--font-body)`, 14px, Medium 500, text `var(--on-surface-variant)` #44474A
- Status badge label (Glow Status): `font-family: var(--font-body)`, 11px, weight 700, UPPERCASE, letter-spacing 0.04em

**Color tokens usage:**

- Primary: `var(--primary)` = #004AC6 — primary buttons, active menu, links, focus ring
- Text primary: `var(--on-surface)` = #191C1E — **never pure black**
- Text secondary: `var(--on-surface-variant)` = #44474A — table headers, captions elevated
- Text muted: `var(--on-surface-muted)` = #64748B — secondary labels
- Error: `var(--error)` = #BA1A1A — **destructive actions only, không dùng cho warning**
- Warning state: `var(--warning)` = #B4541A — stock low, stale data
- Success: `var(--success)` = #008545

### Component-specific styles

**Button (DESIGN.md Section 7.1):**

- Primary: bg linear-gradient(`var(--primary)` → `var(--primary-container)`), text `var(--on-primary)`, radius 8px, padding 8px 16px
- Secondary: bg `var(--secondary-container)` (#D0E1FB), text `var(--on-secondary-container)`, **no border**
- Ghost: no background, text `var(--primary)` only — dùng cho actions trong table
- Destructive: bg `var(--error)`, text `var(--on-error)` — chỉ cho destructive final actions

**Table (DESIGN.md Section 7.2):**

- **Zebra-less** — no row dividers, no alternating row colors
- Row: padding 8px vertical, 16px horizontal
- Hover: `bg: var(--surface-container-high)` (#E6E8EB) — chỉ hover
- Header: `color: var(--on-surface-variant)`, weight 500, 14px, uppercase optional
- Container: `bg: var(--surface-container-lowest)` (white)

**Input (DESIGN.md Section 7.4):**

- Static: bg `var(--surface-container-highest)` (#E0E3E7), no border, border-radius 8px 8px 0 0, 1px bottom border `var(--outline-variant)`
- Focus: 2px bottom border `var(--primary)`, padding-bottom giảm 1px để total height không đổi
- Error state: 2px bottom border `var(--error)` + caption text `var(--error)` dưới input

**Glow Status Badge (DESIGN.md Section 7.3):**

- Container: inline-flex items-center gap 6px, padding 4px 10px, border-radius 12px (pill shape)
- Dot: 4px × 4px rounded-full, bg `var(--status-{variant}-dot)`, pulse animation optional (bỏ pulse nếu performance)
- Label: text-label-sm (11px weight 700 UPPERCASE letter-spacing 0.04em)
- Background: `var(--status-{variant}-bg)`, text `var(--status-{variant}-text)`

8 HNM status variants (đã có trong tokens.css):
- `active` → "Hoạt động" (green glow)
- `inactive` → "Ngừng HĐ" (slate muted)
- `draft` → "Nháp" (warm amber)
- `deprecated` → "Ngừng dùng" (red)
- `closed` → "Đã đóng" (slate)
- `completed` → "Hoàn thành" (info blue)
- `cancelled` → "Đã huỷ" (slate muted)
- `discontinued` → "Ngừng SX" (red)

**Category Badge (HNM-specific, DESIGN.md không cover):**

- Inline pill, padding 2px 8px, border-radius 4px, text 12px Medium
- NL_Chinh: `bg var(--cat-nl-chinh-bg)`, text `var(--cat-nl-chinh-text)` → "NL chính"
- Phu_Gia: `bg var(--cat-phu-gia-bg)`, text `var(--cat-phu-gia-text)` → "Phụ gia"
- Bao_Bi: `bg var(--cat-bao-bi-bg)`, text `var(--cat-bao-bi-text)` → "Bao bì"

**Card (no border, background shift):**

- Container: bg `var(--surface-container-lowest)`, border-radius 12px, padding 24px
- **No border** — sit on `var(--surface)` background for natural lift
- Cần elevated lift: add `var(--shadow-cloud-sm)`

**Modal (Elevated Layer):**

- Container: bg `var(--surface-bright)`, border-radius 12px, padding 24px
- Shadow: `var(--shadow-cloud-lg)` = `0 24px 48px rgba(25,28,30,0.08)`
- Backdrop: `rgba(25, 28, 30, 0.4)` với backdrop-filter blur(4px)

### Mock data pattern

File trong `src/mocks/` export mock arrays. Pages **import từ mocks**, KHÔNG inline mock trong page component.

```typescript
// src/mocks/materials.ts
import type { MaterialDto } from '@/types/batch2';
export const MOCK_MATERIALS: MaterialDto[] = [ /* ... */ ];
```

### TanStack Query pattern (mock mode)

```typescript
// src/hooks/useMaterials.ts
import { useQuery } from '@tanstack/react-query';
import { MOCK_MATERIALS } from '@/mocks/materials';

export function useMaterials(filters?: MaterialFilters) {
  return useQuery({
    queryKey: ['materials', filters],
    queryFn: async () => {
      await new Promise(r => setTimeout(r, 300));  // simulate delay
      return applyFilters(MOCK_MATERIALS, filters);
    },
  });
}
```

---

## 🚦 RBAC (từ D06)

5 roles:
- **KhcuPlanner** (Planner): Nhập KH, view Master Data
- **KhcuManager** (Manager): Full CRUD Master Data + Activate/Close Plan
- **SxManager** (SX Mgr): View + Edit KH Tuần khi Draft
- **ItAdmin**: Full access + System config + Migration
- **Bgd** (BGĐ): View-only

Mock hiện tại: assume role = Manager (thấy tất cả buttons).

---

## 🔄 DEVELOPMENT WORKFLOW

Khi user yêu cầu "tạo Batch N", Claude Code làm theo 7 bước:

1. **Đọc docs** (bắt buộc, theo thứ tự):
   - `.claude/docs/DESIGN.md` — style guide Kinetic Architect
   - `.claude/docs/D00_HNM_FoundationPack_Phase1.md` — foundation
   - `.claude/docs/D10_HNM_BatchPack_Batch{N}.md` — scope + data
   - `.claude/docs/D16_HNM_ProductionPrompts_Batch{N}.md` — UI specs

2. **Verify `src/styles/tokens.css`** đã có đủ variables cần cho batch. Nếu thiếu (ví dụ status mới), add theo pattern DESIGN.md.

3. **Extract shared components trước** nếu batch có component mới. Tuân thủ CHÍNH XÁC DESIGN.md component styles (Section 7).

4. **Tạo types + mocks**:
   - Copy TypeScript interfaces từ D10 BatchPack → `src/types/batch{N}.ts`
   - Copy mock arrays → `src/mocks/{entity}.ts`

5. **Build pages** theo thứ tự trong D16:
   - Mỗi page dựa vào prompt tương ứng
   - Import shared components + types + mocks
   - Dùng CSS variables từ tokens.css, **không hardcode Tailwind colors**

6. **Register routes** trong `src/lib/routes.ts` và `src/App.tsx`.

7. **Verify build**:
   - `npm run build` pass không error
   - `npm run dev` render đúng
   - Spot-check: sidebar glassmorphism visible, fonts loaded, status badges có dot, no pure black text

### Shortcuts commands

- **"Scaffold project"** → init Vite + TS + Tailwind + shadcn/ui + tokens.css + Google Fonts + all shared components + routing skeleton
- **"Build Batch {N}"** → 7 bước trên
- **"Build Batch {N} page {X}"** → chỉ 1 page
- **"Review consistency"** → check tất cả pages vs DESIGN.md + 10-item checklist từ D16
- **"Audit design tokens"** → scan codebase tìm hardcoded colors (`bg-blue-600`, `text-slate-500`...), flag để refactor sang CSS variables

---

## 🛑 RÀNG BUỘC TUYỆT ĐỐI

1. **Không tự ý thêm/bớt entity, field, page ngoài spec trong `.claude/docs/`**
2. **Không đổi menu items trong AppShell** — 5 groups 15 items cố định (DESIGN.md Section 6.7)
3. **Không tạo component mới nếu shared component đã cover** — reuse is mandatory
4. **Không hardcode colors** — luôn dùng CSS variables từ tokens.css
5. **Không dùng pure black `#000000`** — luôn `var(--on-surface)` (#191C1E)
6. **Không dùng 1px border để sectioning** — Background Shifts only
7. **Không dùng zebra stripes trong table** — chỉ hover state
8. **Không dùng shadow Tailwind defaults** (`shadow-sm`, `shadow-md`) — chỉ Cloud Shadow variables
9. **Không dùng localStorage/sessionStorage**
10. **Không skip TypeScript strict mode errors**
11. **Mỗi page phải wrap AppShell** (trừ /login, /403, /404, /500)
12. **Status badges phải dùng GlowStatusBadge component** — không inline JSX badge
13. **ConfirmDialog 3 variants dùng đúng ngữ cảnh**:
    - `simple`: confirm destructive thông thường
    - `dependency-warning`: BLOCK action, chỉ [Đóng]
    - `cascade-warning`: confirm destructive khi có side effects
14. **Fonts load qua Google Fonts CDN trong index.html** — không self-host, không skip Vietnamese subset
15. **Line-height body text ≥ 1.6** — bắt buộc cho tiếng Việt diacritics

---

## 📌 GOTCHAS ĐÃ BIẾT

- **Material KHÔNG có field `note`** (GAP-UI-05 resolved). SRS SR-F115.3 sai, DD v1.3 đúng.
- **In-app notification = Toast-only** Phase 1 (GAP-UI-06). Không có NotificationCenter.
- **BOM strict 1:1 per SKU** — không tạo BOM thứ 2 cho cùng SKU.
- **Adjustment entity ĐÃ LOẠI BỎ** — điều chỉnh tồn kho trực tiếp trên Zoho Inventory.
- **Planning = 2 cấp** (Tháng + Tuần). Không có KH Năm.
- **Plan code prefix `PLAN-`** (không phải KHSX/KHST/KHSN cũ).
- **Sidebar glassmorphism cần app background có gradient** — nếu pure white dưới sidebar thì blur không thấy.
- **Be Vietnam Pro phải load Vietnamese subset** — nếu không sẽ fallback system font, mất character.

---

## 📞 KHI CẦN CLARIFICATION

Nếu prompt hoặc spec có mâu thuẫn / mơ hồ:

- **Ưu tiên đọc**: DESIGN.md > D00 (foundation) > D10 Batch Pack > D16 Production Prompts
- Nếu vẫn không rõ, **hỏi user trước khi build** — không tự quyết định business logic.
- Flag theo format: `[AMBIGUITY]` hoặc `[GAP]` + giải thích ngắn.

Đặc biệt khi thấy:
- D16 prompt ghi Tailwind class nhưng DESIGN.md yêu cầu CSS variable → **DESIGN.md wins**, refactor Tailwind class sang CSS variable reference
- Old mockup Stitch có màu khác DESIGN.md → **DESIGN.md wins**, đây là source of truth
