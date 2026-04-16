# D00 — FOUNDATION PACK (v2, Kinetic Architect aligned)

**Project:** HNM Supply Chain Digital Foundation Phase 1
**Stage:** Batch 0 — Foundation (dùng cho mọi batch sau)
**Design system:** Kinetic Architect (per `DESIGN.md`)
**Scope:** 8 module, 18 entity, 42 screens, 5 role RBAC

Foundation Pack là file gộp từ D01–D09 — là **input bắt buộc** paste vào System Block của mọi prompt từ Batch 1 trở đi.

**⚠️ v2 changes:** File này đã được update theo DESIGN.md Kinetic Architect. D03 Design Tokens hoàn toàn khác v1 (đổi sang CSS variables + glassmorphism + Be Vietnam Pro + Inter + zebra-less table + underline input + Glow Status badge).

---

## D01 — SCREEN INVENTORY

42 screens tổng cộng, chia thành 3 cấp.

### Cấp 1 — ListPage (14)

| # | Page | Entity | SR Ref | Batch |
|---|------|--------|--------|-------|
| L01 | MerchantListPage | Merchant | SR-F110 | 1 |
| L02 | UomListPage | UnitOfMeasure | SR-F116 | 1 |
| L03 | SupplierListPage | Supplier | SR-F112 | 1 |
| L04 | VolumeListPage | Volume | SR-F114 | 1 |
| L05 | ProductLineListPage | ProductLine | SR-F118 | 1 |
| L06 | MaterialListPage | Material | SR-F115.1 | 2 |
| L07 | FormulaListPage | Formula | SR-F120 | 3 |
| L08 | SkuListPage | SKU | SR-F131 | 3 |
| L09 | BomListPage | BOM | SR-F141 | 3 |
| L10 | ProductionPlanMonthListPage | ProductionPlanMonth | SR-F210 | 4 |
| L11 | ProductionPlanWeekListPage | ProductionPlanWeek | SR-F310 | 4 |
| L12 | AuditTrailListPage | AuditTrail | SR-F801 | 7 |
| L13 | SystemConfigListPage | SystemConfig | SR-F901 | 7 |
| L14 | SyncLogListPage | SyncLog | SR-F610 | 7 |

### Cấp 2 — DetailPage (12)

L06 → D04 (MaterialDetailPage), L01–L05 → modals, L07–L14 → dedicated pages.

### Cấp 3 — Create/Edit/Special (16)

C01–C05 modals cho simple master data, C06 2-panel cho Material, C07–C11 full-page cho complex entities, S01–S05 special pages.

---

## D02 — GAP LOG (7 resolved)

- GAP-UI-01: Tooltips vs Help → Tooltips cho labels, Help icon cho complex logic
- GAP-UI-02: Empty state → Icon 40px + title + description + action
- GAP-UI-03: 500 page → Full-page illustration + [Về trang chủ]
- GAP-UI-04: Toast duration → Success/info 5s, warning/error manual
- GAP-UI-05: Material `note` → **KHÔNG có** (DD v1.3 đúng)
- GAP-UI-06: NotificationCenter → Phase 1 Toast-only
- GAP-UI-07: Dark mode → Phase 1 không có

---

## D03 — DESIGN TOKENS (v2, Kinetic Architect)

**Source of truth:** `.claude/docs/DESIGN.md`
**Implementation:** `src/styles/tokens.css`

### 3.1. Fonts

- `--font-display`: **Be Vietnam Pro** — headlines, page titles
- `--font-body`: **Inter** — body, UI, tables

Load Google Fonts CDN trong `index.html` với Vietnamese subset bắt buộc.

### 3.2. Surface Hierarchy (No-Line Rule)

```
--surface                    #F7F9FB   Base — app canvas
--surface-container-low       #F2F4F6   Interactive — sidebars, sections
--surface-container-lowest    #FFFFFF   Focus — cards, tables
--surface-container           #ECEEF1   mid
--surface-container-high      #E6E8EB   hover
--surface-container-highest   #E0E3E7   input background
--surface-bright              #FFFFFF   Elevated — modals (+ Cloud Shadow)
```

Sectioning qua Background Shifts, KHÔNG dùng border.

### 3.3. App Background (gradient cho glassmorphism visible)

```css
body {
  background:
    radial-gradient(ellipse at top left, rgba(0, 74, 198, 0.04), transparent 50%),
    radial-gradient(ellipse at bottom right, rgba(100, 116, 139, 0.03), transparent 50%),
    #F7F9FB;
  background-attachment: fixed;
}
```

### 3.4. Primary Palette

- `--primary`: #004AC6
- `--primary-hover`: #003BA3
- `--primary-container`: #D0E1FB
- `--on-primary`: #FFFFFF
- `--on-primary-container`: #001B4D

### 3.5. Text (No Pure Black)

- `--on-surface`: #191C1E (primary, "ink on paper")
- `--on-surface-variant`: #44474A (table headers)
- `--on-surface-muted`: #64748B (captions)
- `--on-surface-subtle`: #94A3B8 (placeholder)

### 3.6. Semantic States

- `--error`: #BA1A1A (destructive only)
- `--warning`: #B4541A (stale, stock low)
- `--info`: #0A6DC2
- `--success`: #008545

### 3.7. Ghost Border (15% opacity only)

```css
--outline-variant: rgba(100, 116, 139, 0.15);
```

### 3.8. Cloud Shadow (tinted, never black)

```css
--shadow-cloud:     0 12px 32px rgba(25, 28, 30, 0.06);
--shadow-cloud-sm:  0 4px 12px rgba(25, 28, 30, 0.04);
--shadow-cloud-lg:  0 24px 48px rgba(25, 28, 30, 0.08);
```

### 3.9. Typography Scale

Display (Be Vietnam Pro): 44px / 36px
Headline (Be Vietnam Pro): 28px page title / 24px section title
Title (Inter Medium): 16px form label / table header
Body (Inter): 14px standard / 13px secondary
Label (Inter Bold UPPERCASE): 11px Glow Status badges

Line-height body: **1.6** (bắt buộc cho tiếng Việt diacritics).

### 3.10. Spacing & Radius

Space: 4/8/12/16/24/32/48
Radius: 4/6/8 (default)/12/16

### 3.11. Glassmorphism (Sidebar)

```css
--glass-bg:    rgba(242, 244, 246, 0.7);
--glass-blur:  24px;
```

### 3.12. HNM Glow Status Badges (8 variants)

Pattern: inline-flex gap 6px, padding 4px 10px, rounded-full. 4px dot + 11px UPPERCASE label.

- `active` "Hoạt động" / `inactive` "Ngừng HĐ" / `draft` "Nháp"
- `deprecated` "Ngừng dùng" / `closed` "Đã đóng" / `completed` "Hoàn thành"
- `cancelled` "Đã huỷ" / `discontinued` "Ngừng SX"

Full variables trong `tokens.css`.

### 3.13. HNM Category Badges (NVL, secondary to Glow)

Inline pill, padding 2px 8px, rounded-md, 12px Medium, no dot.

- `nl_chinh` "NL chính" / `phu_gia` "Phụ gia" / `bao_bi` "Bao bì"

---

## D04 — COMPONENT INVENTORY (v2, Kinetic Architect)

16 shared components. Specs chi tiết tham khảo component specs trong CLAUDE.md.

| # | Component | Mô tả | Dùng ở batch |
|---|-----------|-------|-------------|
| 1 | **AppShell** | Sidebar glassmorphism + Topbar + Content gradient bg | Tất cả |
| 2 | **GlowStatusBadge** | 4px dot + 11px UPPERCASE label, 8 variants | Tất cả |
| 3 | **CategoryBadge** | NVL pill 3 variant | B2, B3, B5, B6 |
| 4 | **DataTable** | Zebra-less, 8px padding, hover bg-container-high | Tất cả |
| 5 | **FilterToolbar** | Horizontal filter + search | Tất cả |
| 6 | **FormSection** | Card no-border, background shift | Tất cả |
| 7 | **UnderlineInput** | No border, bottom-only, 2px focus primary | Tất cả |
| 8 | **StateDisplay** | Empty / Loading / Error variants | Tất cả |
| 9 | **ConfirmDialog** | 3 variant: simple / dependency / cascade | Tất cả |
| 10 | **ConflictBanner** | OCC 409, amber warning | B1, B2, B3, B4 |
| 11 | **CrudModal** | Modal generic cho simple CRUD | B1 |
| 12 | **Breadcrumb** | Horizontal trail | Tất cả |
| 13 | **PageHeader** | Title + status + actions | Tất cả |
| 14 | **StockCards** | 3 cards + Available, 4 states | B2, B5 |
| 15 | **SupplierSubform** | Inline-edit 6-col table | B2 |
| 16 | **ToastStack** | 4 variants top-right | Tất cả |

### Component key specs (per DESIGN.md)

**AppShell:**
- Sidebar 240px fixed left, `.glass-sidebar` class (bg rgba(242,244,246,0.7) + blur 24px)
- Topbar 56px, bg `var(--surface-container-lowest)`, no border
- Content padding 32/24, bg transparent

**GlowStatusBadge:**
```tsx
<span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full"
  style={{ background: `var(--status-${variant}-bg)`, color: `var(--status-${variant}-text)` }}>
  <span className="w-1 h-1 rounded-full" style={{ background: `var(--status-${variant}-dot)` }} />
  <span className="text-[11px] font-bold uppercase tracking-[0.04em]">{label}</span>
</span>
```

**DataTable (Zebra-less):**
- Container bg `var(--surface-container-lowest)` rounded-xl, no border
- Header row: padding 8px 16px, text `var(--on-surface-variant)` 14px Medium
- Body row: padding 8px 16px, no border-bottom, hover bg `var(--surface-container-high)`

**UnderlineInput:**
- Static: bg `var(--surface-container-highest)`, no border, border-radius 8px 8px 0 0, 1px bottom border ghost
- Focus: 2px bottom `var(--primary)`
- Error: 2px bottom `var(--error)` + caption

**FormSection (Card):**
- bg `var(--surface-container-lowest)` rounded-xl padding 24
- NO border (sit on surface background for natural lift)
- Title Be Vietnam Pro 24px weight 600 margin-bottom 16

**ConfirmDialog variants:**
- `simple`: Warning icon + [Huỷ] + [Xác nhận] primary
- `dependency-warning`: ShieldAlert red + list + chỉ [Đóng]
- `cascade-warning`: Warning icon + cascade box + [Huỷ] + [Xác nhận] destructive

---

## D05 — LAYOUT TEMPLATES (v2)

### Layout 1 — List Page

```
[Sidebar glass 240px] [Topbar 56px                          ]
                      [Breadcrumb                           ]
                      [PageHeader: title + [+ Action]       ]
                      [FilterToolbar                        ]
                      [DataTable bg-white no-border         ]
                      [Pagination                           ]
```

### Layout 2 — Sectioned Detail

```
[PageHeader: title + GlowStatusBadge + [Sửa] [Ngừng HĐ]]

[FormSection 1: Thông tin chung (2-col label:value)]

[FormSection 2: Tồn kho (StockCards 3-col + Available)]

[FormSection 3: Nhà cung cấp (SupplierSubform)]
```

### Layout 3 — Full-page Form (1 section)

```
[PageHeader: title]
[FormSection: 2-col form grid với UnderlineInput]
[Footer sticky: [Huỷ] [Lưu]]
```

### Layout 4 — Full-page Form 2-Panel (C06)

```
[PageHeader: "Tạo NVL"]
[Panel A: Thông tin NVL (2-col, bắt buộc)]
[Panel B: Nhà cung cấp (SupplierSubform, tuỳ chọn)]
[Footer sticky: [Huỷ] [Lưu]]
```

### Layout 5 — Modal CRUD

```
[Overlay backdrop-blur]
  [Modal 420px elevated + Cloud Shadow]
    [Title]
    [UnderlineInput fields]
    [Footer: [Huỷ] [Lưu]]
```

### Layout 6 — Sectioned Detail với Edit Toggle

Layout 2 + PageHeader actions thay đổi theo state:
- Read: [Sửa] + [Ngừng HĐ]
- Edit: [Huỷ] + [Lưu]

### Layout 7 — Dashboard/Report

Grid 2-3 cột metric cards + charts.

---

## D06 — RBAC MATRIX (simplified)

5 roles: KhcuPlanner / KhcuManager / SxManager / ItAdmin / Bgd.

Mock mode Phase 1: assume = Manager. Full matrix: TSD v1.3 Section 5.1.

---

## D07 — NAVIGATION TREE

37 routes, 5 groups 15 items (DESIGN.md Section 6.1, không thay đổi). Key paths:

```
/merchants, /uoms, /suppliers, /volumes, /product-lines   ← B1
/materials, /materials/new, /materials/:code              ← B2
/formulas, /skus, /boms (new + detail patterns)           ← B3
/plans/months, /plans/weeks (new + detail patterns)       ← B4
/material-demand, /migration                              ← B5
/reports/*                                                ← B6
/audit, /system/*                                         ← B7
/login, /403, /404, /500                                  ← Auth
```

---

## D08 — ACTION × STATE MATRIX

Highlight patterns:

- **Active ↔ Inactive** (simple): Merchant, UoM, Supplier, Material, Volume, ProductLine, UoM
- **Draft → Active → Deprecated**: Formula (soft delete)
- **Draft ↔ Active → Closed/Cancelled**: ProductionPlan (no rollback)
- **Draft ↔ Active**: BOM (toggle)

Dialog mapping:
- Regular Inactive: `cascade-warning`
- Has Active references: `dependency-warning` (block)
- Simple destructive: `simple`

---

## D09 — ASYNC UX SPEC

11 scenarios (Save success/fail, Stock stale/never-synced, OCC 409, Zoho sync, Dependency block, Cascade, Form dirty, Pagination loading, Filter debounce, Error retry).

Tất cả dùng color tokens từ D03.3.6 Semantic States. Toast variants 4 (success/info/warning/error).
