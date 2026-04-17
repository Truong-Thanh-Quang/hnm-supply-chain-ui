# HNM Supply Chain Digital Foundation — UI Project

**Project:** Hanoimilk Supply Chain Phase 1 — Vite SPA thay ~30 file Excel, backend ABP/.NET 10 tích hợp Phase sau.
**Scope:** 8 module (M1–M8), 18 entity, 42 screens, 5 role RBAC. Desktop-only 1440px baseline, no dark mode, no mobile.
**Stage:** Build UI với mock data, **KHÔNG** tích hợp backend giai đoạn này.
**Design system:** The Kinetic Architect (xem `.claude/docs/DESIGN.md`).

---

## 🎨 Source of truth (priority order)

```
1. DESIGN.md       ← .claude/docs/DESIGN.md — Kinetic Architect style guide
2. tokens.css      ← src/styles/tokens.css  — CSS vars derived từ DESIGN.md + HNM status/category
3. D00 Foundation  ← .claude/docs/D00_HNM_FoundationPack_Phase1.md
4. D10 Batch Pack  ← .claude/docs/D10_HNM_BatchPack_Batch{N}.md (scope + data + samples)
5. D16 Prompts     ← .claude/docs/D16_HNM_ProductionPrompts_Batch{N}.md (UI spec)
6. Tailwind default ← fallback khi không có token
```

Conflict → DESIGN.md wins. Old Stitch mockups không phải source of truth.

### Golden rule: luôn dùng CSS variables

❌ `className="bg-blue-600 text-white border border-slate-200"`
✅ `style={{ background: 'var(--primary)', color: 'var(--on-primary)' }}` hoặc `className="bg-[var(--primary)]"`

---

## 🛠 Tech stack

- React 19.2 functional + hooks, TypeScript 6 strict, Vite 8
- Tailwind v4 + shadcn/ui (custom themed Kinetic Architect)
- TanStack Query v5 (mock mode), React Router v6, lucide-react, Axios (chưa dùng)
- Fonts qua Google CDN trong `index.html`: **Be Vietnam Pro** (display) + **Inter** (body), weights 400/500/600/700, **Vietnamese subset bắt buộc**

### KHÔNG dùng

Class components · localStorage/sessionStorage · Ant Design/MUI · Mobile responsive · Dark mode · CSS-in-JS ngoài Tailwind · Hardcode Tailwind colors (`bg-blue-600`...) · Pure black `#000000` (dùng `var(--on-surface)` #191C1E) · 1px border để sectioning (dùng Background Shifts) · Zebra stripes trong table (chỉ hover) · Tailwind shadows (`shadow-sm/md`) — dùng Cloud Shadow vars

---

## 📁 Project structure

```
src/
  main.tsx                  ← import tokens.css FIRST, rồi index.css
  App.tsx                   ← Router + AppShell wrapper
  styles/tokens.css         ← ⭐ CSS variables (source of truth runtime)
  components/
    shared/                 ← AppShell, DataTable, GlowStatusBadge, CategoryBadge,
                              UnderlineInput, FormSection, CrudModal, ConfirmDialog,
                              StateDisplay, FilterToolbar, Breadcrumb, StockCards,
                              SupplierSubform, ConflictBanner, PageHeader, ToastStack,...
    ui/                     ← shadcn primitives (Button, Dialog, Input, Select,...)
  pages/                    ← master-data/{merchant,uom,supplier,volume,product-line,
                              material,formula,sku,bom}, production-plan/, material-demand/,
                              migration/, reports/, system/, audit/, auth/
  types/batch{N}.ts         ← TS DTOs
  mocks/                    ← sample data arrays
  hooks/use*.ts             ← TanStack Query wrappers
  lib/{routes,utils}.ts
.claude/docs/               ← DESIGN.md + D00/D10/D16 docs
```

---

## 📋 Batch roadmap

| Batch | Scope | Screens |
|-------|-------|---------|
| 0 | Foundation (tokens, shared components, layouts, RBAC, navigation) | — |
| 1 | Reference Data (Merchant, UoM, Supplier, Volume, ProductLine) | 11 |
| 2 | Material CRUD | 3 |
| 3 | Formula / SKU / BOM | ~10 |
| 4 | Production Plan (Month + Week) với PivotGrid | ~7 |
| 5a/5b | Material Demand / Migration Import Wizard | 2 |
| 6 | Dashboards + Reports | 3 |
| 7 | Governance (Audit + SystemConfig) | 2 |

Thứ tự build: 0 → 1 → 2 → 3 → 4 → 5a → 5b → 6 → 7.

---

## 🏛 Conventions

### Naming
- Entity/DB field: `snake_case` EN (`material_code`, `safety_stock`)
- Component: `PascalCase` · Prop/var: `camelCase` · Page file: `kebab-case.tsx`
- UI label hiển thị: **Tiếng Việt** ("Nguyên vật liệu", "Tồn an toàn")

### Entity code prefix
- `N1-` NL chính · `N2-` Phụ gia · `N3-` Bao bì · `PLAN-YYYY-MM` KH tháng · `PLAN-YYYY-Www` KH tuần

### AppShell menu (FIXED — 5 groups, 15 items, DESIGN.md §6.1)

```
[DỮ LIỆU NỀN]      (default expanded, Database icon filled indigo)
  Thương nhân · Đơn vị tính · Nhà cung cấp · Thể tích · Dòng sản phẩm ·
  Nguyên vật liệu · Công thức · SKU · Định mức vật tư
[KH SẢN XUẤT]      (Factory outline slate) — KH Tháng · KH Tuần
[NHU CẦU NVL]      (ClipboardList outline slate) — Tính NVL
[BÁO CÁO]          (BarChart outline slate) — Tổng quan Công thức · Báo cáo KHSX
[HỆ THỐNG]         (Gear outline slate) — Nhật ký thay đổi
```

Top-level UPPERCASE 700/14px/44h · Sub-item Sentence 400/14px/36h · Active sub: `bg var(--primary-container)`, `color var(--primary)`, 500, radius 8px · Hover `bg #F1F5F9` · Không icon/badge trên sub-item.

### Design system rules (tóm tắt DESIGN.md §3–7)

**No-Line Rule:** Background Shifts thay 1px border cho sectioning.
Base `var(--surface)` → section `var(--surface-container-low)` → card/table `var(--surface-container-lowest)` → modal `var(--surface-bright)` + Cloud Shadow.

**Ghost Border** khi thật sự cần: `var(--outline-variant)` (slate-500 @ 15%).
**Cloud Shadow** (tinted, never pure black): `var(--shadow-cloud-sm|cloud|cloud-lg)`.

**Typography:** Page title display 28px/700 · Section title display 24px/600 · Body Inter 14px **line-height 1.6** (bắt buộc diacritics) · Form label 16px/500 · Table header 14px/500 `var(--on-surface-variant)` · Status label 11px/700 UPPERCASE letter-spacing 0.04em.

**Colors:** `--primary` #004AC6 · `--on-surface` #191C1E · `--on-surface-variant` #44474A · `--on-surface-muted` #64748B · `--error` #BA1A1A (destructive only, **không** cho warning) · `--warning` #B4541A · `--success` #008545.

**Component specifics (DESIGN.md §7):**
- **Button primary:** gradient `--primary → --primary-container`, `--on-primary`, radius 8px, 8×16
- **Button secondary:** `--secondary-container` + `--on-secondary-container`, no border
- **Button ghost:** no bg, `--primary` text — table actions
- **Table:** zebra-less, no row dividers, hover `--surface-container-high`, 8×16
- **Input:** bg `--surface-container-highest`, no border, radius 8-8-0-0, 1px bottom `--outline-variant` → focus 2px `--primary` (giảm padding-bottom 1px)
- **Glow Status badge:** pill padding 4×10 radius 12px, 4px dot + 11px/700 UPPERCASE label
- **Card:** bg `--surface-container-lowest`, radius 12px, padding 24px, **no border**
- **Modal:** bg `--surface-bright`, radius 12px, `--shadow-cloud-lg`, backdrop `rgba(25,28,30,0.4)` + blur(4px)

**8 HNM status** (tokens.css `--status-{v}-{bg|text|dot}`):
`active` "Hoạt động" · `inactive` "Ngừng HĐ" · `draft` "Nháp" · `deprecated` "Ngừng dùng" · `closed` "Đã đóng" · `completed` "Hoàn thành" · `cancelled` "Đã huỷ" · `discontinued` "Ngừng SX"

**3 HNM category** (`--cat-{nl-chinh|phu-gia|bao-bi}-{bg|text|accent}`):
`NL chính` blue · `Phụ gia` purple · `Bao bì` orange. Pill padding 2×8 radius 4px 12px/500.

### Mock + TanStack pattern

Pages import mock arrays từ `src/mocks/*`, **không** inline. Hook pattern: `useQuery({ queryKey, queryFn: async () => { await sleep(300); return applyFilters(MOCK, filters); } })`.

---

## 🚦 RBAC (5 roles, mock = Manager)

`KhcuPlanner` (nhập KH) · `KhcuManager` (full CRUD + activate/close) · `SxManager` (view + edit KH Tuần Draft) · `ItAdmin` (full + system + migration) · `Bgd` (view-only).

---

## 🔄 Workflow "Build Batch {N}"

1. Đọc: DESIGN.md → D00 → D10 Batch{N} → D16 Batch{N}
2. Verify `tokens.css` đủ vars (thêm theo pattern DESIGN.md nếu thiếu)
3. Extract shared components mới theo DESIGN.md §7
4. Tạo `types/batch{N}.ts` + `mocks/{entity}.ts`
5. Build pages theo thứ tự trong D16
6. Register routes trong `lib/routes.ts` + `App.tsx`
7. Verify: `npm run build` pass, spot-check glass sidebar + fonts + badges + no pure black

**Shortcuts:** "Build Batch {N}" · "Build Batch {N} page {X}" · "Review consistency" · "Audit design tokens".

---

## 🛑 Ràng buộc tuyệt đối

1. Không thêm/bớt entity, field, page ngoài spec `.claude/docs/`
2. Menu AppShell **cố định 5 groups 15 items** (DESIGN.md §6.7)
3. Reuse shared component là **bắt buộc** — không tạo mới nếu đã cover
4. Tuân thủ toàn bộ "KHÔNG dùng" ở trên (hardcode color, pure black, 1px sectioning border, zebra, Tailwind shadow, localStorage)
5. Không skip TS strict errors
6. Mọi page phải wrap `AppShell` (trừ `/login`, `/403`, `/404`, `/500`)
7. Status badge phải dùng `GlowStatusBadge` — không inline JSX
8. `ConfirmDialog` variants: `simple` (destructive thường) · `dependency-warning` (block, chỉ [Đóng]) · `cascade-warning` (destructive có side effects)
9. Fonts Google CDN + Vietnamese subset (không self-host, không skip subset)
10. Body text `line-height ≥ 1.6`

---

## 📌 Gotchas

- **Material KHÔNG có field `note`** (GAP-UI-05). SRS SR-F115.3 sai, DD v1.3 đúng.
- **Notification = Toast-only** Phase 1 (GAP-UI-06). Không NotificationCenter.
- **BOM strict 1:1 per SKU** — không tạo BOM thứ 2 cho cùng SKU.
- **Adjustment entity đã loại bỏ** — điều chỉnh tồn trực tiếp Zoho Inventory.
- **Planning 2 cấp** (Tháng + Tuần), **không** KH Năm. Plan code prefix `PLAN-` (không phải KHSX/KHST/KHSN cũ).
- **Sidebar glassmorphism** cần app background gradient — pure white dưới sidebar làm blur vô hình.
- **Be Vietnam Pro** phải load Vietnamese subset, không sẽ fallback system font.

---

## 📞 Clarification

Mâu thuẫn/mơ hồ → đọc ưu tiên DESIGN.md > D00 > D10 > D16. Vẫn không rõ → hỏi user trước khi build, flag `[AMBIGUITY]` hoặc `[GAP]`. Đặc biệt: D16 prompt ghi Tailwind class nhưng DESIGN.md yêu cầu CSS variable → **DESIGN.md wins**.
