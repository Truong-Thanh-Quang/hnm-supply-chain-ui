# D16 — PRODUCTION PROMPT PACK: BATCH 2 (v3, Kinetic Architect)

**Batch:** 2 — Material CRUD + Subform + StockCards
**Target:** v0.dev hoặc Claude artifact hoặc Claude Code
**Tech:** React 19.2 + TypeScript 6 + shadcn/ui (custom themed) + Tailwind CSS v4
**Design system:** **The Kinetic Architect** (per `DESIGN.md`)

**Cách dùng:** Mỗi prompt là **1 khối hoàn chỉnh**. Copy toàn bộ → paste → generate.

**Changelog v3:**
- ✨ Full Kinetic Architect alignment — CSS variables thay Tailwind hardcode
- ✨ Glassmorphism sidebar + app gradient
- ✨ Glow Status badges + CategoryBadge (NVL 3 variants)
- ✨ Zebra-less tables, UnderlineInput, FormSection no-border
- ✨ StockCards 4 state với design system tokens
- ✨ SupplierSubform inline-edit với UnderlineInput
- ✨ Cloud Shadow thay shadow Tailwind default

---

## THỨ TỰ CHẠY

| # | Prompt | Output | Độ phức tạp |
|---|--------|--------|-------------|
| 1 | MaterialListPage (L06) | `material-list-page.tsx` | Medium (4 filter, conditional styling) |
| 2 | MaterialDetailPage (D04) | `material-detail-page.tsx` | **High** (3 section, edit toggle, StockCards, SupplierSubform) |
| 3 | MaterialCreatePage (C06) | `material-create-page.tsx` | **High** (2-panel, auto is_primary logic) |

## CHECKLIST CONSISTENCY (10 tiêu chí)

- ☐ Sidebar 240px glassmorphism
- ☐ "Nguyên vật liệu" active highlight (bg primary-container + text primary + rounded 8 inset 12)
- ☐ Logo "HNM KHCU" top, Be Vietnam Pro
- ☐ Topbar 56px bg white no border
- ☐ Breadcrumb + PageHeader pattern
- ☐ CategoryBadge 3 variant: NL chính / Phụ gia / Bao bì (inline pill no dot)
- ☐ GlowStatusBadge: 4px dot + 11px UPPERCASE label
- ☐ DataTable zebra-less, hover bg surface-container-high
- ☐ UnderlineInput: bottom border only, 2px primary focus
- ☐ StockCards: bg surface-container-low + padding 16 + display number 32 Be Vietnam Pro

---

# PROMPT 1 — MaterialListPage (L06)

```
Tech: React 19.2 + TypeScript + shadcn/ui + Tailwind CSS v4.
Desktop only 1440px. UI tiếng Việt. Single file, default export.
Design system: The Kinetic Architect.
Không localStorage. Không hardcode Tailwind colors — dùng CSS variables.

Tạo MaterialListPage — danh sách NVL với 4 filter + conditional row styling, wrap AppShell glassmorphism.

═══ CSS VARIABLES (inline hoặc assume tokens.css imported) ═══

```css
:root {
  --primary: #004AC6;
  --primary-hover: #003BA3;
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
  --shadow-cloud: 0 12px 32px rgba(25,28,30,0.06);
  --shadow-cloud-sm: 0 4px 12px rgba(25,28,30,0.04);
  --shadow-cloud-lg: 0 24px 48px rgba(25,28,30,0.08);

  --error: #BA1A1A;
  --error-container: #FFDAD6;
  --warning: #B4541A;
  --warning-container: #FFDBCC;
  --success: #008545;
  --success-container: #7FFC97;

  --status-active-bg: #7FFC97;
  --status-active-text: #002109;
  --status-active-dot: #008545;
  --status-inactive-bg: #E2E8F0;
  --status-inactive-text: #475569;
  --status-inactive-dot: #94A3B8;

  --cat-nl-chinh-bg: #D0E1FB;
  --cat-nl-chinh-text: #001B4D;
  --cat-phu-gia-bg: #E8DBF2;
  --cat-phu-gia-text: #2D0F54;
  --cat-bao-bi-bg: #FFDBCC;
  --cat-bao-bi-text: #4A1700;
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

Load fonts:
```tsx
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap&subset=vietnamese" />
```

═══ APPSHELL ═══

SIDEBAR 240px fixed left, glassmorphism:
  - background: rgba(242, 244, 246, 0.7)
  - backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px)
  - no border-right
  - flex flex-col padding 16 12

  Logo top: "HNM KHCU" font-display 20 bold color var(--on-surface)

  Menu groups:

    GROUP "DỮ LIỆU NỀN" (expanded):
      Icon Database filled color var(--primary) 20x20
      Label "DỮ LIỆU NỀN" font-body 14 bold uppercase letter-spacing 0.02em color var(--on-surface)
      Chevron-down 16

      Sub-items (indent 36 left, height 36, font-body 14 weight 400):
        Thương nhân
        Đơn vị tính
        Nhà cung cấp
        Thể tích
        Dòng sản phẩm
        [Nguyên vật liệu]   ← ACTIVE
        Công thức
        SKU
        Định mức vật tư

      Active styling:
        - bg var(--primary-container) (#D0E1FB)
        - color var(--primary) (#004AC6)
        - font-weight 500
        - border-radius 8px
        - margin 0 12 (12px horizontal inset)
        - padding 8 12

      Hover (inactive): bg #F1F5F9

    GROUP "KH SẢN XUẤT" (collapsed): Icon Factory outline + KH Tháng / KH Tuần
    GROUP "NHU CẦU NVL" (collapsed): Icon ClipboardList + Tính NVL
    GROUP "BÁO CÁO" (collapsed): Icon BarChart + Tổng quan Công thức / Báo cáo KHSX
    GROUP "HỆ THỐNG" (collapsed): Icon Settings + Nhật ký thay đổi

TOPBAR 56px:
  - bg var(--surface-container-lowest) (#FFFFFF)
  - no border
  - flex justify-end items-center padding-right 24 gap 12

  Right: Avatar 32px bg var(--surface-container-high) + "KHCU Manager" 14 medium + ChevronDown

CONTENT:
  - padding-x 32, padding-y 24
  - bg transparent (show app gradient)

═══ CONTENT HEADER ═══

Breadcrumb: Trang chủ (muted, hover underline) > "Nguyên vật liệu" (on-surface, medium, no hover)

PageHeader:
  Left: h1 font-display 28 bold color var(--on-surface) "Nguyên vật liệu"
  Right: Button PRIMARY "+ Tạo NVL":
    background linear-gradient(135deg, var(--primary), color-mix(in srgb, var(--primary) 80%, var(--primary-container)))
    color var(--on-primary), padding 10 16 rounded-md text-sm font-medium

═══ PAGE CONTENT ═══

FILTER BAR (flex gap 12 margin-bottom 16 flex-wrap):
  Select "Nhóm" min-w 144 (Tất cả / NL chính / Phụ gia / Bao bì)
    - bg var(--surface-container-highest), border-bottom 1 var(--outline-variant), border-radius 8 8 0 0, padding 8 12
  Select "Trạng thái" min-w 144 (Tất cả / Hoạt động / Ngừng HĐ)
  Checkbox "Dưới tồn an toàn" (inline, theme primary color khi checked)
  Checkbox "Chưa có NCC chính"
  UnderlineInput search max-w 256 với Search icon left:
    - bg var(--surface-container-highest), border-bottom 1 var(--outline-variant), padding 8 12 pl-10, rounded-t-md
    - placeholder "Tìm theo mã hoặc tên..." color var(--on-surface-subtle)

TABLE zebra-less 8 cột:
  Container:
    - bg var(--surface-container-lowest) (#FFFFFF)
    - border-radius 12
    - shadow var(--shadow-cloud-sm)
    - NO border
    - overflow-hidden

  Header row:
    - padding 10 16
    - bg var(--surface-container-low) (#F2F4F6)
    - color var(--on-surface-variant)
    - font-body 14 medium

  Columns: | Mã | Tên | Nhóm | Đơn vị | Tồn HNM | Safety Stock | NCC chính | Trạng thái |

  Body rows:
    - padding 8 16
    - color var(--on-surface)
    - font-body 14
    - NO border-bottom
    - hover: bg var(--surface-container-high) (#E6E8EB) cursor-pointer
    - Click → console.log('navigate to /materials/' + material_code)

DATA MOCK (12 rows):
const MATERIALS = [
  { material_code: 'N1-SB11', material_name: 'Sữa bột nguyên kem', category: 'NL_Chinh', unit_display: 'Kilogram', current_stock_qty: 1250, safety_stock: 500, primary_supplier_name: 'Công ty TNHH Nguyên liệu ABC', status: 'Active' },
  { material_code: 'N1-SB12', material_name: 'Sữa bột gầy', category: 'NL_Chinh', unit_display: 'Kilogram', current_stock_qty: 250, safety_stock: 300, primary_supplier_name: 'Công ty TNHH Nguyên liệu ABC', status: 'Active' },
  { material_code: 'N1-DU01', material_name: 'Dầu thực vật', category: 'NL_Chinh', unit_display: 'Lít', current_stock_qty: 480, safety_stock: 200, primary_supplier_name: null, status: 'Active' },
  { material_code: 'N1-DU02', material_name: 'Đường kính trắng', category: 'NL_Chinh', unit_display: 'Kilogram', current_stock_qty: null, safety_stock: 800, primary_supplier_name: 'Công ty TNHH Nguyên liệu ABC', status: 'Active' },
  { material_code: 'N1-CA01', material_name: 'Cacao bột', category: 'NL_Chinh', unit_display: 'Kilogram', current_stock_qty: 0, safety_stock: 100, primary_supplier_name: null, status: 'Inactive' },
  { material_code: 'N2-PG01', material_name: 'Chất ổn định E407', category: 'Phu_Gia', unit_display: 'Kilogram', current_stock_qty: 45, safety_stock: 20, primary_supplier_name: 'Công ty Phụ gia TP Sài Gòn', status: 'Active' },
  { material_code: 'N2-PG02', material_name: 'Hương liệu vanilla', category: 'Phu_Gia', unit_display: 'Lít', current_stock_qty: 8, safety_stock: 10, primary_supplier_name: 'Công ty Phụ gia TP Sài Gòn', status: 'Active' },
  { material_code: 'N2-VT01', material_name: 'Vitamin D3 premix', category: 'Phu_Gia', unit_display: 'Kilogram', current_stock_qty: 12, safety_stock: 5, primary_supplier_name: 'Công ty Phụ gia TP Sài Gòn', status: 'Active' },
  { material_code: 'N3-BD02', material_name: 'Bịch sữa 110ml', category: 'Bao_Bi', unit_display: 'Cái', current_stock_qty: 125000, safety_stock: 50000, primary_supplier_name: 'Công ty CP Bao bì Đại Việt', status: 'Active' },
  { material_code: 'N3-MCTB', material_name: 'Màng co thân bịch', category: 'Bao_Bi', unit_display: 'Cuộn', current_stock_qty: 180, safety_stock: 100, primary_supplier_name: null, status: 'Active' },
  { material_code: 'N3-OH01', material_name: 'Ống hút giấy', category: 'Bao_Bi', unit_display: 'Cái', current_stock_qty: 15000, safety_stock: 30000, primary_supplier_name: 'Công ty TNHH Ống hút Xanh', status: 'Active' },
  { material_code: 'N3-TG01', material_name: 'Thùng giấy carton', category: 'Bao_Bi', unit_display: 'Cái', current_stock_qty: 12000, safety_stock: 5000, primary_supplier_name: 'Công ty CP Bao bì Đại Việt', status: 'Active' },
];

CATEGORY BADGE (cột Nhóm, inline pill no dot):
  padding 2 8, rounded-md, text-xs font-medium font-body:
    NL_Chinh: bg var(--cat-nl-chinh-bg) color var(--cat-nl-chinh-text) → "NL chính"
    Phu_Gia: bg var(--cat-phu-gia-bg) color var(--cat-phu-gia-text) → "Phụ gia"
    Bao_Bi: bg var(--cat-bao-bi-bg) color var(--cat-bao-bi-text) → "Bao bì"

GLOW STATUS BADGE (cột Trạng thái):
  inline-flex items-center gap 1.5 px 2.5 py 1 rounded-full:
    Dot w-1 h-1 rounded-full
    Label text-[11px] font-bold uppercase tracking-[0.04em]

  Active: bg var(--status-active-bg) text var(--status-active-text) dot var(--status-active-dot) → "Hoạt động"
  Inactive: bg var(--status-inactive-bg) text var(--status-inactive-text) dot var(--status-inactive-dot) → "Ngừng HĐ"

CONDITIONAL ROW STYLING:
  1. Derive is_below_safety = current !== null && current < safety
  2. Derive has_no_primary = !primary_supplier_name
  3. Status === 'Inactive': row opacity 70, bg var(--surface-container-low) nhẹ
  4. is_below_safety: row bg var(--error-container) opacity 40%, cột "Tồn HNM" color var(--error) font-semibold
  5. has_no_primary: cột "NCC chính" hiện "Chưa có" italic color var(--on-surface-subtle). Ngược lại: tên NCC color var(--on-surface)

Number format Vietnamese: toLocaleString('vi-VN') → 1250 → "1.250". Null → "—" color var(--on-surface-subtle).

PAGINATION (flex justify-between margin-top 16):
  Left: text-sm color var(--on-surface-muted) "Hiển thị 1–12 / 12"
  Right: button group [◀] [1] [▶] (sm outline)

CAPTION dưới pagination text-xs color var(--on-surface-muted) margin-top 8:
  "💡 Row tô đỏ nhẹ = tồn dưới mức an toàn. Italic xám = chưa có NCC chính."

═══ STATE ═══

useState cho filters + pagination. useMemo filteredMaterials applyFilters(MATERIALS, filters).

═══ RÀNG BUỘC ═══

❌ KHÔNG:
- Hardcode Tailwind colors (bg-blue-600, text-slate-500, border-slate-200, shadow-lg)
- Đổi menu, đổi thứ tự
- StatusBadge kiểu cũ (border-left 3px) — phải Glow Status
- DataTable có row dividers
- Pure black
- localStorage, mobile

✅ PHẢI:
- Google Fonts CDN
- Sidebar glassmorphism
- Active menu: primary-container bg + primary text + rounded 8 inset 12
- Cascade/dependency dialog patterns nếu có (page này không trigger, bỏ qua)
```

---

# PROMPT 2 — MaterialDetailPage (D04)

```
Tech + Design system: Kinetic Architect.

Tạo MaterialDetailPage — 3 section với edit mode toggle inline. Default materialCode='N1-SB11'.

═══ CSS VARIABLES + FONTS + APP GRADIENT ═══

(Copy nguyên block từ Prompt 1)

═══ APPSHELL ═══

(Giống Prompt 1, active "Nguyên vật liệu")

═══ CONTENT HEADER ═══

Breadcrumb:
  Read mode: Trang chủ > Nguyên vật liệu > Sữa bột nguyên kem
  Edit mode: Trang chủ > Nguyên vật liệu > Sữa bột nguyên kem > Sửa

PageHeader:
  Left: h1 font-display 28 bold color var(--on-surface) "Sữa bột nguyên kem" + cạnh title GlowStatusBadge "Hoạt động" (gap 12 items-center)

  Right (gap 8):
    Read mode:
      Button [Sửa] secondary: bg var(--secondary-container, #D0E1FB) color var(--on-surface) padding 10 16 rounded-md
      Button [Ngừng HĐ] destructive outline: border 1 var(--error) color var(--error) bg transparent hover bg var(--error-container)
    Edit mode:
      Button [Huỷ] secondary
      Button [Lưu] primary: bg var(--primary) color var(--on-primary)

═══ DATA MOCK ═══

const MATERIAL = {
  material_code: 'N1-SB11',
  material_name: 'Sữa bột nguyên kem',
  category: 'NL_Chinh',
  unit: 'kg',
  unit_display: 'Kilogram',
  safety_stock: 500,
  packaging_spec: 'Bao 25kg',
  shelf_life_days: 720,
  current_stock_qty: 1250,
  stock_in_transit: 200,
  stock_at_supplier: 3000,
  stock_updated_at: '2026-04-16T06:30:00Z',
  status: 'Active',
};

const AVAILABLE_STOCK = 1250 + 200 - 500;  // 950

const SUPPLIERS = [
  { id: 'ms-001', supplier_code: 'NCC01', supplier_name: 'Công ty TNHH Nguyên liệu ABC', unit_price: 45000, lead_time_note: '7-10 ngày', is_primary: true, status: 'Active' },
  { id: 'ms-002', supplier_code: 'NCC03', supplier_name: 'Công ty Phụ gia TP Sài Gòn', unit_price: 47500, lead_time_note: '14 ngày', is_primary: false, status: 'Active' },
];

═══ SECTION 1 — THÔNG TIN CHUNG ═══

FormSection card:
  bg var(--surface-container-lowest) rounded-xl padding 24 NO border margin-bottom 24 shadow-cloud-sm

  Title font-display text-[24px] font-semibold color var(--on-surface) margin-bottom 16: "Thông tin chung"

  Grid grid-cols-2 gap 16:

    CỘT TRÁI (space-y 12):
      Field "Mã NVL":
        Read: Label "Mã NVL" 14 color var(--on-surface-muted) + Value "N1-SB11" 14 color var(--on-surface) font-medium
        Edit: Label + UnderlineInput disabled bg var(--surface-container) opacity 60% value "N1-SB11"

      Field "Tên NVL":
        Read: label:value "Sữa bột nguyên kem"
        Edit: UnderlineInput editable

      Field "Nhóm":
        Read: Label + CategoryBadge "NL chính" (bg var(--cat-nl-chinh-bg) color var(--cat-nl-chinh-text) px 2 py 0.5 rounded-md text-xs font-medium)
        Edit: Radio group horizontal (● N1 ○ N2 ○ N3) — disabled, border-color primary khi selected

      Field "Đơn vị tính":
        Read: label:value "Kilogram (kg)"
        Edit: Select shadcn themed primary, value "Kilogram (kg)"

    CỘT PHẢI (space-y 12):
      Field "Tồn an toàn":
        Read: label:value "500 kg"
        Edit: UnderlineInput type number value 500

      Field "Quy cách bao gói":
        Read: "Bao 25kg"
        Edit: UnderlineInput editable

      Field "Hạn sử dụng (ngày)":
        Read: "720"
        Edit: UnderlineInput type number value 720

      Field "Trạng thái":
        Read: GlowStatusBadge "Hoạt động"
        Edit: Switch themed primary, default On

═══ SECTION 2 — TỒN KHO ═══

FormSection card:
  bg var(--surface-container-lowest) rounded-xl padding 24 NO border margin-bottom 24

  Header flex items-center gap 8 margin-bottom 4:
    Title font-display text-[24px] font-semibold "Tồn kho"

  Subtitle text-sm color var(--on-surface-muted) margin-bottom 16:
    "Cập nhật: 16/04/2026 13:30 · Nguồn: Zoho Inventory"

Note row (luôn hiển thị):
  padding 8 12 bg var(--surface-container-low) rounded-lg margin-bottom 12 flex items-start gap 8:
    Icon Info color var(--on-surface-muted) 16
    Text text-xs color var(--on-surface-muted): "Tồn kho đồng bộ tự động từ Zoho Inventory, không thể sửa thủ công."

3 STOCK CARDS grid grid-cols-3 gap 16:

  Each card (bg var(--surface-container-low) rounded-lg padding 16):
    Label text-[11px] font-bold uppercase tracking-[0.04em] color var(--on-surface-muted): "TỒN TẠI HNM" (hoặc "ĐANG VỀ" / "TỒN TẠI NCC (THAM KHẢO)")
    Value font-display text-[32px] font-bold color var(--on-surface) margin-top 8: "1,250" (toLocaleString)
    Unit text-sm color var(--on-surface-muted) margin-top 2: "kg"

  Card 1: Label "Tồn tại HNM", Value "1.250", Unit "kg"
  Card 2: Label "Đang về", Value "200", Unit "kg"
  Card 3: Label "Tồn tại NCC (tham khảo)", Value "3.000", Unit "kg"

AVAILABLE SUMMARY (margin-top 16):
  Nếu AVAILABLE_STOCK >= 0:
    padding 16, bg var(--success-container), rounded-lg, border-left 3px solid var(--success)
    Flex row items-center justify-between:
      Label text-sm color var(--on-surface) font-medium: "Khả dụng = 1.250 + 200 − 500 ="
      Value font-display text-[32px] font-bold color var(--success) darkness:  "950 kg"

  Nếu AVAILABLE_STOCK < 0:
    bg var(--error-container), border-left 3 solid var(--error)
    Value color var(--error) (tô đỏ)

═══ SECTION 3 — NHÀ CUNG CẤP ═══

FormSection card:
  bg var(--surface-container-lowest) rounded-xl padding 24 NO border

  Header flex justify-between items-center margin-bottom 16:
    Title font-display text-[24px] font-semibold "Nhà cung cấp"
    Button [+ Thêm dòng NCC] secondary small (bg var(--secondary-container) padding 8 12 rounded-md text-sm với Plus icon left)

Bảng zebra-less 6 cột:
  Header bg var(--surface-container-low) padding 8 16 color var(--on-surface-variant) 14 medium:
    | Mã NCC | Tên | Giá (VND) | Lead time | NCC chính | Thao tác |

  Body rows padding 8 16 NO border hover bg var(--surface-container-high):

    Read mode row 1:
      "NCC01" | "Công ty TNHH Nguyên liệu ABC" | "45.000" right-aligned | "7-10 ngày" | CheckCircle icon color var(--success) 20 | Button [Gỡ] ghost color var(--error) hover bg var(--error-container) text-xs (chỉ enabled edit mode)
    Row 2:
      "NCC03" | "Công ty Phụ gia TP Sài Gòn" | "47.500" | "14 ngày" | "—" color var(--on-surface-subtle) | [Gỡ]

    Edit mode (khi toàn page edit):
      Cell 1: Select shadcn themed primary, min-w 128
      Cell 2: Text readonly bg var(--surface-container) color var(--on-surface-muted)
      Cell 3: UnderlineInput type number right-aligned
      Cell 4: UnderlineInput text
      Cell 5: Checkbox shadcn themed primary
      Cell 6: Button [Gỡ] ghost red với X icon

═══ INTERACTIONS ═══

const [editMode, setEditMode] = useState(false);

Button [Sửa] onClick: setEditMode(true).
Button [Huỷ] onClick: reset + setEditMode(false).
Button [Lưu] onClick: mock save + Toast success + setEditMode(false).

Button [Ngừng HĐ] onClick → ConfirmDialog CASCADE-WARNING:
  Overlay bg rgba(25,28,30,0.4) backdrop-blur 4px
  Modal width 480 bg var(--surface-bright) rounded-xl padding 24 shadow var(--shadow-cloud-lg)
  Icon AlertTriangle color var(--warning) 24
  Title font-display 18 semibold: "Xác nhận ngừng hoạt động"
  Message text-sm color var(--on-surface) line-height 1.6: "Ngừng hoạt động NVL N1-SB11 — Sữa bột nguyên kem?"
  Cascade box bg var(--warning-container) border-left 3 var(--warning) rounded padding 12 margin-y 12:
    Title font-medium: "Tác động kèm theo:"
    List bullet space-y 1 text-sm:
      • 2 liên kết Nhà cung cấp sẽ bị ngừng theo
      • Dữ liệu giữ lại phục vụ audit
  Note italic text-xs color var(--on-surface-muted): "Có thể kích hoạt lại sau."
  Footer flex justify-end gap 8:
    Button [Huỷ] secondary
    Button [Xác nhận] DESTRUCTIVE (bg var(--error) color white hover darken)

═══ SUPPLIER SUBFORM ACTIONS ═══

[+ Thêm dòng NCC] onClick:
  const newRow = {
    id: crypto.randomUUID(),
    supplier_code: '',
    unit_price: null,
    lead_time_note: '',
    is_primary: suppliers.length === 0  // Lần đầu: auto primary. Từ lần 2: false.
  };
  setSuppliers([...suppliers, newRow]);

[Gỡ] onClick: ConfirmDialog simple "Gỡ NCC [name]? NVL không còn NCC này." → on confirm: auto re-primary if needed.

Checkbox is_primary toggle: set chỉ row này true, các row khác false.

═══ RÀNG BUỘC ═══

❌ KHÔNG:
- Hardcode Tailwind colors
- Section 2 editable (LUÔN read-only)
- material_code editable
- Dùng dependency-warning kiểu Prompt 1 — Material Inactive dùng CASCADE-WARNING
- Stock fields editable

✅ PHẢI:
- Edit mode toggle đồng bộ cho Section 1 + Section 3
- Section 2 luôn read-only + sync note banner
- Cloud Shadow + Background Shift (no border cards)
- Glow Status + Category Badges
```

---

# PROMPT 3 — MaterialCreatePage (C06)

```
Tech + Design system: Kinetic Architect.

Tạo MaterialCreatePage — full-page form 2-panel. Panel A bắt buộc, Panel B optional.
Atomic save: Material + N Material_Supplier trong 1 transaction.

═══ CSS VARIABLES + FONTS + APPSHELL ═══

(Copy từ Prompt 1, sidebar active "Nguyên vật liệu")

═══ CONTENT HEADER ═══

Breadcrumb: Trang chủ > Nguyên vật liệu (hover underline) > "Tạo NVL" (on-surface medium)

PageHeader:
  Left: h1 font-display 28 bold "Tạo Nguyên vật liệu"
  Right: (trống — actions ở footer sticky)

═══ DROPDOWN DATA ═══

const UOMS = [
  { uom_code: 'kg', uom_name: 'Kilogram' },
  { uom_code: 'lit', uom_name: 'Lít' },
  { uom_code: 'gam', uom_name: 'Gram' },
  { uom_code: 'cai', uom_name: 'Cái' },
  { uom_code: 'cuon', uom_name: 'Cuộn' },
  { uom_code: 'hop', uom_name: 'Hộp' },
];
// Select display: `${uom_name} (${uom_code})`

const SUPPLIERS_ACTIVE = [
  { supplier_code: 'NCC01', supplier_name: 'Công ty TNHH Nguyên liệu ABC' },
  { supplier_code: 'NCC02', supplier_name: 'Công ty CP Bao bì Đại Việt' },
  { supplier_code: 'NCC03', supplier_name: 'Công ty Phụ gia TP Sài Gòn' },
  { supplier_code: 'NCC04', supplier_name: 'Công ty TNHH Ống hút Xanh' },
];
// Select display: `${supplier_code} — ${supplier_name}`

═══ PANEL A — THÔNG TIN NVL ═══

FormSection card:
  bg var(--surface-container-lowest) rounded-xl padding 24 NO border shadow-cloud-sm margin-bottom 24

  Header flex justify-between items-center margin-bottom 16:
    Title font-display 24 semibold "Thông tin NVL"
    Badge "Bắt buộc" px 2 py 0.5 rounded text-xs font-medium bg var(--primary-container) color var(--on-primary-container)

  Form grid grid-cols-2 gap 24:

    CỘT TRÁI (space-y 16):
      Field "Nhóm *":
        Label 14 medium + Radio group horizontal gap 16 padding-top 4:
          ○ N1 — NL chính
          ○ N2 — Phụ gia
          ○ N3 — Bao bì
        Logic: N1 → category='NL_Chinh' prefix 'N1-'. N2 → 'Phu_Gia' 'N2-'. N3 → 'Bao_Bi' 'N3-'.
        Radio style: bg white, border 2 primary khi selected, padding 6 label

      Field "Mã NVL *":
        Label + UnderlineInput required placeholder dynamic "VD: [prefix]SB15"
        Caption text-xs color var(--on-surface-muted): "Mã phải có prefix [N1-/N2-/N3-] tương ứng nhóm. Không đổi được sau tạo."

      Field "Tên NVL *":
        Label + UnderlineInput required placeholder "VD: Sữa bột nguyên kem"

      Field "Đơn vị tính *":
        Label + Select shadcn themed primary, options UOMS, placeholder "Chọn đơn vị..."

    CỘT PHẢI (space-y 16):
      Field "Tồn an toàn":
        Label + UnderlineInput type number min=0 default 0 placeholder "0"

      Field "Quy cách bao gói":
        Label + UnderlineInput placeholder "VD: Bao 25kg, Thùng 10L"

      Field "Hạn sử dụng (ngày)":
        Label + UnderlineInput type number placeholder "Để trống nếu không áp dụng"
        Caption text-xs color var(--on-surface-muted): "Informational — hỗ trợ FIFO/FEFO"

      Field "Trạng thái":
        Label + Switch themed primary default On (Active)

═══ PANEL B — NHÀ CUNG CẤP ═══

FormSection card:
  bg var(--surface-container-lowest) rounded-xl padding 24 NO border margin-bottom 24

  Header flex justify-between items-center margin-bottom 16:
    Title font-display 24 semibold "Nhà cung cấp"
    Badge "Tuỳ chọn" px 2 py 0.5 rounded text-xs bg var(--surface-container-high) color var(--on-surface-muted)

  EMPTY STATE (suppliers.length === 0):
    Centered padding 40 space-y 2:
      Icon Users color var(--on-surface-subtle) 40 mx-auto
      Text text-sm color var(--on-surface-muted) font-medium margin-top 12: "Chưa gán nhà cung cấp"
      Text text-xs color var(--on-surface-subtle) margin-top 4: "NVL sẽ được tạo không có NCC. Có thể gán sau."
      Button [+ Thêm dòng NCC] secondary margin-top 16:
        bg var(--secondary-container) color var(--on-surface) padding 10 16 rounded-md text-sm với Plus icon

  FILLED STATE (suppliers.length > 0):
    Bảng zebra-less 6 cột inline-edit:
      Header bg var(--surface-container-low) padding 8 16 color var(--on-surface-variant) 14 medium:
        | Mã NCC | Tên | Giá (VND) | Lead time | NCC chính | Thao tác |

      Body rows padding 8 16 NO border:
        Cell 1: Select shadcn primary min-w 144 (exclude đã thêm)
        Cell 2: Text readonly bg var(--surface-container) color var(--on-surface-muted) (auto-resolve từ supplier_code)
        Cell 3: UnderlineInput type number min=0 placeholder "0" right-aligned
        Cell 4: UnderlineInput text max 200
        Cell 5: Checkbox shadcn primary
        Cell 6: Button [X] ghost color var(--error) hover bg var(--error-container)

    Footer row padding-top 12:
      Button [+ Thêm dòng NCC] secondary

  Notes text-xs color var(--on-surface-muted) space-y 1 margin-top 12:
    • Mỗi NVL tối đa 1 NCC chính. Tick ô "NCC chính" trên dòng khác sẽ auto uncheck dòng cũ.
    • Giá có thể để trống nếu chưa có.
    • Mỗi NCC chỉ được gán 1 lần cho NVL này.

═══ AUTO IS_PRIMARY LOGIC (FE) ═══

const [suppliers, setSuppliers] = useState<Row[]>([]);

addSupplierRow():
  const newRow = {
    id: crypto.randomUUID(),
    supplier_code: '',
    unit_price: null,
    lead_time_note: '',
    is_primary: suppliers.length === 0  // Lần đầu: auto. Từ lần 2+: false.
  };
  setSuppliers([...suppliers, newRow]);

removeSupplierRow(rowId):
  const removed = suppliers.find(s => s.id === rowId);
  let remaining = suppliers.filter(s => s.id !== rowId);
  if (removed?.is_primary && remaining.length > 0) {
    remaining = remaining.map((s, i) => ({ ...s, is_primary: i === 0 }));
  }
  setSuppliers(remaining);

togglePrimary(rowId):
  setSuppliers(suppliers.map(s => ({ ...s, is_primary: s.id === rowId })));

updateRow(rowId, field, value): standard update.

═══ FOOTER STICKY BOTTOM ═══

position sticky bottom-0 bg var(--surface-container-lowest) border-top ghost padding 16 margin-top 24 z-10:
  flex justify-end gap 8:
    Button [Huỷ] secondary
    Button [Lưu] primary

═══ SAVE FLOW ═══

onClick [Lưu]:
  1. Validate Panel A:
     V-MAT-01: material_code required, prefix khớp category, unique (mock check)
     V-MAT-02: material_name required, max 200
     V-MAT-04: unit required
  2. Validate Panel B (nếu suppliers.length > 0):
     V-MAT-06: mỗi row có supplier_code
     V-MAT-07: max 1 row is_primary (FE đảm bảo)
     V-MAT-08: unit_price ≥ 0 nếu có
     V-MAT-09: mỗi supplier_code 1 lần

  3. Fail:
     TOP ERROR BANNER (padding 12 bg var(--error-container) border-left 3 var(--error) rounded margin-bottom 16):
       Icon XCircle color var(--error) 20
       Text font-medium color var(--error): "Có N lỗi cần sửa:"
       List bullet text-xs color var(--on-error-container): lỗi chi tiết
     Highlight fields lỗi: border-bottom 2 var(--error) + caption text-xs var(--error)
     Scroll to first error + focus.

  4. Pass:
     Mock atomic save
     Toast SUCCESS top-right (bg var(--success-container) border-left 3 var(--success) padding 12 16 rounded auto 5s):
       Icon CheckCircle var(--success) 20
       Text "Lưu thành công. Đang chuyển đến chi tiết..."
     console.log('navigate to /materials/<code>')

  5. Post-save soft warnings (Toast INFO bg var(--info-container) border-left 3 var(--info)):
     Nếu suppliers.length === 0: "NVL chưa có NCC. Vui lòng gán trước khi lập kế hoạch SX."
     Nếu suppliers.length >= 2 AND không có primary: "NVL chưa có NCC chính. Hệ thống sẽ gợi ý."

onClick [Huỷ]:
  Nếu dirty → ConfirmDialog SIMPLE:
    Icon AlertTriangle var(--warning)
    Title "Xác nhận huỷ"
    Message "Bạn có thay đổi chưa lưu. Thoát?"
    Footer: [Ở lại] secondary + [Thoát] destructive (bg var(--error) color white)

═══ RÀNG BUỘC ═══

❌ KHÔNG:
- Hardcode Tailwind colors
- Đổi layout (PHẢI 2-panel cùng page, KHÔNG wizard)
- localStorage

✅ PHẢI:
- material_code prefix validate khớp category (N1/N2/N3)
- Auto is_primary logic đúng 3 case (add, remove primary, toggle)
- Atomic save Material + Material_Supplier
- Cloud Shadow + Background Shift cards
- Toast bg tokens theo variant
```

---

## GHI CHÚ IMPLEMENTATION

**Dùng Claude Code với tokens.css imported:** bỏ block `:root { ... }` và `body { background: ... }` trong prompt — Claude Code sẽ biết các CSS variables global.

**Dùng v0 hoặc Claude artifact (single file):** giữ nguyên block inline để component self-contain.

**Thứ tự recommend:** Prompt 1 (L06) pilot → Prompt 2 (D04, complex nhất) → Prompt 3 (C06, atomic save).

Sau mỗi page, verify 10-item checklist ở đầu file.
