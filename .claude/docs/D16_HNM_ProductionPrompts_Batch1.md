# D16 — PRODUCTION PROMPT PACK: BATCH 1 (v4, Kinetic Architect)

**Batch:** 1 — Reference Data & Simple CRUD + Soft Delete Pattern
**Target:** v0.dev hoặc Claude artifact hoặc Claude Code
**Tech:** React 19.2 + TypeScript 6 + shadcn/ui (custom themed) + Tailwind CSS v4
**Design system:** **The Kinetic Architect** (per `DESIGN.md`)

**Cách dùng:** Mỗi prompt là **1 khối hoàn chỉnh**. Copy toàn bộ → paste → generate. Không cần ghép.

**Changelog v4:**
- ✨ Full Kinetic Architect alignment: CSS variables thay Tailwind hardcode colors
- ✨ Sidebar glassmorphism (bg rgba(242,244,246,0.7) + blur 24px) thay bg-slate-50
- ✨ Active menu: bg var(--primary-container) #D0E1FB + text var(--primary) #004AC6 + border-radius 8px 12px inset (KHÔNG còn border-left blue)
- ✨ Glow Status badges: 4px dot + 11px UPPERCASE label (thay border-left 3px pattern)
- ✨ Zebra-less tables: no row borders, chỉ hover bg var(--surface-container-high)
- ✨ Underline inputs: no border, bottom-only 1px ghost → 2px primary focus
- ✨ Cloud Shadow thay shadow-lg/xl
- ✨ Be Vietnam Pro cho headlines + Inter cho body (Google Fonts CDN)
- ✨ App background subtle radial gradient cho glass effect visible

---

## THỨ TỰ CHẠY

| # | Prompt | Output | Ghi chú |
|---|--------|--------|---------|
| 1 | MerchantListPage + Modal | `merchant-list-page.tsx` | Pilot test AppShell glass + CrudModal pattern |
| 2 | UomListPage + Modal | `uom-list-page.tsx` | + search filter |
| 3 | VolumeListPage + Modal | `volume-list-page.tsx` | + computed kg_per_carton realtime |
| 4 | ProductLineListPage + Modal | `product-line-list-page.tsx` | Simplest list |
| 5 | SupplierListPage | `supplier-list-page.tsx` | Click row navigate |
| 6 | SupplierCreateEditPage | `supplier-create-edit-page.tsx` | Full-page form 2-col |
| 7 | SupplierDetailPage | `supplier-detail-page.tsx` | 2-section Detail |

## CHECKLIST CONSISTENCY (10 tiêu chí — verify sau mỗi page)

- ☐ Sidebar 240px glassmorphism (backdrop-blur 24px, bg rgba(242,244,246,0.7))
- ☐ Logo "HNM KHCU" top sidebar, Be Vietnam Pro
- ☐ 5 menu groups + 15 items đúng order (DESIGN.md Section 6.1)
- ☐ Menu active: bg var(--primary-container), text var(--primary), border-radius 8px, 12px horizontal inset
- ☐ Topbar 56px bg white, no border-bottom
- ☐ Breadcrumb + PageHeader pattern (Be Vietnam Pro 28px for title)
- ☐ Glow Status Badge: 4px dot + 11px UPPERCASE label
- ☐ DataTable zebra-less, hover bg surface-container-high
- ☐ UnderlineInput: bottom border only, 2px primary on focus
- ☐ Cards no border, sit on app gradient background

---

# PROMPT 1 — MerchantListPage + Modal (L01 + C01)

```
Tech: React 19.2 + TypeScript + shadcn/ui + Tailwind CSS v4.
Desktop only 1440px. UI tiếng Việt. Single file, default export. Functional component with hooks.
Design system: The Kinetic Architect.
Không localStorage. Không class component. Không mobile. Không dark mode.
Không hardcode màu Tailwind (bg-blue-600, text-slate-500...) — dùng CSS variables.

Tạo MerchantListPage — danh sách + modal tạo/sửa Thương nhân, wrap trong AppShell glassmorphism.

═══ CSS VARIABLES (inline trong component, hoặc import tokens.css) ═══

Phần đầu file component, thêm <style> block hoặc assume tokens.css đã import globally:

```css
:root {
  --primary: #004AC6;
  --primary-container: #D0E1FB;
  --on-primary: #FFFFFF;

  --surface: #F7F9FB;
  --surface-container-low: #F2F4F6;
  --surface-container-lowest: #FFFFFF;
  --surface-container-high: #E6E8EB;
  --surface-container-highest: #E0E3E7;
  --surface-bright: #FFFFFF;

  --on-surface: #191C1E;
  --on-surface-variant: #44474A;
  --on-surface-muted: #64748B;
  --on-surface-subtle: #94A3B8;

  --outline-variant: rgba(100, 116, 139, 0.15);
  --shadow-cloud: 0 12px 32px rgba(25, 28, 30, 0.06);
  --shadow-cloud-lg: 0 24px 48px rgba(25, 28, 30, 0.08);

  --status-active-bg: #7FFC97;
  --status-active-text: #002109;
  --status-active-dot: #008545;
  --status-inactive-bg: #E2E8F0;
  --status-inactive-text: #475569;
  --status-inactive-dot: #94A3B8;
}

body {
  background:
    radial-gradient(ellipse at top left, rgba(0,74,198,0.04), transparent 50%),
    radial-gradient(ellipse at bottom right, rgba(100,116,139,0.03), transparent 50%),
    #F7F9FB;
  background-attachment: fixed;
  font-family: 'Inter', system-ui, sans-serif;
  color: var(--on-surface);
  line-height: 1.6;
}

.font-display { font-family: 'Be Vietnam Pro', system-ui, sans-serif; }
```

Import Google Fonts qua link trong component (JSX):
```tsx
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap&subset=vietnamese" />
```

═══ APPSHELL ═══

SIDEBAR 240px fixed left, glassmorphism:
  - background: rgba(242, 244, 246, 0.7)
  - backdrop-filter: blur(24px)
  - no border-right (background shift only)
  - flex flex-col padding 16px 12px

  Logo top (padding 16 y-axis):
    "HNM KHCU" font-display text-xl font-bold color: var(--on-surface)
    Subtitle "Chuỗi cung ứng" text-xs color: var(--on-surface-muted) margin-top 2

  Menu section (flex-1, y-spacing between groups: 8px):

    GROUP "DỮ LIỆU NỀN" (expanded by default):
      Header row (padding 10 12, flex items-center justify-between):
        Icon Database (lucide-react) 20x20 color var(--primary) (filled variant)
        Label "DỮ LIỆU NỀN" font-body text-[14px] font-bold uppercase letter-spacing 0.02em color var(--on-surface) margin-left 12
        Chevron-down 16x16 color var(--on-surface-muted)

      Sub-items (indent 36px left from edge, height 36px):
        [Thương nhân]    ← ACTIVE
        Đơn vị tính
        Nhà cung cấp
        Thể tích
        Dòng sản phẩm
        Nguyên vật liệu
        Công thức
        SKU
        Định mức vật tư

      Sub-item styling:
        - Default: padding 8 12, font-body text-[14px] weight 400 color var(--on-surface-muted), rounded-md, hover bg #F1F5F9
        - ACTIVE: padding 8 12, font-body text-[14px] weight 500 color var(--primary), background var(--primary-container), border-radius 8px, 12px horizontal inset (i.e. margin-left 12 margin-right 12)

    GROUP "KH SẢN XUẤT" (collapsed):
      Icon Factory outline, label "KH SẢN XUẤT" uppercase 14 Bold
      Sub-items: KH Tháng, KH Tuần
      (display collapsed — chevron-right, không show sub-items)

    GROUP "NHU CẦU NVL" (collapsed):
      Icon ClipboardList outline
      Sub-item: Tính NVL

    GROUP "BÁO CÁO" (collapsed):
      Icon BarChart outline
      Sub-items: Tổng quan Công thức, Báo cáo KHSX

    GROUP "HỆ THỐNG" (collapsed):
      Icon Settings outline
      Sub-item: Nhật ký thay đổi

TOPBAR height 56px, position below/right of sidebar:
  - background: var(--surface-container-lowest) (#FFFFFF)
  - no border-bottom (background shift)
  - padding-right 24px, flex justify-end items-center gap 12

  Content right:
    User info cluster:
      Avatar circle 32px bg var(--surface-container-high) (placeholder init "M")
      Text "KHCU Manager" font-body 14 weight 500 color var(--on-surface)
      Icon ChevronDown 16x16 color var(--on-surface-muted)

CONTENT AREA bên phải sidebar, dưới topbar:
  - padding-x 32px, padding-y 24px
  - background: transparent (show app gradient)
  - min-height: calc(100vh - 56px)

═══ PAGE HEADER ═══

Breadcrumb (flex items-center gap 8 margin-bottom 16):
  "Trang chủ" text-sm color var(--on-surface-muted) hover:underline
  ">" text-sm color var(--on-surface-subtle)
  "Thương nhân" text-sm font-medium color var(--on-surface)

Page title row (flex justify-between items-center margin-bottom 24):
  Left: h1 font-display text-[28px] font-bold color var(--on-surface) "Thương nhân"
  Right: Button PRIMARY "+ Thêm thương nhân":
    - background: linear-gradient(135deg, var(--primary), var(--primary-container))
    - (ưu tiên color thì chỉ bg var(--primary) nếu không hỗ trợ gradient)
    - color: var(--on-primary)
    - padding 10 16, border-radius 8, text-sm font-medium
    - hover: brightness 0.95

═══ PAGE CONTENT ═══

FILTER BAR (flex row gap 12 margin-bottom 16):
  Select "Trạng thái ▾" min-width 160px:
    - bg var(--surface-container-highest)
    - border: none, border-bottom 1px var(--outline-variant)
    - border-radius 8 8 0 0
    - padding 8 12
    - options: Tất cả / Hoạt động / Ngừng HĐ

TABLE (zebra-less per DESIGN.md Section 7.2):
  Container:
    - bg var(--surface-container-lowest) (#FFFFFF)
    - border-radius 12
    - padding 0 (table fills container)
    - NO border (background shift)
    - shadow: var(--shadow-cloud-sm) (optional subtle lift)

  Header row:
    - padding 8 16
    - color var(--on-surface-variant) (#44474A)
    - font-body text-[14px] font-medium
    - background: var(--surface-container-low) (section wrapper feel)
    - NO border-bottom

  Columns: | Mã | Tên thương nhân | Trạng thái |

  Body rows:
    - padding 8 16
    - color var(--on-surface)
    - font-body text-[14px]
    - NO border-bottom (zebra-less)
    - hover: bg var(--surface-container-high) (#E6E8EB) cursor-pointer
    - Click → mở modal sửa

DATA MOCK (13 rows, all Active):
const MERCHANTS = [
  { merchant_code: 'HNM', merchant_name: 'Hanoimilk', status: 'Active' },
  { merchant_code: 'MDB', merchant_name: 'Meadow', status: 'Active' },
  { merchant_code: 'NTT', merchant_name: 'Nutifood', status: 'Active' },
  { merchant_code: 'BLT', merchant_name: 'Bellat', status: 'Active' },
  { merchant_code: 'FDM', merchant_name: 'FD Milk', status: 'Active' },
  { merchant_code: 'NTR', merchant_name: 'Nutri', status: 'Active' },
  { merchant_code: 'HDU', merchant_name: 'HDU', status: 'Active' },
  { merchant_code: 'DHN', merchant_name: 'DHN', status: 'Active' },
  { merchant_code: 'AVT', merchant_name: 'AVT', status: 'Active' },
  { merchant_code: 'FRM', merchant_name: 'FRM', status: 'Active' },
  { merchant_code: 'NAM', merchant_name: 'NAM', status: 'Active' },
  { merchant_code: 'AMM', merchant_name: 'AMM', status: 'Active' },
  { merchant_code: 'ASM', merchant_name: 'ASM', status: 'Active' },
];

GLOW STATUS BADGE (cột Trạng thái — per DESIGN.md Section 7.3):
  <span
    className="inline-flex items-center gap-[6px] px-[10px] py-1 rounded-full"
    style={{
      background: status === 'Active' ? 'var(--status-active-bg)' : 'var(--status-inactive-bg)',
      color: status === 'Active' ? 'var(--status-active-text)' : 'var(--status-inactive-text)',
    }}
  >
    <span
      className="w-1 h-1 rounded-full"
      style={{ background: status === 'Active' ? 'var(--status-active-dot)' : 'var(--status-inactive-dot)' }}
    />
    <span className="text-[11px] font-bold uppercase tracking-[0.04em]">
      {status === 'Active' ? 'Hoạt động' : 'Ngừng HĐ'}
    </span>
  </span>

PAGINATION row dưới table (flex justify-between margin-top 16):
  Left: text-sm color var(--on-surface-muted) "Hiển thị 1–13 / 13"
  Right: button group [◀] [1] [▶]:
    Button style: bg var(--surface-container-lowest), color var(--on-surface), padding 6 10, border-radius 6, hover bg var(--surface-container-high)

═══ MODAL TẠO (CrudModal pattern) ═══

Overlay:
  - fixed inset 0, bg rgba(25, 28, 30, 0.4)
  - backdrop-filter: blur(4px)
  - flex items-center justify-center z-50

Modal container:
  - width 420px
  - background: var(--surface-bright) (#FFFFFF)
  - border-radius 12
  - padding 24
  - box-shadow: var(--shadow-cloud-lg)
  - NO border

Modal content:
  Title "Thêm thương nhân" font-display text-[18px] font-semibold color var(--on-surface) margin-bottom 16

  Body space-y-4:
    Field "Mã thương nhân *":
      Label font-body text-[14px] font-medium color var(--on-surface) margin-bottom 4
      UnderlineInput (per DESIGN.md Section 7.4):
        - bg var(--surface-container-highest)
        - border: none
        - border-radius 8 8 0 0
        - border-bottom 1px var(--outline-variant)
        - padding 8 12
        - placeholder "VD: TST"
        - maxLength 3, auto-uppercase
        - Focus: border-bottom 2px var(--primary), padding-bottom 7 (offset)

    Field "Tên thương nhân *":
      Label + UnderlineInput placeholder "VD: Test Corp"

  Footer (margin-top 24 flex justify-end gap 8):
    Button SECONDARY "Huỷ":
      - bg var(--secondary-container) (#D0E1FB, or use var(--surface-container-lowest) với hover)
      - color var(--on-surface)
      - padding 10 16 rounded-md text-sm
      - NO border
    Button PRIMARY "Lưu":
      - bg var(--primary), color var(--on-primary)
      - padding 10 16 rounded-md text-sm font-medium
      - hover: bg var(--primary-hover) (#003BA3)

═══ MODAL SỬA ═══

Same style như modal tạo, nhưng:
  Title "Sửa thương nhân"
  Field 1 "Mã thương nhân": UnderlineInput disabled
    - bg var(--surface-container)
    - opacity 60%
    - value "HNM" (from clicked row)
    - cursor-not-allowed
  Field 2 "Tên thương nhân": editable
  Field 3 "Trạng thái": shadcn Switch themed với primary color
    - Label "Trạng thái" + Switch on right
    - On: bg var(--primary)
    - Off: bg var(--surface-container-high)

  Footer: [Huỷ] + [Lưu]

  Khi user toggle Switch từ On → Off:

    Case merchant_code === 'HNM':
    → ConfirmDialog DEPENDENCY-WARNING (width 480):
      Overlay + modal bg var(--surface-bright) rounded-xl padding 24 shadow-cloud-lg
      Icon ShieldAlert color var(--error) (24px) margin-bottom 12
      Title font-display text-[18px] font-semibold color var(--error) "Không thể ngừng hoạt động"
      Message text-sm color var(--on-surface) margin-top 8 margin-bottom 12:
        "Thương nhân HNM đang được sử dụng bởi:"
      List container bg var(--surface-container-low) rounded-lg padding 12:
        bullet text-sm color var(--on-surface) space-y-2:
          • Công thức G33 — Sữa tiệt trùng HNM
          • Công thức G44 — Sữa chua HNM
          • Công thức G55 — Sữa thanh trùng HNM
      Footer note italic text-xs color var(--on-surface-muted) margin-top 12:
        "Vui lòng ngừng các Công thức trên trước."
      Footer flex justify-end margin-top 16:
        CHỈ Button [Đóng] secondary. KHÔNG có [Xác nhận].
      On close → revert Switch về On.

    Case khác (VD: 'ASM'):
    → ConfirmDialog CASCADE-WARNING (width 420):
      Icon AlertTriangle color var(--warning) (24px)
      Title "Xác nhận ngừng hoạt động"
      Message "Ngừng hoạt động Thương nhân ASM? Thao tác có thể hoàn tác."
      Footer [Huỷ] secondary + [Xác nhận] DESTRUCTIVE:
        - bg var(--error), color white, padding 10 16 rounded-md
        - hover brightness 0.9

═══ RÀNG BUỘC ═══

❌ KHÔNG:
- Hardcode màu Tailwind (bg-blue-600, text-slate-500, border-slate-200, shadow-lg)
- Đổi tên/thứ tự menu items
- Tạo StatusBadge kiểu cũ (border-left 3px) — phải dùng Glow Status (dot + UPPERCASE)
- Tạo DataTable có row dividers (zebra-less only)
- Dùng pure black #000000 — luôn var(--on-surface)
- Dùng 1px border để sectioning — Background Shifts
- localStorage, mobile, dark mode

✅ PHẢI:
- Google Fonts CDN cho Be Vietnam Pro + Inter
- Sidebar glassmorphism backdrop-blur
- Active menu: primary-container bg + primary text + border-radius 8 inset 12
- Dependency-warning dialog: CHỈ [Đóng], KHÔNG có [Xác nhận]
- Line-height body ≥ 1.6 (tiếng Việt diacritics)
```

---

# PROMPT 2 — UomListPage + Modal (L02 + C02)

```
Tech + Design system: giống Prompt 1 (Kinetic Architect, CSS variables).

Tạo UomListPage — danh sách + modal Đơn vị tính, wrap AppShell glassmorphism.

═══ APPSHELL + FONTS + APP GRADIENT ═══

(Giống Prompt 1 — copy nguyên block "CSS VARIABLES" + Google Fonts link + body gradient)

═══ APPSHELL ═══

(Giống Prompt 1 — Sidebar glassmorphism 240px + Topbar 56px)

Khác:
- Menu group "DỮ LIỆU NỀN" expanded
- Active sub-item: "Đơn vị tính" (thay vì "Thương nhân")

═══ PAGE HEADER ═══

Breadcrumb: Trang chủ > Đơn vị tính
PageHeader: title "Đơn vị tính" (font-display 28 bold) + Button [+ Thêm đơn vị] primary

═══ PAGE CONTENT ═══

FILTER BAR (flex gap 12):
  Select "Trạng thái" min-w-40
  UnderlineInput search max-w-80 placeholder "Tìm theo mã hoặc tên..." với Search icon bên trái

TABLE zebra-less 4 cột:
  Header: | Mã | Tên (VN) | Tên (EN) | Trạng thái |
  Row hover bg var(--surface-container-high) cursor-pointer

DATA MOCK (8 rows all Active):
const UOMS = [
  { uom_code: 'kg', uom_name: 'Kilogram', uom_name_en: 'kg', status: 'Active' },
  { uom_code: 'lit', uom_name: 'Lít', uom_name_en: 'L', status: 'Active' },
  { uom_code: 'gam', uom_name: 'Gram', uom_name_en: 'g', status: 'Active' },
  { uom_code: 'tan', uom_name: 'Tấn', uom_name_en: 'ton', status: 'Active' },
  { uom_code: 'cai', uom_name: 'Cái', uom_name_en: 'pcs', status: 'Active' },
  { uom_code: 'cuon', uom_name: 'Cuộn', uom_name_en: 'roll', status: 'Active' },
  { uom_code: 'thung', uom_name: 'Thùng', uom_name_en: 'box', status: 'Active' },
  { uom_code: 'hop', uom_name: 'Hộp', uom_name_en: 'box', status: 'Active' },
];

Glow Status Badge như Prompt 1.

═══ MODAL TẠO (width 420 elevated + Cloud Shadow) ═══

Title "Thêm đơn vị tính" font-display 18 semibold

Fields:
  "Mã đơn vị *": UnderlineInput lowercase max 10 placeholder "VD: kg"
  "Tên tiếng Việt *": UnderlineInput placeholder "VD: Kilogram"
  "Tên tiếng Anh" (optional): UnderlineInput placeholder "VD: kg"
    Caption text-xs color var(--on-surface-muted) margin-top 4: "Dùng cho đồng bộ Zoho Inventory"

Footer: [Huỷ] + [Lưu]

═══ MODAL SỬA ═══

Title "Sửa đơn vị tính"
Mã: UnderlineInput disabled bg var(--surface-container) opacity 60%
Các field khác editable
Switch "Trạng thái" themed với primary

On toggle Off case uom_code === 'kg':
→ DEPENDENCY-WARNING:
  Icon ShieldAlert red, title "Không thể ngừng hoạt động" color var(--error)
  Message "Đơn vị tính kg đang được sử dụng bởi:"
  List bg var(--surface-container-low) rounded padding 12:
    • 15 Nguyên vật liệu Active
    • 42 BOM_Line Active
    • 18 Formula_Line Active
  CHỈ [Đóng], KHÔNG confirm.

Case khác:
→ CASCADE-WARNING: [Huỷ] + [Xác nhận] destructive.

═══ RÀNG BUỘC ═══

(Giống Prompt 1 — no hardcode colors, Glow Status badges, zebra-less, underline inputs)
```

---

# PROMPT 3 — VolumeListPage + Modal (L04 + C04)

```
Tech + Design system: Kinetic Architect.

Tạo VolumeListPage với realtime computed kg_per_carton trong modal.

═══ APPSHELL + FONTS ═══ (giống Prompt 1)

Sidebar active: "Thể tích"
Breadcrumb: Trang chủ > Thể tích
PageHeader: "Thể tích / Khối lượng" (font-display 28 bold) + [+ Thêm thể tích] primary

═══ PAGE CONTENT ═══

FILTER: Select "Trạng thái" min-w-40

TABLE zebra-less 5 cột:
  Header: | Mã | Nhãn | Số hộp/thùng | Kg/thùng (tự tính) | Trạng thái |
  Header cột "Kg/thùng" có subtitle italic text-xs color var(--on-surface-muted): "(tự tính)"
  Cột Kg/thùng right-aligned, 2 decimals.

DATA (6 rows all Active):
const VOLUMES = [
  { volume_code: 'B', volume_label: '110ml', units_per_carton: 48, kg_per_carton: 5.28, status: 'Active' },
  { volume_code: 'D', volume_label: '180ml', units_per_carton: 48, kg_per_carton: 8.64, status: 'Active' },
  { volume_code: 'J', volume_label: '70g', units_per_carton: 48, kg_per_carton: 3.36, status: 'Active' },
  { volume_code: 'K', volume_label: '100g', units_per_carton: 48, kg_per_carton: 4.80, status: 'Active' },
  { volume_code: 'A', volume_label: '50ml', units_per_carton: 48, kg_per_carton: 2.40, status: 'Active' },
  { volume_code: 'G', volume_label: '500ml', units_per_carton: 24, kg_per_carton: 12.00, status: 'Active' },
];

Glow Status active.

═══ MODAL TẠO ═══

Title "Thêm thể tích"

Fields:
  "Mã thể tích *": UnderlineInput max 1 uppercase placeholder "VD: S"
  "Nhãn *": UnderlineInput placeholder "VD: 330ml"
  "Số hộp/thùng *": UnderlineInput type number default 48
  "Kg/thùng (tự tính)": display block (not input)
    - bg var(--surface-container) rounded-md padding 8 12
    - color var(--on-surface-muted)
    - Auto-compute realtime:
      parse số từ label (regex /(\d+(?:\.\d+)?)/): "330ml" → 330, "70g" → 70
      × units_per_carton / 1000
      Display 2 decimal. Parse fail → "—"

Footer: [Huỷ] + [Lưu]

═══ MODAL SỬA ═══

Mã disabled. Các field khác editable. Kg/thùng recompute realtime.
Switch trạng thái.

Case volume_code === 'B' toggle Off:
→ DEPENDENCY-WARNING: "Thể tích B-110ml đang được sử dụng bởi 264 SKU Active."

═══ RÀNG BUỘC ═══ (như trên)
```

---

# PROMPT 4 — ProductLineListPage + Modal (L05 + C05)

```
Tech + Design system: Kinetic Architect.

Tạo ProductLineListPage — danh sách + modal Dòng sản phẩm.

═══ APPSHELL + FONTS ═══ (giống Prompt 1)

Sidebar active: "Dòng sản phẩm"
Breadcrumb: Trang chủ > Dòng sản phẩm
PageHeader: "Dòng sản phẩm" + [+ Thêm dòng SP] primary

═══ PAGE CONTENT ═══

FILTER: Select "Trạng thái"

TABLE zebra-less 3 cột: | Mã | Tên dòng sản phẩm | Trạng thái |

DATA (6 rows all Active):
const PRODUCT_LINES = [
  { product_line_code: 'U', product_line_name: 'Sữa tiệt trùng (UHT)', status: 'Active' },
  { product_line_code: 'Y', product_line_name: 'Sữa chua ăn (Yogurt)', status: 'Active' },
  { product_line_code: 'P', product_line_name: 'Sữa thanh trùng', status: 'Active' },
  { product_line_code: 'F', product_line_name: 'Sữa bột', status: 'Active' },
  { product_line_code: 'L', product_line_name: 'Thực vật (Plant-based)', status: 'Active' },
  { product_line_code: 'W', product_line_name: 'Nước giải khát', status: 'Active' },
];

Glow Status active.

═══ MODAL TẠO ═══

Title "Thêm dòng sản phẩm"
Fields:
  "Mã dòng SP *": UnderlineInput max 1 uppercase
  "Tên dòng SP *": UnderlineInput
Footer: [Huỷ] + [Lưu]

═══ MODAL SỬA ═══

Mã disabled. Tên editable. Switch trạng thái.
Case code === 'U' off → DEPENDENCY-WARNING.
```

---

# PROMPT 5 — SupplierListPage (L03)

```
Tech + Design system: Kinetic Architect.

Tạo SupplierListPage — danh sách NCC. Click row → navigate (mock console.log).

═══ APPSHELL + FONTS ═══ (giống Prompt 1)

Sidebar active: "Nhà cung cấp"
Breadcrumb: Trang chủ > Nhà cung cấp
PageHeader: "Nhà cung cấp" + [+ Thêm NCC] primary
  [+ Thêm NCC] onClick: console.log('navigate to /suppliers/new')

═══ PAGE CONTENT ═══

FILTER BAR (flex gap 12):
  Select "Trạng thái" min-w-40
  UnderlineInput search max-w-80 "Tìm theo mã hoặc tên..."

TABLE zebra-less 6 cột (bg var(--surface-container-lowest), rounded-xl):
  Header: | Mã NCC | Tên nhà cung cấp | Người liên hệ | Điện thoại | MST | Trạng thái |
  Rows hover bg var(--surface-container-high) cursor-pointer
  onClick row: console.log('navigate to /suppliers/' + supplier_code)

DATA (5 rows):
const SUPPLIERS = [
  { supplier_code: 'NCC01', supplier_name: 'Công ty TNHH Nguyên liệu ABC', contact_person: 'Nguyễn Văn A', phone: '024-3456-7890', tax_code: '0101234567', status: 'Active' },
  { supplier_code: 'NCC02', supplier_name: 'Công ty CP Bao bì Đại Việt', contact_person: 'Trần Thị B', phone: '024-9876-5432', tax_code: '0109876543', status: 'Active' },
  { supplier_code: 'NCC03', supplier_name: 'Công ty Phụ gia TP Sài Gòn', contact_person: 'Lê Văn C', phone: '028-1234-5678', tax_code: '0301234567', status: 'Active' },
  { supplier_code: 'NCC04', supplier_name: 'Công ty TNHH Ống hút Xanh', contact_person: null, phone: null, tax_code: null, status: 'Active' },
  { supplier_code: 'NCC05', supplier_name: 'Công ty Hóa chất XYZ (cũ)', contact_person: 'Phạm Văn D', phone: '024-1111-2222', tax_code: '0107654321', status: 'Inactive' },
];

Null values render "—" color var(--on-surface-subtle).
NCC05 row: opacity 70 nhẹ, nhưng vẫn click được.

Glow Status Badge:
  Active: bg var(--status-active-bg) text var(--status-active-text) dot var(--status-active-dot) → "Hoạt động"
  Inactive: bg var(--status-inactive-bg) text var(--status-inactive-text) dot var(--status-inactive-dot) → "Ngừng HĐ"

PAGINATION: "Hiển thị 1–5 / 5"

Caption dưới table text-xs color var(--on-surface-muted): "Click dòng để xem chi tiết."

═══ RÀNG BUỘC ═══ (như trên)
```

---

# PROMPT 6 — SupplierCreateEditPage (C03)

```
Tech + Design system: Kinetic Architect.

Tạo SupplierCreateEditPage — full-page form NCC, 2 mode (create/edit) qua prop.

═══ APPSHELL + FONTS ═══ (giống Prompt 1)

Sidebar active: "Nhà cung cấp"

═══ CONTENT — HEADER ═══

Breadcrumb:
  Create: Trang chủ > Nhà cung cấp > Tạo mới
  Edit: Trang chủ > Nhà cung cấp > Công ty TNHH Nguyên liệu ABC > Sửa

PageHeader:
  Create: h1 font-display 28 bold "Tạo nhà cung cấp"
  Edit: "Sửa nhà cung cấp"

Demo toggle góc trên phải content (small Button outline):
  "Switch to [other mode]" — toggle prop cho mockup purpose

═══ PAGE CONTENT ═══

FormSection card:
  - bg var(--surface-container-lowest) (#FFFFFF)
  - rounded-xl
  - padding 24
  - NO border
  - shadow var(--shadow-cloud-sm) (optional lift)

Form grid grid-cols-2 gap-6:

  CỘT TRÁI (space-y 16):
    Label "Mã NCC *" text-sm font-medium color var(--on-surface) margin-bottom 4
    UnderlineInput required placeholder "VD: NCC06"
    (Edit mode: disabled bg var(--surface-container) opacity 60% value "NCC01")

    Label "Tên NCC *"
    UnderlineInput required placeholder "VD: Công ty ABC"
    (Edit: value "Công ty TNHH Nguyên liệu ABC")

    Label "Người liên hệ"
    UnderlineInput optional
    (Edit: value "Nguyễn Văn A")

    Label "Số điện thoại"
    UnderlineInput optional
    (Edit: value "024-3456-7890")

  CỘT PHẢI (space-y 16):
    Label "Email" + UnderlineInput type email optional placeholder "VD: contact@abc.vn"
    Label "Mã số thuế" + UnderlineInput optional
    Label "Ghi chú" + Textarea rows=3:
      - bg var(--surface-container-highest)
      - border: none, border-bottom 1px var(--outline-variant)
      - border-radius 8 8 0 0
      - padding 8 12
      - focus: border-bottom 2px var(--primary)

    (Edit mode ONLY) Label "Trạng thái"
    Switch themed với primary (On Active, Off Inactive)

FOOTER sticky bottom (bg var(--surface-container-lowest) border-top ghost padding 16 margin-top 24):
  flex justify-end gap 8:
    Button [Huỷ] secondary (bg var(--secondary-container))
    Button [Lưu] primary (bg var(--primary) color white)

On Save:
  Validate required: supplier_code + supplier_name
  Mock unique check
  OK → Toast success "Lưu thành công" (top-right, bg var(--success-container), border-left 3 var(--success), auto 5s dismiss)
  → console.log('navigate to /suppliers/<code>')

On Huỷ when form dirty:
  ConfirmDialog SIMPLE:
    Icon AlertTriangle var(--warning) (24px)
    Title font-display 18 semibold "Xác nhận huỷ"
    Message text-sm color var(--on-surface-muted) line-height 1.6: "Bạn có thay đổi chưa lưu. Thoát?"
    Footer: [Ở lại] secondary + [Thoát] destructive (bg var(--error) color white)

═══ RÀNG BUỘC ═══ (như trên)
```

---

# PROMPT 7 — SupplierDetailPage (D05)

```
Tech + Design system: Kinetic Architect.

Tạo SupplierDetailPage — 2-section Detail.

═══ APPSHELL + FONTS ═══ (giống Prompt 1)

Sidebar active: "Nhà cung cấp"

═══ CONTENT ═══

Breadcrumb: Trang chủ > Nhà cung cấp > Công ty TNHH Nguyên liệu ABC

PageHeader (flex justify-between items-center margin-bottom 24):
  Left: h1 font-display 28 bold color var(--on-surface) "Công ty TNHH Nguyên liệu ABC" + cạnh title GlowStatusBadge "Hoạt động"
  Right: gap 8:
    Button [Sửa] secondary (bg var(--secondary-container) color var(--on-secondary-container, #001B4D))
    Button [Ngừng HĐ] destructive outline:
      - bg transparent
      - border 1px var(--error)
      - color var(--error)
      - padding 10 16 rounded-md text-sm
      - hover: bg var(--error-container)

═══ 2 SECTION dọc cách nhau gap 24 ═══

SECTION 1 — THÔNG TIN NHÀ CUNG CẤP:
FormSection card:
  bg var(--surface-container-lowest) rounded-xl padding 24 NO border

  Section title font-display text-[24px] font-semibold color var(--on-surface) margin-bottom 16: "Thông tin nhà cung cấp"

  Grid grid-cols-2 gap 16 (label:value):
    Label text-sm color var(--on-surface-muted) font-medium
    Value text-sm color var(--on-surface) font-medium

    CỘT TRÁI:
      Mã NCC: NCC01
      Tên: Công ty TNHH Nguyên liệu ABC
      Người liên hệ: Nguyễn Văn A
      Số điện thoại: 024-3456-7890

    CỘT PHẢI:
      Email: contact@abc.vn
      Mã số thuế: 0101234567
      Ghi chú: NCC sữa bột chính
      Ngày tạo: 01/04/2026 15:00

SECTION 2 — DANH SÁCH NVL CUNG CẤP:
FormSection card:
  Section title "Danh sách NVL cung cấp" font-display 24 semibold
  Subtitle text-sm color var(--on-surface-muted) margin-bottom 12:
    "Dữ liệu từ Material_Supplier. Chỉ xem."

  Table zebra-less 7 cột (read-only, KHÔNG có action column):
    Header: | Mã NVL | Tên NVL | Nhóm | Giá (VND) | Lead time | NCC chính | Trạng thái |

  2 rows:
    N1-SB11 | Sữa bột nguyên kem | [CategoryBadge "NL chính" bg var(--cat-nl-chinh-bg) text var(--cat-nl-chinh-text)] | 45,000 (right-aligned) | 7-10 ngày | CheckCircle icon color var(--success) | GlowStatusBadge "Hoạt động"
    N2-PG01 | Chất ổn định | [CategoryBadge "Phụ gia" bg var(--cat-phu-gia-bg) text var(--cat-phu-gia-text)] | 120,000 | 14 ngày | "—" color var(--on-surface-subtle) | "Hoạt động"

  Giá format thousand separator: "45,000"
  Empty state: centered padding 40 color var(--on-surface-subtle) "NCC chưa được gán cho NVL nào."

Button [Ngừng HĐ] onClick → ConfirmDialog DEPENDENCY-WARNING:
  Icon ShieldAlert var(--error), title "Không thể ngừng hoạt động" color var(--error)
  Message "Nhà cung cấp NCC01 đang được liên kết với:"
  List bg var(--surface-container-low) rounded padding 12:
    • N1-SB11 — Sữa bột nguyên kem
    • N2-PG01 — Chất ổn định
  Footer italic text-xs: "Vui lòng gỡ các liên kết NVL trước khi thao tác."
  CHỈ [Đóng]. KHÔNG có Xác nhận.

═══ RÀNG BUỘC ═══ (như trên)
```

---

## GHI CHÚ IMPLEMENTATION

Nếu dùng Claude Code với project đã có `tokens.css` import trong `src/main.tsx`: bỏ block `:root { ... }` và `body { ... }` trong prompt, giữ nguyên class references. Claude Code sẽ tự biết các variables này đã global.

Nếu dùng v0 hoặc Claude artifact (single file): giữ nguyên block inline để component tự contain.

Sau mỗi page, verify 10-item checklist ở đầu file.
