# D16 — PRODUCTION PROMPT PACK: BATCH 3 (Kinetic Architect)

**Batch:** 3 — Formula / SKU / BOM (Complex Master Data)
**Target:** Claude Code (đã có DESIGN.md + tokens.css + AppShell + shared components)
**Tech:** React 19.2 + TypeScript 6 + shadcn/ui + Tailwind CSS v4
**Design system:** The Kinetic Architect (tokens.css đã import)

**Ghi chú cho Claude Code:** Batch 3 assume shared components đã được build ở Batch 1+2 (AppShell glassmorphism, GlowStatusBadge, CategoryBadge, DataTable zebra-less, UnderlineInput, FormSection, ConfirmDialog 3 variant, Breadcrumb, PageHeader). Dùng CSS variables từ tokens.css — KHÔNG hardcode Tailwind colors.

---

## THỨ TỰ BUILD

| # | Prompt | Page | Complexity | Dependencies |
|---|--------|------|-----------|-------------|
| 1 | FormulaListPage | L07 | Medium | — |
| 2 | FormulaDetailPage | D07 | **High** | FormulaLineSubform |
| 3 | FormulaCreatePage | C07 | **High** | FormulaLineSubform |
| 4 | SkuListPage | L08 | Medium | — |
| 5 | SkuDetailPage | D08 | Medium | — |
| 6 | SkuCreatePage | C08 | **High** | SkuCodePreview, dropdowns cross-entity |
| 7 | BomListPage | L09 | Medium | — |
| 8 | BomDetailPage | D09 | **High** | BomSectionA, BomSectionB |
| 9 | BomCreatePage | C09 | **Highest** | Auto-inherit, BomSectionA/B |

**Pre-step:** Tạo types/batch3.ts + mocks (formulas, skus, boms) từ D10_HNM_BatchPack_Batch3.md section 2+3 trước khi build pages.

---

# PROMPT 1 — FormulaListPage (L07)

```
Tạo FormulaListPage — danh sách Công thức phối trộn.

Sidebar active: "Công thức"
Breadcrumb: Trang chủ > Công thức
PageHeader: "Công thức" + [+ Tạo công thức] primary

FILTER BAR:
  Select "Thương nhân" min-w 160 (options: Tất cả + merchants Active)
  Select "Dòng SP" min-w 160 (options: Tất cả + product_lines Active)
  Select "Trạng thái" min-w 140 (Tất cả / Nháp / Hoạt động / Ngừng dùng)
  UnderlineInput search "Tìm theo mã hoặc tên..."

TABLE zebra-less 7 cột:
  | Mã | Tên công thức | Thương nhân | Dòng SP | Số NVL | Số SKU | Trạng thái |

  Cột "Thương nhân": merchant_name text
  Cột "Dòng SP": product_line_name text
  Cột "Số NVL": line_count (number, right-aligned)
  Cột "Số SKU": sku_count (number, right-aligned). Nếu 0: "—" muted
  Cột "Trạng thái": GlowStatusBadge (draft/active/deprecated)

  Row hover, click → navigate /formulas/{formula_code}

Data: MOCK_FORMULA_LIST từ mocks/formulas.ts (8 rows).

Pagination: "Hiển thị 1–8 / 8"
```

---

# PROMPT 2 — FormulaDetailPage (D07)

```
Tạo FormulaDetailPage — 2 section: Thông tin chung + Danh sách NVL phối trộn.

Props: formulaCode (default 'G33')
Sidebar active: "Công thức"
Breadcrumb: Trang chủ > Công thức > Sữa tiệt trùng HNM

PageHeader:
  Left: "Sữa tiệt trùng HNM" (font-display 28 bold) + GlowStatusBadge "Hoạt động"
  Right (theo status):
    Draft: [Kích hoạt] primary + [Sửa] secondary
    Active: [Ngừng dùng] destructive outline
    Deprecated: disabled (no actions)

═══ SECTION 1 — THÔNG TIN CHUNG ═══

FormSection card, title "Thông tin chung"
Grid 2 cột label:value:
  Trái: Mã CT (G33), Tên (Sữa tiệt trùng HNM), Thương nhân (Hanoimilk), Dòng SP (Sữa tiệt trùng UHT)
  Phải: Trạng thái (GlowStatusBadge), Ngày hiệu lực (15/01/2025), Mô tả (text italic), Ngày tạo (10/01/2025)

═══ SECTION 2 — DANH SÁCH NVL PHỐI TRỘN ═══

FormSection card, title "NVL phối trộn (Formula_Line)"
Subtitle text-xs muted: "NVL N1 (NL chính) + N2 (Phụ gia) trong công thức. Dosage = kg/lít NVL per 1 tấn thành phẩm."

Table zebra-less 5 cột:
  | Mã NVL | Tên NVL | Nhóm | Dosage | Đơn vị |

  Cột "Nhóm": CategoryBadge (nl_chinh hoặc phu_gia)
  Cột "Dosage": right-aligned, number format (80,0 / 25,0 / 12,5 / 55,0 / 2,5)
  Cột "Đơn vị": unit_display

Data: MOCK_FORMULA_G33.formula_lines (5 rows)

Footer ghi chú text-xs muted:
  "Tổng dosage: {sum} — Giá trị tham khảo, không validate tổng Phase 1."

═══ INTERACTIONS ═══

[Ngừng dùng] (chỉ khi Active) onClick:
  Nếu sku_count > 0 (G33 có 12 SKU):
    → ConfirmDialog CASCADE-WARNING:
      Title "Xác nhận ngừng dùng công thức"
      Message "Ngừng dùng CT G33 — Sữa tiệt trùng HNM?"
      Cascade box:
        "Tác động kèm theo:"
        • 12 SKU tham chiếu công thức này sẽ nhận thông báo cần review
        • BOM liên quan sẽ được thông báo cần kiểm tra
      Note: "Các SKU và BOM không bị thay đổi tự động."
      Footer: [Huỷ] + [Ngừng dùng] destructive

  Nếu sku_count === 0:
    → ConfirmDialog SIMPLE: "Ngừng dùng CT? Thao tác không hoàn tác."

[Kích hoạt] (chỉ khi Draft): mock → toggle status Active + Toast success
[Sửa] (chỉ khi Draft): navigate /formulas/{code}/edit (hoặc inline edit mode tương tự Material)
```

---

# PROMPT 3 — FormulaCreatePage (C07)

```
Tạo FormulaCreatePage — full-page form 2 section: Thông tin + NVL phối trộn.

Sidebar active: "Công thức"
Breadcrumb: Trang chủ > Công thức > Tạo công thức
PageHeader: "Tạo công thức"

═══ SECTION 1 — THÔNG TIN CÔNG THỨC ═══

FormSection card, title "Thông tin công thức", badge "Bắt buộc"

Grid 2 cột:
  Trái:
    "Mã công thức *": UnderlineInput max 3 chars uppercase placeholder "VD: G33"
    "Tên công thức *": UnderlineInput max 200 placeholder "VD: Sữa tiệt trùng HNM"
    "Thương nhân *": Select dropdown (options: merchants Active)
    "Dòng sản phẩm *": Select dropdown (options: product_lines Active)

  Phải:
    "Ngày hiệu lực": UnderlineInput type date (optional)
    "Mô tả": Textarea rows=3 (optional) max 500

═══ SECTION 2 — NVL PHỐI TRỘN (FormulaLineSubform) ═══

FormSection card, title "NVL phối trộn", badge "Ít nhất 1 dòng"

EMPTY STATE (nếu chưa có dòng):
  StateDisplay: Icon Beaker muted + "Chưa thêm NVL phối trộn" + "Mỗi công thức cần ít nhất 1 NVL." + Button [+ Thêm NVL]

FILLED STATE:
  Table inline-edit 5 cột:
    | NVL | Tên | Dosage (per tấn TP) | Đơn vị | Thao tác |

    Cell 1 "NVL": Select dropdown (options: Materials Active where category IN (NL_Chinh, Phu_Gia), exclude đã thêm)
      Display: "{material_code} — {material_name}"
    Cell 2 "Tên": auto-resolved text readonly
    Cell 3 "Dosage": UnderlineInput type number min=0.001 step=0.1 right-aligned placeholder "0.0"
    Cell 4 "Đơn vị": Select dropdown (options: UoMs Active)
    Cell 5: Button [X] ghost error

  Footer: Button [+ Thêm NVL] secondary
  Notes text-xs muted:
    • Chỉ chấp nhận NVL nhóm NL chính (N1) hoặc Phụ gia (N2). Bao bì (N3) được thêm ở BOM.
    • Dosage = lượng NVL (kg/lít) cần cho 1 tấn thành phẩm.
    • Mỗi NVL chỉ xuất hiện 1 lần trong công thức.

═══ FOOTER ═══

Sticky bottom: [Huỷ] secondary + [Lưu (Nháp)] primary

SAVE:
  Validate: formula_code required max 3, formula_name required, merchant required, product_line required, ít nhất 1 Formula_Line, mỗi line dosage > 0 + material + unit required.
  Error: Top error banner + highlight fields.
  OK: Toast success → navigate /formulas/{code}

CANCEL: dirty check → ConfirmDialog simple.
```

---

# PROMPT 4 — SkuListPage (L08)

```
Tạo SkuListPage — danh sách SKU.

Sidebar active: "SKU"
Breadcrumb: Trang chủ > SKU
PageHeader: "SKU" + [+ Tạo SKU] primary

FILTER BAR:
  Select "Thương nhân" min-w 160
  Select "Dòng SP" min-w 140
  Select "Thể tích" min-w 120
  Select "Trạng thái" min-w 140 (Tất cả / Nháp / Hoạt động / Ngừng SX)
  Checkbox "Chưa có BOM"
  UnderlineInput search "Tìm theo mã hoặc tên..."

TABLE zebra-less 8 cột:
  | Mã SKU | Tên SP | Thương nhân | Dòng SP | Thể tích | Công thức | BOM | Trạng thái |

  Cột "Mã SKU": sku_display (có khoảng trắng), font-mono text-sm
  Cột "BOM": nếu has_bom → CheckCircle icon green + "Có"; nếu !has_bom → "Chưa có" italic muted
  Cột "Trạng thái": GlowStatusBadge (draft/active/discontinued)

  Row hover, click → navigate /skus/{sku_code}

Data: MOCK_SKU_LIST (10 rows)

CONDITIONAL:
  Status Discontinued → row opacity 70
  has_bom false → cột BOM hiện "Chưa có" italic muted color warning nhẹ

Pagination: "Hiển thị 1–10 / 10"
```

---

# PROMPT 5 — SkuDetailPage (D08)

```
Tạo SkuDetailPage — 2 section: Thông tin SKU + BOM liên kết.

Props: skuCode (default 'AVTV66102BUG33')
Sidebar active: "SKU"
Breadcrumb: Trang chủ > SKU > AVT V66102 B U G33

PageHeader:
  Left: "Sữa tiệt trùng AVT hương dâu" (font-display 28) + GlowStatusBadge "Hoạt động"
  Right:
    Active: [Ngừng SX] destructive outline
    Draft: [Kích hoạt] primary + [Sửa] secondary
    Discontinued: disabled

═══ SECTION 1 — THÔNG TIN SKU ═══

FormSection card, title "Thông tin SKU"
Grid 2 cột label:value:
  Trái:
    Mã SKU: "AVTV66102BUG33" (font-mono)
    Hiển thị: "AVT V66102 B U G33"
    Tên sản phẩm: "Sữa tiệt trùng AVT hương dâu"
    Mã sản phẩm: "V66102"
    Công thức: "G33 — Sữa tiệt trùng HNM" (link style, hover underline)

  Phải:
    Thương nhân: "AVT" (kế thừa, readonly tag)
    Dòng SP: "Sữa tiệt trùng (UHT)" (kế thừa, readonly tag)
    Thể tích: "110ml (B)"
    Mã vạch: "8936042060029" (EAN13)
    Override: "Không" (hoặc "Có — [lý do]" nếu is_override)
    Ngày tạo: 15/02/2025

"Kế thừa" fields (merchant, product_line): hiển thị với tag nhỏ text-xs bg surface-container-low rounded padding 2 4: "Kế thừa từ CT"

═══ SECTION 2 — ĐỊNH MỨC VẬT TƯ (BOM) ═══

FormSection card, title "Định mức vật tư (BOM)"

Nếu has_bom:
  Info row: "BOM-001 · Hoạt động · Hiệu lực: 01/03/2025"
  Button [Xem chi tiết BOM →] secondary (navigate /boms/BOM-001)

  Preview table zebra-less 5 cột (read-only summary):
    | NVL | Tên | Nhóm | Định mức/tấn | Hao hụt |
    Hiển thị 3-5 dòng đầu + "... và N dòng khác" nếu > 5

Nếu !has_bom:
  StateDisplay empty:
    Icon Package muted 40px
    "SKU chưa có BOM"
    "Tạo BOM để hoàn thiện định mức vật tư cho sản phẩm này."
    Button [+ Tạo BOM] primary (navigate /boms/new?sku={sku_code})

═══ INTERACTIONS ═══

[Ngừng SX] onClick (Active only):
  Nếu has_bom → CASCADE-WARNING:
    "Ngừng SX SKU AVTV66102BUG33?"
    Cascade: "BOM-001 liên kết sẽ bị vô hiệu. Không thể dùng trong kế hoạch SX mới."
  Nếu !has_bom → SIMPLE confirm
```

---

# PROMPT 6 — SkuCreatePage (C08)

```
Tạo SkuCreatePage — full-page form với SKU auto-gen preview.

Sidebar active: "SKU"
Breadcrumb: Trang chủ > SKU > Tạo SKU
PageHeader: "Tạo SKU"

═══ FORM ═══

FormSection card, title "Thông tin SKU"

Grid 2 cột:
  CỘT TRÁI:
    "Công thức *": Select dropdown (options: Formulas Active only)
      Display: "{formula_code} — {formula_name} ({merchant_name})"
      Khi chọn → auto-fill merchant_code + product_line (read-only display)

    "Thương nhân": Text readonly bg surface-container + tag "Kế thừa từ CT"
      Auto-fill từ Formula.merchant_code sau khi chọn CT

    "Dòng sản phẩm": Text readonly bg surface-container + tag "Kế thừa từ CT"
      Auto-fill từ Formula.product_line

    "Mã sản phẩm (product_code) *": UnderlineInput max 7 chars uppercase
      Helper text: "6-7 ký tự. Segment 2 trong mã SKU."
      Placeholder: "VD: V66102"

    "Tên sản phẩm *": UnderlineInput max 200
      Placeholder: "VD: Sữa tiệt trùng AVT hương dâu"

  CỘT PHẢI:
    "Thể tích *": Select dropdown (options: Volumes Active)
      Display: "{volume_label} ({volume_code})"

    "Mã vạch": UnderlineInput max 50 (optional)
    "Loại mã vạch": Select (EAN13 / CODE128 / QR / Other) — chỉ hiện khi barcode có giá trị

    "Override mã SKU": Checkbox
      Khi checked → hiện:
        "Mã SKU override *": UnderlineInput (user nhập tay)
        "Lý do override *": UnderlineInput max 200 (required)

═══ SKU CODE PREVIEW (SkuCodePreview component) ═══

Fixed panel hoặc sticky section (bg primary-fixed rounded-lg padding 16 margin-top 16):

  Title text-sm font-medium: "Mã SKU tự sinh"

  Preview segments (flex gap 4 items-center):
    [AVT] (bg primary-container rounded px-2 text-sm font-mono) → from merchant_code
    [V66102] (bg primary-container rounded) → from product_code
    [B] (bg primary-container rounded) → from volume_code
    [U] (bg primary-container rounded) → from product_line
    [G33] (bg primary-container rounded) → from formula_code

    → Arrow icon →

    Result: "AVTV66102BUG33" (font-mono font-bold text-lg color primary)
    Display: "AVT V66102 B U G33" (text-sm muted)

  Nếu thiếu segment: hiện "—" ở segment chưa chọn, result "Chưa đủ dữ liệu"
  Nếu is_override: hiện "(Override)" cạnh result, user nhập thay auto-gen
  Nếu trùng (mock check): alert text-xs error "Mã SKU đã tồn tại!"

═══ FOOTER ═══

Sticky bottom: [Huỷ] + [Lưu (Nháp)] primary

SAVE:
  Validate: formula_code, product_code, product_name, volume required.
  is_override true → override_reason required.
  barcode unique check (mock).
  sku_code unique check (mock).
  OK: Toast success → navigate /skus/{code}

CANCEL: dirty → ConfirmDialog simple.
```

---

# PROMPT 7 — BomListPage (L09)

```
Tạo BomListPage — danh sách Định mức vật tư.

Sidebar active: "Định mức vật tư"
Breadcrumb: Trang chủ > Định mức vật tư
PageHeader: "Định mức vật tư (BOM)" + [+ Tạo BOM] primary

FILTER BAR:
  Select "Trạng thái" min-w 140 (Tất cả / Nháp / Hoạt động)
  UnderlineInput search "Tìm theo mã BOM hoặc SKU..."

TABLE zebra-less 7 cột:
  | Mã BOM | SKU | Tên SP | Thương nhân | NVL phối trộn | Bao bì | Trạng thái |

  Cột "SKU": sku_display font-mono text-sm
  Cột "NVL phối trộn": line_count_a (number) + text-xs muted "dòng"
  Cột "Bao bì": line_count_b (number) + text-xs muted "dòng"
  Cột "Trạng thái": GlowStatusBadge (draft/active)

  Row click → navigate /boms/{bom_code}

Data: MOCK_BOM_LIST (7 rows)

Pagination: "Hiển thị 1–7 / 7"
```

---

# PROMPT 8 — BomDetailPage (D09)

```
Tạo BomDetailPage — 3 section: Thông tin + Section A (inherited) + Section B (manual).

Props: bomCode (default 'BOM-001')
Sidebar active: "Định mức vật tư"
Breadcrumb: Trang chủ > Định mức vật tư > BOM-001

PageHeader:
  Left: "BOM-001" (font-display 28) + GlowStatusBadge "Hoạt động"
  Right (theo status):
    Active: [Chuyển Nháp] secondary (toggle Active → Draft)
    Draft: [Kích hoạt] primary + [Sửa] secondary

═══ SECTION 1 — THÔNG TIN BOM ═══

FormSection card, title "Thông tin"
Grid 2 cột:
  Trái:
    Mã BOM: BOM-001
    SKU: "AVT V66102 B U G33" (sku_display, link style → /skus/AVTV66102BUG33)
    Tên SP: Sữa tiệt trùng AVT hương dâu
  Phải:
    Trạng thái: GlowStatusBadge
    Ngày hiệu lực: 01/03/2025
    Công thức nguồn: "G33 — Sữa tiệt trùng HNM" (link style → /formulas/G33)
    Ngày tạo: 20/02/2025

═══ SECTION 2 — NVL PHỐI TRỘN (Section A) ═══

FormSection card:
  Header: title "NVL phối trộn (tự động từ CT)" + Badge "Kế thừa" (bg primary-fixed text on-primary-container text-xs)
  Subtitle text-xs muted: "Auto-fill từ Formula G33. Read-only trừ tỷ lệ hao hụt."

  Table zebra-less 6 cột:
    | Mã NVL | Tên NVL | Nhóm | Định mức/tấn | Hao hụt (%) | Đơn vị |

    Cột "Nhóm": CategoryBadge (nl_chinh / phu_gia)
    Cột "Định mức/tấn": right-aligned, number format
    Cột "Hao hụt (%)":
      Read mode (Active): text display "1,0%" format
      Edit mode (Draft): UnderlineInput type number min=0 max=1 step=0.001 (editable — exception trong Section A)

    Tất cả field khác read-only: bg surface-container opacity 70

  Data: MOCK_BOM_001.section_a (5 rows)

  Footer text-xs muted italic: "Để thay đổi NVL hoặc định mức, cần tạo Công thức mới + BOM mới."

═══ SECTION 3 — BAO BÌ (Section B) ═══

FormSection card:
  Header: title "Bao bì" + Badge "Thủ công" (bg warning-container text on-warning-container text-xs) + Button [+ Thêm bao bì] secondary small

  Table zebra-less 6 cột:
    | Mã NVL | Tên NVL | Định mức/tấn | Hao hụt (%) | Đơn vị | Thao tác |

    Cột "Mã NVL":
      Read mode: text display
      Edit mode (Draft): Select dropdown (options: Materials Active where category = Bao_Bi, exclude đã thêm)
    Cột "Định mức/tấn": UnderlineInput number (edit mode)
    Cột "Hao hụt": UnderlineInput number (edit mode)
    Cột "Đơn vị": Select UoM (edit mode)
    Cột "Thao tác": Button [Gỡ] ghost error (chỉ edit mode)

  Data: MOCK_BOM_001.section_b (3 rows)

  Edit mode: khi BOM Draft, [Sửa] đã click

═══ INTERACTIONS ═══

[Chuyển Nháp] (Active → Draft): ConfirmDialog SIMPLE "Chuyển BOM về trạng thái Nháp? Sẽ cho phép sửa nội dung."
[Kích hoạt] (Draft → Active): ConfirmDialog SIMPLE "Kích hoạt BOM? Sẽ khoá sửa."
[Sửa] (Draft only): toggle edit mode cho Section A loss_rate + Section B full edit

Section B empty state: StateDisplay "Chưa có bao bì" + Button [+ Thêm bao bì]
```

---

# PROMPT 9 — BomCreatePage (C09)

```
Tạo BomCreatePage — phức tạp nhất batch: chọn SKU → auto-inherit Section A → thêm Section B thủ công.

Sidebar active: "Định mức vật tư"
Breadcrumb: Trang chủ > Định mức vật tư > Tạo BOM
PageHeader: "Tạo BOM"

Hỗ trợ URL param: ?sku=XXXXXXXX → auto-select SKU

═══ SECTION 1 — CHỌN SKU ═══

FormSection card, title "Chọn SKU"

Select dropdown "SKU *" full-width:
  Options: SKUs Active where has_bom === false (chỉ SKU chưa có BOM)
  Display: "{sku_display} — {product_name} ({merchant_name})"
  Nếu URL có ?sku → auto-select

Sau khi chọn SKU, hiện info row (bg primary-fixed rounded padding 12 margin-top 12):
  Flex gap 16:
    "Thương nhân: {merchant_name}" | "Dòng SP: {product_line_name}" | "Thể tích: {volume_label}"
    "Công thức: {formula_code} — {formula_name}"

"Ngày hiệu lực *": UnderlineInput type date (required, default today)

Nếu SKU đã có BOM (từ dropdown khác nếu user thay đổi filter): hiện error banner "SKU này đã có BOM. Mỗi SKU chỉ có đúng 1 BOM."

═══ SECTION 2 — NVL PHỐI TRỘN (Section A, auto-populated) ═══

FormSection card:
  Header: title "NVL phối trộn (tự động từ CT)" + Badge "Kế thừa"

  NẾU chưa chọn SKU:
    StateDisplay muted: "Chọn SKU để hệ thống tự điền NVL phối trộn từ Công thức."

  SAU KHI chọn SKU:
    Auto-populate từ Formula_Line của Formula liên kết:
    Với mỗi Formula_Line → tạo row:
      material_code, material_name, category (auto), quantity = dosage, unit (auto), loss_rate = 0 (default), source = Formula_Inherited

    Table 6 cột:
      | Mã NVL | Tên NVL | Nhóm | Định mức/tấn | Hao hụt (%) | Đơn vị |

      Tất cả read-only NGOẠI TRỪ "Hao hụt": UnderlineInput number min=0 max=1 step=0.001 default 0
      Read-only cells: bg surface-container opacity 70

    Footer text-xs muted: "Kế thừa từ CT {formula_code}. Chỉ hao hụt cho sửa."

═══ SECTION 3 — BAO BÌ (Section B, thủ công) ═══

FormSection card:
  Header: title "Bao bì (thủ công)" + Badge "Tuỳ chọn" + Button [+ Thêm bao bì] secondary

  EMPTY STATE:
    Icon Package muted + "Chưa thêm bao bì" + "Có thể thêm sau trong chi tiết BOM." + Button [+ Thêm bao bì]

  FILLED STATE:
    Table inline-edit 6 cột:
      | NVL | Tên | Định mức/tấn | Hao hụt (%) | Đơn vị | Thao tác |

      Cell NVL: Select (Materials Active where category = Bao_Bi, exclude đã thêm)
      Cell Tên: auto-resolved readonly
      Cell Định mức: UnderlineInput number > 0
      Cell Hao hụt: UnderlineInput number ≥ 0 default 0
      Cell Đơn vị: Select UoM
      Cell Thao tác: Button [X] ghost error

    Footer: [+ Thêm bao bì]
    Notes text-xs muted: "Chỉ NVL nhóm Bao bì (N3). Định mức = số lượng bao bì per 1 tấn thành phẩm."

═══ FOOTER ═══

Sticky bottom: [Huỷ] + [Lưu (Nháp)] primary

SAVE:
  Validate:
    sku_code required + chưa có BOM (strict 1:1)
    effective_date required
    Section A: auto (không cần validate FE, derived từ Formula)
    Section B (nếu có): mỗi row material_code + quantity > 0 + unit required

  OK: Toast success "BOM tạo thành công." → navigate /boms/{bom_code}

CANCEL: dirty → ConfirmDialog simple
```

---

## GHI CHÚ CUỐI

**Build order khuyến nghị cho Claude Code:**

1. Tạo `src/types/batch3.ts` + `src/mocks/formulas.ts` + `src/mocks/skus.ts` + `src/mocks/boms.ts`
2. Tạo 4 shared components mới: `FormulaLineSubform`, `BomSectionA`, `BomSectionB`, `SkuCodePreview`
3. Build Formula 3 pages (L07 → D07 → C07) — test Formula_Line subform
4. Build SKU 3 pages (L08 → D08 → C08) — test SKU auto-gen preview
5. Build BOM 3 pages (L09 → D09 → C09) — test auto-inherit + Section A/B split
6. Register routes: /formulas/*, /skus/*, /boms/*
7. npm run build + verify

**Cross-entity navigation:**
- FormulaDetail → link đến SKU list filtered by formula
- SkuDetail → link đến Formula detail + BOM detail (nếu có)
- BomDetail → link đến SKU detail + Formula detail
- BomCreate → link từ SkuDetail "Tạo BOM" button
