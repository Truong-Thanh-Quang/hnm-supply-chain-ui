# D16 — PRODUCTION PROMPT PACK: BATCH 4 (Kinetic Architect)

**Batch:** 4 — Production Plan (KH Tháng + KH Tuần)
**Target:** Claude Code
**Screens:** 7 (3 Month + 3 Week + 1 Import)

---

## THỨ TỰ BUILD

| # | Prompt | Page | Complexity |
|---|--------|------|-----------|
| 1 | ProductionPlanMonthListPage | L10 | Medium |
| 2 | ProductionPlanMonthDetailPage | D10 | **High** (SKU table + linked weeks + edit mode) |
| 3 | ProductionPlanMonthCreatePage | C10 | **High** (PlanLineSubform) |
| 4 | ProductionPlanWeekListPage | L11 | Medium (+ variance column) |
| 5 | ProductionPlanWeekDetailPage | D11 | **High** (SKU table + variance per line + state actions) |
| 6 | ProductionPlanWeekCreatePage | C11 | **High** (PlanLineSubform + month link) |
| 7 | ProductionPlanWeekImportPage | S06 | Medium (3-step wizard) |

**Pre-step:** Tạo types/batch4.ts + mocks/production-plans.ts từ D10. Tạo shared components: PlanLineSubform, VarianceBadge, ImportWizard.

---

# PROMPT 1 — ProductionPlanMonthListPage (L10)

```
Tạo ProductionPlanMonthListPage — danh sách KH Tháng.

Sidebar active: "KH Tháng"
Breadcrumb: Trang chủ > KH Tháng
PageHeader: "KH sản xuất tháng" + [+ Tạo KH Tháng] primary

FILTER BAR:
  Select "Năm" min-w 120 (options: 2024 / 2025 / 2026)
  Select "Trạng thái" min-w 140 (Tất cả / Nháp / Hoạt động / Đã đóng)

TABLE zebra-less 6 cột:
  | Mã KH | Tháng | Số SKU | Sản lượng (tấn) | Số tuần | Trạng thái |

  Cột "Mã KH": plan_code font-mono (PLAN-2026-04)
  Cột "Tháng": format "Tháng {month}/{year}" (Tháng 4/2026)
  Cột "Sản lượng": right-aligned, 1 decimal (125,5)
  Cột "Số tuần": week_count + text-xs muted "tuần". Nếu 0: "—" muted
  Cột "Trạng thái": GlowStatusBadge (draft/active/closed)

  Row hover, click → navigate /plans/months/{month_plan_code}
  Sort default: month desc (mới nhất trên)

Data: MOCK_MONTH_LIST (4 rows)
```

---

# PROMPT 2 — ProductionPlanMonthDetailPage (D10)

```
Tạo ProductionPlanMonthDetailPage — 3 section: Info + SKU Lines + Linked Weeks.

Props: monthPlanCode (default 'PLAN-2026-04')
Sidebar active: "KH Tháng"
Breadcrumb: Trang chủ > KH Tháng > PLAN-2026-04

PageHeader:
  Left: "KH Tháng 4/2026" (font-display 28) + GlowStatusBadge "Hoạt động"
  Right (theo status):
    Draft: [Kích hoạt] primary + [Sửa] secondary
    Active: [Đóng KH] destructive outline
    Closed: disabled

═══ SECTION 1 — THÔNG TIN ═══

FormSection card:
  Grid 2 cột label:value:
    Trái: Mã KH (PLAN-2026-04), Tháng (4/2026), Tổng SKU (8), Tổng sản lượng (125,5 tấn)
    Phải: Trạng thái, Người tạo, Ngày tạo

═══ SECTION 2 — DANH SÁCH SKU ═══

FormSection card, title "Danh sách SKU sản xuất"
Subtitle: "Đơn vị: tấn / 1000 lít. Tổng: 125,5 tấn."

Table zebra-less 5 cột:
  | SKU | Tên SP | Thương nhân | Sản lượng (tấn) | % tổng |

  Cột "SKU": sku_display font-mono
  Cột "Sản lượng": right-aligned, 1 decimal, font-semibold
  Cột "% tổng": right-aligned, computed = (quantity / total_quantity × 100).toFixed(1) + "%"

  Footer row (bg surface-container-low font-semibold):
    "Tổng" | — | — | 125,5 | 100%

Data: MOCK_MONTH_APRIL.lines (8 rows)

Edit mode (Draft only):
  Cột "Sản lượng": UnderlineInput type number
  Footer: Button [+ Thêm SKU] secondary
  Mỗi row: Button [Gỡ] ghost error
  UK check: không thêm cùng SKU 2 lần

═══ SECTION 3 — KH TUẦN LIÊN KẾT ═══

FormSection card, title "KH Tuần liên kết"
Subtitle: "Các KH Tuần thuộc tháng này."

Table zebra-less 4 cột:
  | Tuần | Trạng thái | Sản lượng (tấn) | Thao tác |

  Cột "Tuần": "W14" / "W15" / "W16" / "W17"
  Cột "Trạng thái": GlowStatusBadge
  Cột "Sản lượng": right-aligned
  Cột "Thao tác": Button [Xem →] ghost primary (navigate /plans/weeks/{plan_code})

  Footer row:
    "Tổng 4 tuần" | — | {sum} tấn | —
    Nếu sum !== total_quantity: VarianceBadge hiện chênh lệch

Data: MOCK_MONTH_APRIL.linked_weeks (4 rows)

Empty state nếu week_count === 0: "Chưa có KH Tuần nào liên kết tháng này."

═══ INTERACTIONS ═══

[Kích hoạt] (Draft → Active): ConfirmDialog SIMPLE "Kích hoạt KH Tháng? Sẽ khoá sửa."
[Đóng KH] (Active → Closed): ConfirmDialog SIMPLE "Đóng KH Tháng 4/2026? Thao tác không hoàn tác."
[Sửa] (Draft): toggle edit mode cho Section 2
```

---

# PROMPT 3 — ProductionPlanMonthCreatePage (C10)

```
Tạo ProductionPlanMonthCreatePage — full-page form tạo KH Tháng.

Sidebar active: "KH Tháng"
Breadcrumb: Trang chủ > KH Tháng > Tạo KH Tháng
PageHeader: "Tạo KH sản xuất tháng"

═══ SECTION 1 — THÔNG TIN ═══

FormSection card, title "Thông tin KH Tháng"

Grid 2 cột:
  "Tháng *": Select 1-12 (default: tháng hiện tại)
  "Năm *": Select (default: năm hiện tại)
  Auto-gen preview: "Mã KH: PLAN-{year}-{month.padStart(2,'0')}" text muted

  Validate unique: (year, month) — nếu đã tồn tại → error banner.

═══ SECTION 2 — DANH SÁCH SKU (PlanLineSubform) ═══

FormSection card, title "Danh sách SKU sản xuất", badge "Ít nhất 1 SKU"

EMPTY STATE: icon ClipboardList muted + "Chưa thêm SKU" + Button [+ Thêm SKU]

FILLED STATE:
  Table inline-edit 4 cột:
    | SKU | Tên SP | Sản lượng (tấn/1000L) | Thao tác |

    Cell SKU: Select dropdown (SKUs Active, exclude đã thêm)
      Display: "{sku_display} — {product_name}"
    Cell Tên: auto-resolved readonly
    Cell Sản lượng: UnderlineInput type number min=0.001 step=0.1 placeholder "0.0"
    Cell Thao tác: Button [X] ghost error

  Footer: [+ Thêm SKU] secondary
  Summary bar: "Tổng: {count} SKU · {sum.toFixed(1)} tấn"

═══ FOOTER ═══

Sticky bottom: [Huỷ] + [Lưu (Nháp)] primary

SAVE: validate month+year unique, ≥ 1 line, all quantity > 0.
```

---

# PROMPT 4 — ProductionPlanWeekListPage (L11)

```
Tạo ProductionPlanWeekListPage — danh sách KH Tuần.

Sidebar active: "KH Tuần"
Breadcrumb: Trang chủ > KH Tuần
PageHeader: "KH sản xuất tuần" + flex gap 8:
  [+ Tạo KH Tuần] primary
  [Import CSV] secondary (navigate /plans/weeks/import)

FILTER BAR:
  Select "Tháng" min-w 180 (options: PLAN-2026-04 / PLAN-2026-03 / Tất cả)
  Select "Trạng thái" min-w 140
  UnderlineInput search "Tìm theo mã tuần..."

TABLE zebra-less 7 cột:
  | Mã KH | Tuần | KH Tháng | Số SKU | Sản lượng (tấn) | Variance | Trạng thái |

  Cột "Tuần": "W15" (week_number)
  Cột "KH Tháng": month_plan_code. Null → "—" muted
  Cột "Variance": VarianceBadge component:
    - |v| <= 5%: color success text "−4,2%"
    - 5% < |v| <= 15%: color warning text "−10,5%"
    - |v| > 15%: color error text "+12,0%"
    - null: "N/A" muted
  Cột "Trạng thái": GlowStatusBadge (draft/active/completed/cancelled)

  Row click → navigate /plans/weeks/{plan_code}

Data: MOCK_WEEK_LIST (6 rows)
```

---

# PROMPT 5 — ProductionPlanWeekDetailPage (D11)

```
Tạo ProductionPlanWeekDetailPage — 2 section: Info + SKU Lines (with variance per line).

Props: planCode (default 'PLAN-2026-W15')
Sidebar active: "KH Tuần"
Breadcrumb: Trang chủ > KH Tuần > PLAN-2026-W15

PageHeader:
  Left: "KH Tuần W15/2026" (font-display 28) + GlowStatusBadge "Hoạt động"
  Right (theo status):
    Draft: [Kích hoạt] primary + [Sửa] secondary + [Huỷ KH] destructive outline
    Active: [Hoàn thành] success outline + [Huỷ KH] destructive outline
    Completed/Cancelled: disabled

═══ SECTION 1 — THÔNG TIN ═══

FormSection card:
  Grid 2 cột:
    Trái:
      Mã KH: PLAN-2026-W15 (font-mono)
      Tuần: W15 (07/04 – 13/04/2026)
      KH Tháng: "PLAN-2026-04" (link → /plans/months/PLAN-2026-04)
      Variance vs Tháng: VarianceBadge "−4,2%"
    Phải:
      Trạng thái: GlowStatusBadge
      Tổng SKU: 6
      Tổng sản lượng: 30,0 tấn
      Ghi chú: "Tăng sản lượng AVT theo yêu cầu TN"
      Người duyệt: manager@hnm.vn (08/04/2026)

═══ SECTION 2 — CHI TIẾT SKU ═══

FormSection card, title "Chi tiết SKU sản xuất"
Subtitle: "Đơn vị: tấn / 1000 lít"

Table zebra-less 6 cột:
  | SKU | Tên SP | Thương nhân | SL Tuần (tấn) | SL Tháng (tấn) | Variance |

  Cột "SL Tuần": right-aligned font-semibold
  Cột "SL Tháng": right-aligned muted (month_quantity, nếu null → "—")
  Cột "Variance" per line: tính = ((quantity_week × 4 - quantity_month) / quantity_month × 100)
    Hiển thị VarianceBadge per row

  Footer row:
    "Tổng" | — | — | 30,0 | {sum_month/4} | VarianceBadge tổng

Data: MOCK_WEEK_W15.lines (6 rows)

Edit mode (Draft only):
  Cột "SL Tuần": UnderlineInput type number
  Footer: [+ Thêm SKU] + [Gỡ] per row
  Variance auto-recompute khi quantity thay đổi

═══ INTERACTIONS ═══

[Kích hoạt] → BC-11 check (mock: chỉ 1 Active per week). Nếu OK: ConfirmDialog SIMPLE "Kích hoạt KH Tuần W15?"
[Hoàn thành] (Active → Completed): ConfirmDialog SIMPLE "Hoàn thành KH Tuần W15? Không thể sửa sau."
[Huỷ KH] (Draft/Active → Cancelled): ConfirmDialog CASCADE-WARNING:
  "Huỷ KH Tuần W15?"
  Cascade: "Dữ liệu giữ lại phục vụ audit. Không thể hoàn tác."
[Sửa] (Draft): toggle edit mode cho Section 2

SX Manager role: Sửa được khi Draft (SR-F303). Không sửa khi Active.
```

---

# PROMPT 6 — ProductionPlanWeekCreatePage (C11)

```
Tạo ProductionPlanWeekCreatePage — full-page form tạo KH Tuần.

Sidebar active: "KH Tuần"
Breadcrumb: Trang chủ > KH Tuần > Tạo KH Tuần
PageHeader: "Tạo KH sản xuất tuần"

═══ SECTION 1 — THÔNG TIN ═══

FormSection card, title "Thông tin KH Tuần"

Grid 2 cột:
  "Tuần *": Input number (1-53) + "Năm *": Input number (default year hiện tại)
    Auto-gen preview: "Mã KH: PLAN-{year}-W{weekNumber.padStart(2,'0')}"
    BC-11 check: nếu đã có Active cùng tuần → warning text-xs: "Đã có KH Active cho tuần này. KH mới sẽ ở trạng thái Nháp."

  "KH Tháng": Select dropdown optional (options: ProductionPlanMonth Active/Draft)
    Display: "{month_plan_code} — Tháng {month}/{year}"
    Nullable — tuần có thể không thuộc tháng nào

  "Ghi chú": Textarea optional max 500

═══ SECTION 2 — DANH SÁCH SKU (PlanLineSubform) ═══

Giống SECTION 2 của C10 (Month Create), nhưng:
  - Thêm cột "SL Tháng" (auto-lookup từ linked month nếu có)
  - Thêm cột "Variance" (auto-compute nếu month quantity available)

Table inline-edit 5 cột:
  | SKU | Tên SP | SL Tuần (tấn) | SL Tháng (ref) | Variance |

  Cột "SL Tháng": auto-resolved muted. Nếu không có linked month → "—"
  Cột "Variance": auto-compute realtime khi user nhập SL Tuần

═══ FOOTER ═══

Sticky bottom: [Huỷ] + [Lưu (Nháp)] primary

SAVE: validate week+year, ≥ 1 line, all quantity > 0. UK: (plan_code, sku_code).
```

---

# PROMPT 7 — ProductionPlanWeekImportPage (S06)

```
Tạo ProductionPlanWeekImportPage — 3-step import wizard.

Sidebar active: "KH Tuần"
Breadcrumb: Trang chủ > KH Tuần > Import từ CSV
PageHeader: "Import KH Tuần từ CSV"

═══ STEP INDICATOR ═══

Horizontal steps bar (3 steps):
  [1. Tải file ●] → [2. Xem trước ○] → [3. Hoàn tất ○]
  Active step: bg primary-container text primary
  Completed step: bg success-container text success + check icon
  Pending step: bg surface-container-low text muted

═══ STEP 1 — TẢI FILE ═══

FormSection card, title "Tải file CSV"

Content centered padding 40:
  Icon Upload muted 48px
  Title "Kéo thả file CSV hoặc click để chọn"
  Caption text-xs muted: "Định dạng: .csv, tối đa 5MB"

  Button [Chọn file] secondary (hoặc drop zone)
  Link "Tải template CSV mẫu" (ghost primary, downloads template)

  Template format note (bg surface-container-low rounded padding 12 margin-top 16):
    Title text-sm font-medium: "Cấu trúc file CSV:"
    Columns: week_code | sku_code | quantity
    Example row: 2026-W18 | AVTV66102BUG33 | 5.5

Footer: [Huỷ] + [Tiếp theo →] primary (disabled until file selected)

═══ STEP 2 — XEM TRƯỚC ═══

FormSection card, title "Xem trước dữ liệu"

Summary banner (bg primary-fixed rounded padding 12 margin-bottom 16):
  "Tìm thấy {N} dòng · {M} tuần · {K} SKU"

Nếu có lỗi validation:
  Error banner (bg error-container border-l-3 error padding 12 margin-bottom 16):
    "Có {E} lỗi cần sửa trước khi import:"
    List bullet: "Dòng 5: SKU XXXXX không tồn tại" / "Dòng 8: quantity âm" / "Dòng 12: trùng SKU trong cùng tuần"

Preview table zebra-less:
  | # | Tuần | SKU | Tên SP | SL (tấn) | Trạng thái |
  Cột "Trạng thái" per row: ✓ OK (green) hoặc ✗ Lỗi (red + tooltip text)

  Row lỗi: bg error-container opacity 40

Footer: [← Quay lại] secondary + [Import {N} dòng] primary (disabled nếu có lỗi)

═══ STEP 3 — HOÀN TẤT ═══

FormSection card centered padding 40:
  Icon CheckCircle success 48px
  Title font-display 24 semibold: "Import thành công!"
  Description: "Đã tạo {M} KH Tuần Draft với {K} SKU."
  Caption muted: "Các KH Tuần ở trạng thái Nháp. Mở từng KH để review và kích hoạt."

  Flex gap 8 margin-top 24:
    Button [Xem danh sách KH Tuần] primary (navigate /plans/weeks)
    Button [Import thêm] secondary (reset wizard to Step 1)
```

---

## GHI CHÚ CUỐI

**Build order:**
1. types/batch4.ts + mocks/production-plans.ts
2. Shared: PlanLineSubform, VarianceBadge, ImportWizard
3. Month 3 pages (L10 → D10 → C10)
4. Week 3 pages (L11 → D11 → C11)
5. Import page (S06)
6. Routes: /plans/months/*, /plans/weeks/*, /plans/weeks/import

**Cross-navigation:**
- Month Detail → links to Week Details (Section 3)
- Week Detail → link back to Month (Section 1)
- Week List → [Import CSV] button → Import page
- SKU Detail (Batch 3) → "Xem KH" (future link, chưa cần Batch 4)
