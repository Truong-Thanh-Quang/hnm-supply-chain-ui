# D16 — PRODUCTION PROMPT PACK: BATCH 5a (Kinetic Architect)

**Batch:** 5a — Material Demand (Tính nhu cầu NVL)
**Target:** Claude Code
**Screens:** 1 (nhưng phức tạp nhất)

---

# PROMPT 1 — MaterialDemandPage (S01)

```
Tạo MaterialDemandPage — trang tính nhu cầu NVL với 2 tabs + filter + warning banners + export.

URL: /material-demand?plan=PLAN-2026-W15 (hoặc ?month_plan=PLAN-2026-04)
Sidebar active: "Tính NVL"
Breadcrumb: Trang chủ > Tính NVL > PLAN-2026-W15

═══ PAGE HEADER ═══

PageHeader:
  Left: "Nhu cầu NVL" font-display 28 bold + subtitle text-sm muted: "KH Tuần W15/2026 · 6 SKU · 10 NVL"
  Right flex gap 8:
    Button [Xuất Excel] secondary (icon Download left)
    Button [Làm mới] secondary (icon RefreshCw left)
    Button [← Quay lại KH] ghost (navigate back to plan detail)

═══ WARNING BANNERS (conditional, hiện trên filter) ═══

BANNER 1 — SKU thiếu BOM (nếu skipped_skus.length > 0):
  bg warning-container border-l-3 warning rounded padding 12 margin-bottom 12:
    Icon AlertTriangle warning 20
    Text-sm font-medium: "1 SKU không có BOM Active, đã bỏ qua:"
    Inline list: "HNM D005 01 D P G55" (link style → /skus/{code})

BANNER 2 — NVL thiếu NCC (nếu missing_ncc_materials.length > 0):
  bg error-container border-l-3 error rounded padding 12 margin-bottom 12:
    Icon ShieldAlert error 20
    Text-sm font-medium: "1 NVL cần mua nhưng chưa có NCC (đã loại khỏi bảng):"
    Inline list: "N1-DU01 — Dầu thực vật (375,0 Lít)" (link → /materials/N1-DU01)
    Text-xs muted: "Cần gán NCC trước khi đặt mua."

═══ FILTER TOOLBAR (SR-F401.5) ═══

Flex row gap 12 margin-bottom 16:
  Multi-select "Thương nhân" min-w 200 (options: merchants có SKU trong plan)
  Multi-select "SKU" min-w 240 (filtered theo TN đã chọn)
  Multi-select "NCC" min-w 200 (options: suppliers xuất hiện trong results)
  Button [Xoá filter] ghost muted (reset tất cả)

Logic AND giữa filters. Khi filter thay đổi → re-render cả 2 tabs + recalc subtotals.

═══ TAB SWITCHER ═══

2 tabs horizontal (shadcn Tabs):
  [Gom theo NVL] (default active) | [Gom theo NCC]
  Active tab: text primary font-medium border-bottom 2 primary
  Inactive tab: text muted hover text on-surface

═══ TAB 1 — GOM THEO NVL (SR-F401.1) ═══

Table zebra-less 12 cột (wide — horizontal scroll nếu cần):

Header bg surface-container-low:
  | NVL | Tên | Nhóm | Đ.Vị | Tổng nhu cầu | Tồn HNM | Tồn an toàn | Đang về | Tồn tại NCC | Cần mua | NCC | Giá | Lead-time |

Body rows:
  Cột "NVL": material_code font-mono text-sm
  Cột "Nhóm": CategoryBadge (nl_chinh / phu_gia / bao_bi)
  Cột "Tổng nhu cầu": right-aligned font-semibold
  Cột "Tồn HNM": right-aligned. null → "—" muted
  Cột "Tồn an toàn": right-aligned
  Cột "Đang về": right-aligned (stock_in_transit). null → "—"
  Cột "Tồn tại NCC": right-aligned muted (stock_at_supplier, tham khảo). null → "—"
  Cột "Cần mua": right-aligned font-bold:
    > 0: color error (need to buy)
    === 0: color success (đủ tồn)
  Cột "NCC": ncc_chain (VD: "NCC01" hoặc "NCC01/NCC03")
  Cột "Giá": price_chain right-aligned
  Cột "Lead-time": lead_time_chain

CONDITIONAL ROW:
  material_to_purchase > 0: normal
  material_to_purchase === 0: row bg success-container opacity 20 (đủ tồn, soft highlight)
  available_stock < 0: cell "Tồn HNM" + "Cần mua" color error font-semibold

Footer summary row (bg surface-container-low font-semibold):
  Tổng | — | — | — | {sum_demand} | — | — | — | — | {sum_purchase} | — | — | —

Number format: toLocaleString('vi-VN') thousands separator. Decimals: 1 cho kg/lít, 0 cho cái/cuộn.

Data: MOCK_DEMAND_W15.tab1_rows (9 rows, filtered — N1-DU01 đã bị loại vì thiếu NCC)

Pagination: 50/page nếu > 50 rows. Subtotal trên toàn bộ data (không chỉ page hiện tại).

═══ TAB 2 — GOM THEO NCC (SR-F401.2) ═══

Grouped table: mỗi group = 1 NCC chain, chứa các NVL thuộc nhóm đó.

GROUP HEADER ROW (bg primary-container text on-primary-container font-semibold padding 10 16 rounded-t):
  "NCC01 — Công ty TNHH Nguyên liệu ABC" + right: "Tổng cần mua: {subtotal_purchase}"

GROUP BODY: table rows giống Tab 1 nhưng không có cột "NCC" (đã group).
  Columns: | NVL | Tên | Nhóm | Đ.Vị | Tổng nhu cầu | Tồn HNM | Tồn an toàn | Đang về | Cần mua | Quy cách | Giá | Lead-time |

GROUP FOOTER (border-top ghost padding 8 16 bg surface-container-low):
  "Subtotal" | — | — | — | — | — | — | — | {group_subtotal} | — | — | —

Spacing 16px giữa groups.

Data: MOCK_DEMAND_W15.tab2_groups (4 groups: NCC01 3 NVL, NCC02 3 NVL, NCC03 2 NVL, NCC04 1 NVL)

Sort default Tab 2: ncc_chain ASC → material_code ASC.

GRAND TOTAL footer (bg surface-container font-bold padding 12 16 rounded-b margin-top 16):
  "Tổng tất cả NCC" | — | — | — | — | — | — | — | {grand_total_purchase} | — | — | —

═══ EXPORT (SR-F401.6) ═══

[Xuất Excel] onClick:
  Mock: console.log('Export Excel', { tab: activeTab, filters: currentFilters })
  Toast info: "Đã tải file MaterialDemand_PLAN-2026-W15_{tab}_{timestamp}.xlsx"
  (Thực tế: dùng SheetJS hoặc backend API)

[Làm mới] onClick:
  Re-trigger mock calculation. Toast info "Đang tính lại..." → loading spinner → done.

═══ EMPTY STATES ═══

Plan không có SKU:
  Full-page StateDisplay: icon ClipboardList muted + "KH chưa có SKU" + "Thêm SKU vào KH trước khi tính NVL." + Button [Mở KH] primary

Tất cả NVL thiếu NCC:
  2 tabs empty. Warning banner chiếm content area.
  "Tất cả NVL cần mua đều chưa có NCC. Vui lòng gán NCC trước."
  List hyperlinks → Material Detail

═══ STATE MANAGEMENT ═══

const [activeTab, setActiveTab] = useState<'by_material' | 'by_supplier'>('by_material');
const [filters, setFilters] = useState({ merchants: [], skus: [], suppliers: [] });

useMemo: filter tab1_rows và tab2_groups theo filters → recalc subtotals.

Tab switch: chỉ re-render, không re-fetch (data đã tính sẵn).

═══ RÀNG BUỘC ═══

❌ KHÔNG:
- Persist kết quả tính vào state/localStorage — on-the-fly only
- Tạo entity/table cho demand result
- Hardcode Tailwind colors
- Hiển thị NVL thiếu NCC trong bảng (SR-F401.4 — loại khỏi bảng, chỉ warning banner)

✅ PHẢI:
- 2 tab switch không re-fetch
- Filter AND logic, re-render cả 2 tabs
- Warning banner cho SKU thiếu BOM + NVL thiếu NCC
- Conditional formatting: Cần mua > 0 → error color, === 0 → success
- Number format Vietnamese (dấu chấm ngàn)
- Tab 2 grouped by NCC chain + group header/footer
- Export mock console.log
- Pagination 50/page, subtotal trên toàn bộ
```

---

## GHI CHÚ BUILD

**Pre-step:** types/batch5a.ts + mocks/material-demand.ts từ D10.

**Shared components reuse:** DataTable (cần extend cho grouped variant), FilterToolbar (extend multi-select), CategoryBadge, GlowStatusBadge (không cần ở page này).

**Shared components mới:**
- **MultiSelect**: shadcn Popover + Checkbox list (cho filter multi-select Thương nhân/SKU/NCC)
- **GroupedTable**: DataTable variant với group header/footer rows

**Route:** `/material-demand` (query params: `plan` hoặc `month_plan`)

**Cross-navigation:**
- Từ ProductionPlanWeekDetailPage (Batch 4) → Button [Tính NVL] → navigate `/material-demand?plan={plan_code}`
- Từ ProductionPlanMonthDetailPage (Batch 4) → Button [Tính NVL] → navigate `/material-demand?month_plan={month_plan_code}`
- NVL thiếu NCC → link → MaterialDetailPage (Batch 2)
- SKU thiếu BOM → link → SkuDetailPage (Batch 3)

**After Batch 5a:** thêm Button [Tính NVL] vào ProductionPlanWeekDetailPage + ProductionPlanMonthDetailPage header actions (chỉ khi status Active).
