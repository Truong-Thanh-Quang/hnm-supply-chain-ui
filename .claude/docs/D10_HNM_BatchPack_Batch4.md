# D10 — BATCH SCOPE + DATA CONTRACT + SAMPLE DATA: BATCH 4

**Batch:** 4 — Production Plan (KH Tháng + KH Tuần)
**Screens:** 7 (2 entities × 3 pages + 1 Import page)

---

## 1. BATCH SCOPE

### 1.1 Screens

| # | Page ID | Page | Entity | Layout | Complexity |
|---|---------|------|--------|--------|-----------|
| 1 | L10 | ProductionPlanMonthListPage | ProductionPlanMonth | List Page | Medium |
| 2 | D10 | ProductionPlanMonthDetailPage | ProductionPlanMonth + Lines | Sectioned Detail (info + SKU table + linked weeks) | **High** |
| 3 | C10 | ProductionPlanMonthCreatePage | ProductionPlanMonth + Lines | Full-page Form (add SKU lines) | **High** |
| 4 | L11 | ProductionPlanWeekListPage | ProductionPlanWeek | List Page | Medium |
| 5 | D11 | ProductionPlanWeekDetailPage | ProductionPlanWeek + Lines | Sectioned Detail (info + SKU table + variance) | **High** |
| 6 | C11 | ProductionPlanWeekCreatePage | ProductionPlanWeek + Lines | Full-page Form (add SKU lines) | **High** |
| 7 | S06 | ProductionPlanWeekImportPage | ProductionPlanWeek | Import wizard (upload CSV → preview → confirm) | Medium |

### 1.2 Key Business Logic

**2-tier Planning Model:**
```
ProductionPlanMonth (KH Tháng) ← cha
  └→ ProductionPlanWeek (KH Tuần) ← con, liên kết qua month_plan_code
```

**Plan code format:**
- Tháng: `PLAN-YYYY-MM` (VD: `PLAN-2026-04`)
- Tuần: `PLAN-YYYY-Www` (VD: `PLAN-2026-W15`)

**Quantity:** nhập trực tiếp tấn/1000L (không quy đổi carton)

**State machines:**
- Month: Draft → Active → Closed
- Week: Draft → Active → Completed / Cancelled

**BC-11:** Chỉ 1 ProductionPlanWeek Active per tuần (UK: week_code + status=Active)

**Variance (SR-F313):** `((Σ week_quantity - month_quantity) / month_quantity) × 100%` per SKU

**Import (SR-F302):** Upload CSV → validate → tạo ProductionPlanWeek Draft. Chỉ cho Week, không cho Month.

**RBAC:**
- KhcuManager: Full CRUD + Activate/Close
- KhcuPlanner: Create Draft, Edit Draft, View Active
- SxManager: View + Edit Week Draft only (SR-F303)

### 1.3 Shared Components mới (Batch 4)

| Component | Mô tả | Dùng ở |
|-----------|-------|--------|
| **PlanLineSubform** | Inline-edit table SKU × quantity (tấn/1000L) | C10, C11, D10 edit, D11 edit |
| **VarianceBadge** | Hiển thị % variance color-coded | D11 |
| **ImportWizard** | 3-step: Upload → Preview → Confirm | S06 |

### 1.4 Test Cases (key)

| TC-ID | SRS Ref | Mô tả | Priority |
|-------|---------|-------|----------|
| TC-301 | SR-F301 | Tạo KH Tuần 3 SKU | Bắt buộc |
| TC-302 | SR-F301 | Chuyển Draft → Active | Bắt buộc |
| TC-303 | SR-F301 | Trùng Active cùng tuần (BC-11) | Bắt buộc |
| TC-304 | SR-F301 | Không sửa sau Active | Bắt buộc |
| TC-305 | SR-F302 | Import từ CSV | Bắt buộc |
| TC-306 | SR-F303 | SX Manager sửa Draft | Bắt buộc |
| TC-308 | SR-F301 | Trùng SKU trong 1 plan → lỗi | Bắt buộc |
| TC-312 | SR-F312 | Tạo KH Tháng | Bắt buộc |
| TC-314 | SR-F313 | Variance Tuần vs Tháng | Bắt buộc |

---

## 2. DATA CONTRACT

```typescript
// src/types/batch4.ts

// ═══ PRODUCTION PLAN MONTH ═══

export interface ProductionPlanMonthDto {
  month_plan_code: string;    // PLAN-YYYY-MM
  year: number;
  month: number;              // 1-12
  status: 'Draft' | 'Active' | 'Closed';
  lines: ProductionPlanMonthLineDto[];
  linked_weeks: LinkedWeekSummary[];  // summary KH Tuần con
  total_quantity: number;     // tổng tấn across all SKU
  total_sku_count: number;
  created_by?: string;
  created_at?: string;
}

export interface ProductionPlanMonthLineDto {
  month_plan_code: string;
  sku_code: string;
  sku_display?: string;
  product_name?: string;
  merchant_name?: string;
  quantity: number;           // tấn/1000L
}

export interface LinkedWeekSummary {
  plan_code: string;          // PLAN-YYYY-Www
  week_number: number;
  status: 'Draft' | 'Active' | 'Completed' | 'Cancelled';
  total_quantity: number;
}

export interface ProductionPlanMonthListItemDto {
  month_plan_code: string;
  year: number;
  month: number;
  status: 'Draft' | 'Active' | 'Closed';
  total_sku_count: number;
  total_quantity: number;
  week_count: number;         // số KH Tuần liên kết
}

// ═══ PRODUCTION PLAN WEEK ═══

export interface ProductionPlanWeekDto {
  plan_code: string;          // PLAN-YYYY-Www
  week_code: string;          // YYYY-Www
  month_plan_code: string | null;  // FK → Month (nullable)
  year: number;
  week_number: number;
  status: 'Draft' | 'Active' | 'Completed' | 'Cancelled';
  note: string | null;
  lines: ProductionPlanWeekLineDto[];
  total_sku_lines: number;
  variance_vs_month: number | null;  // % auto-computed, null khi không liên kết tháng
  created_by?: string;
  created_at?: string;
  activated_by?: string;
  activated_at?: string;
}

export interface ProductionPlanWeekLineDto {
  plan_code: string;
  sku_code: string;
  sku_display?: string;
  product_name?: string;
  merchant_name?: string;
  quantity: number;           // tấn/1000L
  month_quantity?: number;    // quantity tương ứng từ KH Tháng (nếu có), dùng tính variance per SKU
}

export interface ProductionPlanWeekListItemDto {
  plan_code: string;
  week_code: string;
  month_plan_code: string | null;
  year: number;
  week_number: number;
  status: 'Draft' | 'Active' | 'Completed' | 'Cancelled';
  total_sku_lines: number;
  total_quantity: number;
  variance_vs_month: number | null;
}
```

---

## 3. SAMPLE DATA

```typescript
// src/mocks/production-plans.ts

import type { ProductionPlanMonthListItemDto, ProductionPlanMonthDto, ProductionPlanWeekListItemDto, ProductionPlanWeekDto } from '@/types/batch4';

// ═══ MONTH LIST ═══

export const MOCK_MONTH_LIST: ProductionPlanMonthListItemDto[] = [
  { month_plan_code: 'PLAN-2026-04', year: 2026, month: 4, status: 'Active', total_sku_count: 8, total_quantity: 125.5, week_count: 4 },
  { month_plan_code: 'PLAN-2026-03', year: 2026, month: 3, status: 'Closed', total_sku_count: 10, total_quantity: 148.2, week_count: 5 },
  { month_plan_code: 'PLAN-2026-05', year: 2026, month: 5, status: 'Draft', total_sku_count: 6, total_quantity: 95.0, week_count: 0 },
  { month_plan_code: 'PLAN-2026-02', year: 2026, month: 2, status: 'Closed', total_sku_count: 9, total_quantity: 132.0, week_count: 4 },
];

// ═══ MONTH DETAIL (April 2026) ═══

export const MOCK_MONTH_APRIL: ProductionPlanMonthDto = {
  month_plan_code: 'PLAN-2026-04',
  year: 2026,
  month: 4,
  status: 'Active',
  total_quantity: 125.5,
  total_sku_count: 8,
  created_by: 'manager@hnm.vn',
  created_at: '2026-03-25T10:00:00Z',
  lines: [
    { month_plan_code: 'PLAN-2026-04', sku_code: 'AVTV66102BUG33', sku_display: 'AVT V66102 B U G33', product_name: 'Sữa tiệt trùng AVT hương dâu', merchant_name: 'AVT', quantity: 20.0 },
    { month_plan_code: 'PLAN-2026-04', sku_code: 'HNMD00402BUG33', sku_display: 'HNM D004 02 B U G33', product_name: 'Sữa tiệt trùng HNM socola', merchant_name: 'Hanoimilk', quantity: 25.0 },
    { month_plan_code: 'PLAN-2026-04', sku_code: 'MDBC00301DYG44', sku_display: 'MDB C003 01 D Y G44', product_name: 'Sữa chua MDB dâu', merchant_name: 'Meadow', quantity: 18.5 },
    { month_plan_code: 'PLAN-2026-04', sku_code: 'NTTC00101BUN11', sku_display: 'NTT C001 01 B U N11', product_name: 'Sữa UHT Nutifood', merchant_name: 'Nutifood', quantity: 15.0 },
    { month_plan_code: 'PLAN-2026-04', sku_code: 'BLTB00101BUB01', sku_display: 'BLT B001 01 B U B01', product_name: 'Sữa UHT Bellat', merchant_name: 'Bellat', quantity: 12.0 },
    { month_plan_code: 'PLAN-2026-04', sku_code: 'FDMD00101BUG33', sku_display: 'FDM D001 01 B U G33', product_name: 'Sữa UHT FD Milk', merchant_name: 'FD Milk', quantity: 10.0 },
    { month_plan_code: 'PLAN-2026-04', sku_code: 'HNMD00501DPG55', sku_display: 'HNM D005 01 D P G55', product_name: 'Sữa thanh trùng HNM', merchant_name: 'Hanoimilk', quantity: 15.0 },
    { month_plan_code: 'PLAN-2026-04', sku_code: 'HNMN00101JYG44', sku_display: 'HNM N001 01 J Y G44', product_name: 'Sữa chua ăn HNM 70g', merchant_name: 'Hanoimilk', quantity: 10.0 },
  ],
  linked_weeks: [
    { plan_code: 'PLAN-2026-W14', week_number: 14, status: 'Completed', total_quantity: 32.5 },
    { plan_code: 'PLAN-2026-W15', week_number: 15, status: 'Active', total_quantity: 30.0 },
    { plan_code: 'PLAN-2026-W16', week_number: 16, status: 'Draft', total_quantity: 28.0 },
    { plan_code: 'PLAN-2026-W17', week_number: 17, status: 'Draft', total_quantity: 35.0 },
  ],
};

// ═══ WEEK LIST ═══

export const MOCK_WEEK_LIST: ProductionPlanWeekListItemDto[] = [
  { plan_code: 'PLAN-2026-W15', week_code: '2026-W15', month_plan_code: 'PLAN-2026-04', year: 2026, week_number: 15, status: 'Active', total_sku_lines: 6, total_quantity: 30.0, variance_vs_month: -4.2 },
  { plan_code: 'PLAN-2026-W16', week_code: '2026-W16', month_plan_code: 'PLAN-2026-04', year: 2026, week_number: 16, status: 'Draft', total_sku_lines: 5, total_quantity: 28.0, variance_vs_month: -10.5 },
  { plan_code: 'PLAN-2026-W14', week_code: '2026-W14', month_plan_code: 'PLAN-2026-04', year: 2026, week_number: 14, status: 'Completed', total_sku_lines: 6, total_quantity: 32.5, variance_vs_month: 3.8 },
  { plan_code: 'PLAN-2026-W17', week_code: '2026-W17', month_plan_code: 'PLAN-2026-04', year: 2026, week_number: 17, status: 'Draft', total_sku_lines: 7, total_quantity: 35.0, variance_vs_month: 12.0 },
  { plan_code: 'PLAN-2026-W13', week_code: '2026-W13', month_plan_code: 'PLAN-2026-03', year: 2026, week_number: 13, status: 'Completed', total_sku_lines: 8, total_quantity: 38.0, variance_vs_month: 1.2 },
  { plan_code: 'PLAN-2026-W18', week_code: '2026-W18', month_plan_code: null, year: 2026, week_number: 18, status: 'Draft', total_sku_lines: 3, total_quantity: 15.0, variance_vs_month: null },
];

// ═══ WEEK DETAIL (W15) ═══

export const MOCK_WEEK_W15: ProductionPlanWeekDto = {
  plan_code: 'PLAN-2026-W15',
  week_code: '2026-W15',
  month_plan_code: 'PLAN-2026-04',
  year: 2026,
  week_number: 15,
  status: 'Active',
  note: 'Tăng sản lượng AVT theo yêu cầu TN',
  total_sku_lines: 6,
  variance_vs_month: -4.2,
  created_by: 'manager@hnm.vn',
  created_at: '2026-04-07T08:00:00Z',
  activated_by: 'manager@hnm.vn',
  activated_at: '2026-04-08T10:30:00Z',
  lines: [
    { plan_code: 'PLAN-2026-W15', sku_code: 'AVTV66102BUG33', sku_display: 'AVT V66102 B U G33', product_name: 'Sữa tiệt trùng AVT hương dâu', merchant_name: 'AVT', quantity: 5.5, month_quantity: 20.0 },
    { plan_code: 'PLAN-2026-W15', sku_code: 'HNMD00402BUG33', sku_display: 'HNM D004 02 B U G33', product_name: 'Sữa tiệt trùng HNM socola', merchant_name: 'Hanoimilk', quantity: 6.0, month_quantity: 25.0 },
    { plan_code: 'PLAN-2026-W15', sku_code: 'MDBC00301DYG44', sku_display: 'MDB C003 01 D Y G44', product_name: 'Sữa chua MDB dâu', merchant_name: 'Meadow', quantity: 5.0, month_quantity: 18.5 },
    { plan_code: 'PLAN-2026-W15', sku_code: 'NTTC00101BUN11', sku_display: 'NTT C001 01 B U N11', product_name: 'Sữa UHT Nutifood', merchant_name: 'Nutifood', quantity: 4.0, month_quantity: 15.0 },
    { plan_code: 'PLAN-2026-W15', sku_code: 'BLTB00101BUB01', sku_display: 'BLT B001 01 B U B01', product_name: 'Sữa UHT Bellat', merchant_name: 'Bellat', quantity: 3.5, month_quantity: 12.0 },
    { plan_code: 'PLAN-2026-W15', sku_code: 'FDMD00101BUG33', sku_display: 'FDM D001 01 B U G33', product_name: 'Sữa UHT FD Milk', merchant_name: 'FD Milk', quantity: 6.0, month_quantity: 10.0 },
  ],
};
```

---

## 4. NOTES CHO IMPLEMENTATION

### 4.1 PlanLineSubform

Pattern giống FormulaLineSubform nhưng đơn giản hơn:
- Select SKU (Active only, exclude đã thêm)
- Input quantity (tấn/1000L, number > 0)
- Không có unit select (implicitly tấn/1000L)
- UK check: (plan_code, sku_code) — mỗi SKU 1 lần per plan

### 4.2 VarianceBadge

Color-coded inline badge hiển thị % variance:
- `|variance| <= 5%`: text success "−4,2%"
- `5% < |variance| <= 15%`: text warning "−10,5%"
- `|variance| > 15%`: text error "+18,3%"
- `null` (no linked month): "N/A" text muted

### 4.3 Linked Weeks display (Month Detail)

Table nhỏ trong Section 2 của Month Detail:
- Columns: Tuần | Trạng thái | Sản lượng (tấn) | Thao tác
- Click row → navigate /plans/weeks/{plan_code}
- Footer summary: "Tổng 4 tuần: 125,5 tấn (vs KH Tháng: 125,5 tấn)"

### 4.4 Import Wizard (SR-F302)

3-step wizard:
1. **Upload**: file input CSV, template download link, format hint
2. **Preview**: parse CSV → hiển thị table preview + validation errors nếu có (duplicate SKU, invalid quantity, unknown sku_code). Count: "10 SKU, 3 tuần"
3. **Confirm**: summary + Button [Import] → tạo N ProductionPlanWeek Draft records

Chỉ import Week, không import Month.
