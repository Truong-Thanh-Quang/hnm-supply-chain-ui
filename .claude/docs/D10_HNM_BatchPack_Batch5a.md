# D10 — BATCH SCOPE + DATA CONTRACT + SAMPLE DATA: BATCH 5a

**Batch:** 5a — Material Demand (Tính nhu cầu NVL)
**Screens:** 1 (nhưng phức tạp nhất về logic)

---

## 1. BATCH SCOPE

### 1.1 Screens

| # | Page ID | Page | Layout | Complexity |
|---|---------|------|--------|-----------|
| 1 | S01 | MaterialDemandPage | Custom: Header + Warning + Filter + 2 Tabs + Export | **Highest** |

### 1.2 Key Business Logic (SR-F401)

**Trigger:** Nút [Tính NVL] trên ProductionPlan Active (Month hoặc Week) → mở MaterialDemandPage.

**URL:** `/material-demand?plan={plan_code}` hoặc `?month_plan={month_plan_code}`

**Calculation engine (mock FE, real logic on BE later):**

```
material_demand = Σ(PlanLine.quantity × BOM_Line.quantity × (1 + BOM_Line.loss_rate))

available_stock = current_stock_qty − safety_stock + stock_in_transit
  (null safety_stock → treat as 0)
  (null current_stock_qty → treat as 0, show warning)

material_to_purchase = max(material_demand − available_stock, 0)
```

**2 Tabs:**
- **Tab 1 "Gom theo NVL"** (SR-F401.1): 1 row per NVL, cộng chéo SKU
- **Tab 2 "Gom theo NCC"** (SR-F401.2): grouped by NCC chain, 1 row per NVL

**NCC Chain (SR-F401.3):**
- Multi-NCC: primary đứng đầu + các NCC phụ alphabet → join "/"
- VD: NCC01 (primary) + NCC03 → "NCC01/NCC03"
- Giá/Lead-time cũng join "/": "45.000/47.500", "7-10 ngày/14 ngày"
- Tab 2 group: 2 NVL cùng nhóm khi chuỗi NCC giống (primary must match, phụ có thể khác thứ tự)

**NVL thiếu NCC (SR-F401.4):**
- Vẫn tính demand nhưng **loại khỏi cả 2 tab**
- Warning banner top: "⚠️ N NVL cần mua nhưng chưa có NCC: [list hyperlinks]"

**Filter (SR-F401.5):** Thương nhân multi-select, SKU multi-select (lọc theo TN), NCC multi-select. Logic AND.

**Export (SR-F401.6):** Xuất tab đang active + filter hiện tại → .xlsx. Phase 1 không PDF.

### 1.3 Edge Cases

| Case | Handling |
|------|---------|
| SKU không có BOM Active | Bỏ qua, warning inline "[N] SKU không có BOM Active" |
| NVL safety_stock NULL | Treat as 0 |
| NVL current_stock_qty NULL | Treat as 0, warning "chưa sync" |
| NVL stock_in_transit NULL | Treat as 0 |
| available_stock < 0 | material_to_purchase = material_demand + |bù| |
| Tất cả NVL thiếu NCC | 2 tab empty, warning banner full screen |
| Plan không có SKU | Empty state "Chưa có SKU" |

---

## 2. DATA CONTRACT

```typescript
// src/types/batch5a.ts

export interface MaterialDemandResult {
  plan_code: string;              // source plan
  plan_type: 'week' | 'month';
  plan_label: string;             // "PLAN-2026-W15" hoặc "KH Tháng 4/2026"
  total_sku_count: number;
  total_material_count: number;
  skipped_skus: SkippedSku[];     // SKU không có BOM Active
  missing_ncc_materials: MissingNccMaterial[];  // NVL cần mua nhưng thiếu NCC
  tab1_rows: DemandByMaterialRow[];   // Tab 1: gom theo NVL
  tab2_groups: DemandBySupplierGroup[];  // Tab 2: gom theo NCC chain
}

export interface SkippedSku {
  sku_code: string;
  sku_display: string;
  reason: string;             // "Không có BOM Active"
}

export interface MissingNccMaterial {
  material_code: string;
  material_name: string;
  material_demand: number;
  unit_display: string;
}

// ═══ TAB 1: GOM THEO NVL ═══

export interface DemandByMaterialRow {
  material_code: string;
  material_name: string;
  category: 'NL_Chinh' | 'Phu_Gia' | 'Bao_Bi';
  unit_display: string;
  material_demand: number;        // tổng nhu cầu
  current_stock_qty: number | null;
  safety_stock: number | null;
  stock_at_supplier: number | null;
  stock_in_transit: number | null;
  available_stock: number;        // computed
  material_to_purchase: number;   // computed, ≥ 0
  packaging_spec: string | null;
  ncc_chain: string;              // "NCC01/NCC03" hoặc "—"
  price_chain: string;            // "45.000/47.500" hoặc "—"
  lead_time_chain: string;        // "7-10 ngày/14 ngày" hoặc "—"
}

// ═══ TAB 2: GOM THEO NCC ═══

export interface DemandBySupplierGroup {
  ncc_chain: string;              // group key: "NCC01/NCC03"
  ncc_display: string;            // "Công ty ABC / Công ty XYZ"
  materials: DemandByMaterialRow[];  // NVL thuộc nhóm này
  subtotal_purchase: number;      // tổng cần mua trong nhóm
}
```

---

## 3. SAMPLE DATA

```typescript
// src/mocks/material-demand.ts

import type { MaterialDemandResult } from '@/types/batch5a';

// Mock result cho PLAN-2026-W15
export const MOCK_DEMAND_W15: MaterialDemandResult = {
  plan_code: 'PLAN-2026-W15',
  plan_type: 'week',
  plan_label: 'KH Tuần W15/2026',
  total_sku_count: 6,
  total_material_count: 10,

  skipped_skus: [
    { sku_code: 'HNMD00501DPG55', sku_display: 'HNM D005 01 D P G55', reason: 'Không có BOM Active' },
  ],

  missing_ncc_materials: [
    { material_code: 'N1-DU01', material_name: 'Dầu thực vật', material_demand: 375.0, unit_display: 'Lít' },
  ],

  tab1_rows: [
    {
      material_code: 'N1-SB11', material_name: 'Sữa bột nguyên kem', category: 'NL_Chinh', unit_display: 'kg',
      material_demand: 2424.0, current_stock_qty: 1250, safety_stock: 500, stock_at_supplier: 3000, stock_in_transit: 200,
      available_stock: 950, material_to_purchase: 1474.0, packaging_spec: 'Bao 25kg',
      ncc_chain: 'NCC01', price_chain: '45.000', lead_time_chain: '7-10 ngày',
    },
    {
      material_code: 'N1-SB12', material_name: 'Sữa bột gầy', category: 'NL_Chinh', unit_display: 'kg',
      material_demand: 757.5, current_stock_qty: 250, safety_stock: 300, stock_at_supplier: null, stock_in_transit: 0,
      available_stock: -50, material_to_purchase: 807.5, packaging_spec: 'Bao 25kg',
      ncc_chain: 'NCC01', price_chain: '42.000', lead_time_chain: '7-10 ngày',
    },
    {
      material_code: 'N1-DU02', material_name: 'Đường kính trắng', category: 'NL_Chinh', unit_display: 'kg',
      material_demand: 1666.5, current_stock_qty: null, safety_stock: 800, stock_at_supplier: null, stock_in_transit: null,
      available_stock: -800, material_to_purchase: 2466.5, packaging_spec: null,
      ncc_chain: 'NCC01', price_chain: '22.000', lead_time_chain: '5 ngày',
    },
    {
      material_code: 'N2-PG01', material_name: 'Chất ổn định E407', category: 'Phu_Gia', unit_display: 'kg',
      material_demand: 75.75, current_stock_qty: 45, safety_stock: 20, stock_at_supplier: null, stock_in_transit: 0,
      available_stock: 25, material_to_purchase: 50.75, packaging_spec: 'Bao 5kg',
      ncc_chain: 'NCC03', price_chain: '120.000', lead_time_chain: '14 ngày',
    },
    {
      material_code: 'N2-PG02', material_name: 'Hương liệu vanilla', category: 'Phu_Gia', unit_display: 'Lít',
      material_demand: 22.5, current_stock_qty: 8, safety_stock: 10, stock_at_supplier: null, stock_in_transit: 0,
      available_stock: -2, material_to_purchase: 24.5, packaging_spec: 'Chai 1L',
      ncc_chain: 'NCC03', price_chain: '350.000', lead_time_chain: '14 ngày',
    },
    {
      material_code: 'N3-BD02', material_name: 'Bịch sữa 110ml', category: 'Bao_Bi', unit_display: 'Cái',
      material_demand: 218184, current_stock_qty: 125000, safety_stock: 50000, stock_at_supplier: null, stock_in_transit: 0,
      available_stock: 75000, material_to_purchase: 143184, packaging_spec: 'Thùng 1000 cái',
      ncc_chain: 'NCC02', price_chain: '85', lead_time_chain: '3-5 ngày',
    },
    {
      material_code: 'N3-MCTB', material_name: 'Màng co thân bịch', category: 'Bao_Bi', unit_display: 'Cuộn',
      material_demand: 4564, current_stock_qty: 180, safety_stock: 100, stock_at_supplier: null, stock_in_transit: 0,
      available_stock: 80, material_to_purchase: 4484, packaging_spec: null,
      ncc_chain: 'NCC02', price_chain: '250.000', lead_time_chain: '3-5 ngày',
    },
    {
      material_code: 'N3-OH01', material_name: 'Ống hút giấy', category: 'Bao_Bi', unit_display: 'Cái',
      material_demand: 218184, current_stock_qty: 15000, safety_stock: 30000, stock_at_supplier: null, stock_in_transit: 0,
      available_stock: -15000, material_to_purchase: 233184, packaging_spec: 'Thùng 5000 cái',
      ncc_chain: 'NCC04', price_chain: '15', lead_time_chain: '7 ngày',
    },
    {
      material_code: 'N3-TG01', material_name: 'Thùng giấy carton', category: 'Bao_Bi', unit_display: 'Cái',
      material_demand: 4546, current_stock_qty: 12000, safety_stock: 5000, stock_at_supplier: null, stock_in_transit: 0,
      available_stock: 7000, material_to_purchase: 0, packaging_spec: 'Kiện 50 cái',
      ncc_chain: 'NCC02', price_chain: '12.000', lead_time_chain: '3-5 ngày',
    },
  ],

  tab2_groups: [
    {
      ncc_chain: 'NCC01',
      ncc_display: 'Công ty TNHH Nguyên liệu ABC',
      subtotal_purchase: 4748.0,
      materials: [/* N1-SB11, N1-SB12, N1-DU02 rows from tab1 */],
    },
    {
      ncc_chain: 'NCC02',
      ncc_display: 'Công ty CP Bao bì Đại Việt',
      subtotal_purchase: 147668,
      materials: [/* N3-BD02, N3-MCTB, N3-TG01 rows */],
    },
    {
      ncc_chain: 'NCC03',
      ncc_display: 'Công ty Phụ gia TP Sài Gòn',
      subtotal_purchase: 75.25,
      materials: [/* N2-PG01, N2-PG02 rows */],
    },
    {
      ncc_chain: 'NCC04',
      ncc_display: 'Công ty TNHH Ống hút Xanh',
      subtotal_purchase: 233184,
      materials: [/* N3-OH01 row */],
    },
  ],
};
```
