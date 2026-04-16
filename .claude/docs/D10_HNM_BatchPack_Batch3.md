# D10 — BATCH SCOPE + DATA CONTRACT + SAMPLE DATA: BATCH 3

**Batch:** 3 — Formula / SKU / BOM (Complex Master Data with Cross-Entity Relationships)
**Design system:** The Kinetic Architect (per `DESIGN.md`)
**Screens:** 9 (3 entities × 3 pages: List + Detail + Create)

---

## 1. BATCH SCOPE

### 1.1 Screens

| # | Page ID | Page | Entity | Layout | Complexity |
|---|---------|------|--------|--------|-----------|
| 1 | L07 | FormulaListPage | Formula | List Page | Medium |
| 2 | D07 | FormulaDetailPage | Formula + Formula_Line | Sectioned Detail (2 section) | **High** |
| 3 | C07 | FormulaCreatePage | Formula + Formula_Line | Full-page Form (2 section) | **High** |
| 4 | L08 | SkuListPage | SKU | List Page | Medium |
| 5 | D08 | SkuDetailPage | SKU | Sectioned Detail (2 section) | Medium |
| 6 | C08 | SkuCreatePage | SKU | Full-page Form with auto-gen | **High** |
| 7 | L09 | BomListPage | BOM | List Page | Medium |
| 8 | D09 | BomDetailPage | BOM + BOM_Line | Sectioned Detail (2 section A+B) | **High** |
| 9 | C09 | BomCreatePage | BOM + BOM_Line | Full-page Form (2 section auto-inherit) | **Highest** |

### 1.2 Key Business Logic (phải hiểu trước khi code)

**Relationship chain:**
```
Merchant → Formula → Formula_Line (N1+N2 NVL)
                  → SKU (kế thừa merchant_code + product_line từ Formula)
                       → BOM (strict 1:1)
                            → BOM_Line Section A (auto-inherit từ Formula_Line, read-only trừ loss_rate)
                            → BOM_Line Section B (manual, N3 bao bì)
```

**Formula → Formula_Line:**
- Formula chứa danh sách NVL phối trộn qua child entity Formula_Line
- Formula_Line chỉ accept NVL category N1 (NL_Chinh) hoặc N2 (Phu_Gia)
- Field `dosage` = lượng NVL per 1 tấn thành phẩm (không phải phần trăm)
- Khi Formula Active → không sửa nội dung (locked)

**SKU auto-gen:**
- SKU code = 5 segment ghép liền: `[TN 3kt][Product_Code 6-7kt][Volume 1kt][ProductLine 1kt][Formula 3kt]`
- Ví dụ: `AVTV66102BUG33` = AVT + V66102 + B + U + G33
- `sku_display` auto-computed: chèn khoảng trắng `AVT V66102 B U G33`
- `merchant_code` và `product_line` kế thừa từ Formula (read-only)
- `is_override` cho phép nhập thủ công SKU code + bắt buộc `override_reason`

**BOM strict 1:1 per SKU:**
- Mỗi SKU chỉ có đúng 1 BOM, không multi-version
- BOM có 2 section UI:
  - **Section A** (NVL phối trộn): auto-fill từ Formula_Line, `source=Formula_Inherited`, read-only trừ `loss_rate`
  - **Section B** (Bao bì): thêm thủ công, `source=Manual`, chỉ N3 category
- Vòng đời: Draft ↔ Active (toggle, không có Deprecated/Obsolete)

**BomInheritFormulaHandler logic:**
1. Khi tạo BOM cho SKU, xác định Formula qua `SKU.formula_code`
2. Lấy tất cả Formula_Line records
3. Với mỗi Formula_Line → tạo BOM_Line: `quantity = dosage`, `loss_rate = 0`, `source = Formula_Inherited`
4. Section A read-only tất cả trường trừ loss_rate

### 1.3 State Machines

| Entity | States | Transitions | Notes |
|--------|--------|-------------|-------|
| Formula | Draft → Active → Deprecated | Draft: editable. Active: locked. Deprecated: end of life. | Deprecated → thông báo BOM liên quan |
| SKU | Draft → Active → Discontinued | Draft: editable. Active: dùng trong Plan/BOM. Discontinued: end. | Đổi Formula = tạo SKU mới |
| BOM | Draft ↔ Active | Toggle. Draft: editable. Active: production use. | Strict 1:1 per SKU |

### 1.4 Shared Components mới (Batch 3)

| Component | Mô tả | Dùng ở |
|-----------|-------|--------|
| **FormulaLineSubform** | Inline-edit table NVL N1+N2, dosage + unit | C07 + D07 edit mode |
| **BomSectionA** | Read-only table inherited NVL, chỉ loss_rate editable | C09 + D09 |
| **BomSectionB** | Manual table N3 bao bì, full editable | C09 + D09 |
| **SkuCodePreview** | Live preview SKU code từ 5 segment selections | C08 |

### 1.5 Test Cases (key, từ TP v1.3)

| TC-ID | SRS Ref | Mô tả | Priority |
|-------|---------|-------|----------|
| TC-111 | SR-F121 | Tạo Formula + 3 Formula_Line | Bắt buộc |
| TC-112 | SR-F121 | Formula_Line chỉ N1+N2 (reject N3) | Bắt buộc |
| TC-113 | SR-F121 | Không sửa Formula Active | Bắt buộc |
| TC-114 | SR-F121 | Deprecated → thông báo BOM | Bắt buộc |
| TC-121 | SR-F131 | Auto-gen SKU 14 ký tự | Bắt buộc |
| TC-123 | SR-F133 | Override SKU thủ công | Bắt buộc |
| TC-124 | SR-F134 | Trùng SKU → lỗi | Bắt buộc |
| TC-125 | SR-F135 | Đổi CT = SKU mới | Bắt buộc |
| TC-131 | SR-F141 | Tạo BOM auto-fill Section A | Bắt buộc |
| TC-132 | SR-F141 | Thêm Section B thủ công | Bắt buộc |
| TC-133 | SR-F141 | Section A read-only | Bắt buộc |
| TC-134 | SR-F141 | Strict 1:1 — không tạo BOM thứ 2 | Bắt buộc |

---

## 2. DATA CONTRACT (TypeScript DTOs)

```typescript
// src/types/batch3.ts

// ═══ FORMULA ═══

export interface FormulaDto {
  formula_code: string;       // PK, max 3 chars
  formula_name: string;       // max 200
  merchant_code: string;      // FK → Merchant
  merchant_name?: string;     // resolved display
  product_line: string;       // FK → ProductLine
  product_line_name?: string; // resolved display
  status: 'Draft' | 'Active' | 'Deprecated';
  effective_date: string | null;  // ISO date
  description: string | null;    // max 500
  formula_lines?: FormulaLineDto[];
  created_by?: string;
  created_at?: string;
}

export interface FormulaLineDto {
  formula_code: string;       // FK → Formula
  material_code: string;      // FK → Material (N1 or N2 only)
  material_name?: string;     // resolved
  category?: 'NL_Chinh' | 'Phu_Gia';  // must be N1 or N2
  dosage: number;             // > 0, per 1 tấn TP
  unit: string;               // FK → UoM code
  unit_display?: string;      // resolved
}

export interface FormulaCreateDto {
  formula_code: string;
  formula_name: string;
  merchant_code: string;
  product_line: string;
  effective_date?: string;
  description?: string;
  formula_lines: Omit<FormulaLineDto, 'formula_code' | 'material_name' | 'category' | 'unit_display'>[];
}

export interface FormulaListItemDto {
  formula_code: string;
  formula_name: string;
  merchant_code: string;
  merchant_name: string;
  product_line: string;
  product_line_name: string;
  status: 'Draft' | 'Active' | 'Deprecated';
  line_count: number;         // số Formula_Line
  sku_count: number;          // số SKU tham chiếu
}

// ═══ SKU ═══

export interface SkuDto {
  sku_code: string;           // PK, 14-15 chars liền
  sku_display: string;        // auto-computed with spaces
  product_name: string;       // max 200
  product_code: string;       // segment 2, max 7
  formula_code: string;       // FK → Formula
  formula_name?: string;      // resolved
  merchant_code: string;      // inherited from Formula, read-only
  merchant_name?: string;
  product_line: string;       // inherited from Formula, read-only
  product_line_name?: string;
  volume: string;             // FK → Volume code
  volume_label?: string;      // resolved
  is_override: boolean;
  override_reason: string | null;
  barcode: string | null;
  barcode_type: 'EAN13' | 'CODE128' | 'QR' | 'Other' | null;
  status: 'Draft' | 'Active' | 'Discontinued';
  has_bom: boolean;           // UI helper: SKU đã có BOM chưa
  created_by?: string;
  created_at?: string;
}

export interface SkuCreateDto {
  product_name: string;
  product_code: string;
  formula_code: string;       // → merchant_code + product_line auto-derived
  volume: string;
  is_override: boolean;
  override_reason?: string;
  barcode?: string;
  barcode_type?: 'EAN13' | 'CODE128' | 'QR' | 'Other';
}

export interface SkuListItemDto {
  sku_code: string;
  sku_display: string;
  product_name: string;
  merchant_code: string;
  merchant_name: string;
  product_line: string;
  product_line_name: string;
  volume: string;
  volume_label: string;
  formula_code: string;
  status: 'Draft' | 'Active' | 'Discontinued';
  has_bom: boolean;
}

// ═══ BOM ═══

export interface BomDto {
  bom_code: string;           // PK, auto-gen
  sku_code: string;           // FK → SKU, strict 1:1
  sku_display?: string;
  product_name?: string;
  status: 'Draft' | 'Active';
  effective_date: string;     // ISO date
  section_a: BomLineDto[];    // source=Formula_Inherited (N1+N2)
  section_b: BomLineDto[];    // source=Manual (N3)
  created_by?: string;
  created_at?: string;
}

export interface BomLineDto {
  bom_code: string;
  material_code: string;      // FK → Material
  material_name?: string;
  category?: 'NL_Chinh' | 'Phu_Gia' | 'Bao_Bi';
  quantity: number;           // per 1 tấn TP, > 0
  unit: string;               // FK → UoM
  unit_display?: string;
  loss_rate: number;          // ≥ 0, default 0
  source: 'Formula_Inherited' | 'Manual';
}

export interface BomCreateDto {
  sku_code: string;
  effective_date: string;
  section_b_lines: {
    material_code: string;    // chỉ N3
    quantity: number;
    unit: string;
    loss_rate: number;
  }[];
  // Section A auto-generated from Formula — không submit từ FE
  // loss_rate overrides cho Section A:
  section_a_loss_rates?: {
    material_code: string;
    loss_rate: number;
  }[];
}

export interface BomListItemDto {
  bom_code: string;
  sku_code: string;
  sku_display: string;
  product_name: string;
  merchant_name: string;
  status: 'Draft' | 'Active';
  effective_date: string;
  line_count_a: number;       // inherited lines
  line_count_b: number;       // manual lines
}
```

---

## 3. SAMPLE DATA

```typescript
// src/mocks/formulas.ts

import type { FormulaListItemDto, FormulaDto, FormulaLineDto } from '@/types/batch3';

export const MOCK_FORMULA_LIST: FormulaListItemDto[] = [
  { formula_code: 'G33', formula_name: 'Sữa tiệt trùng HNM', merchant_code: 'HNM', merchant_name: 'Hanoimilk', product_line: 'U', product_line_name: 'Sữa tiệt trùng (UHT)', status: 'Active', line_count: 5, sku_count: 12 },
  { formula_code: 'G44', formula_name: 'Sữa chua ăn HNM', merchant_code: 'HNM', merchant_name: 'Hanoimilk', product_line: 'Y', product_line_name: 'Sữa chua ăn (Yogurt)', status: 'Active', line_count: 6, sku_count: 8 },
  { formula_code: 'G55', formula_name: 'Sữa thanh trùng HNM', merchant_code: 'HNM', merchant_name: 'Hanoimilk', product_line: 'P', product_line_name: 'Sữa thanh trùng', status: 'Active', line_count: 4, sku_count: 5 },
  { formula_code: 'M11', formula_name: 'Sữa tiệt trùng MDB', merchant_code: 'MDB', merchant_name: 'Meadow', product_line: 'U', product_line_name: 'Sữa tiệt trùng (UHT)', status: 'Active', line_count: 5, sku_count: 10 },
  { formula_code: 'M22', formula_name: 'Sữa chua MDB', merchant_code: 'MDB', merchant_name: 'Meadow', product_line: 'Y', product_line_name: 'Sữa chua ăn (Yogurt)', status: 'Draft', line_count: 3, sku_count: 0 },
  { formula_code: 'N11', formula_name: 'Sữa UHT Nutifood', merchant_code: 'NTT', merchant_name: 'Nutifood', product_line: 'U', product_line_name: 'Sữa tiệt trùng (UHT)', status: 'Active', line_count: 5, sku_count: 6 },
  { formula_code: 'G99', formula_name: 'Công thức cũ (test)', merchant_code: 'HNM', merchant_name: 'Hanoimilk', product_line: 'U', product_line_name: 'Sữa tiệt trùng (UHT)', status: 'Deprecated', line_count: 4, sku_count: 0 },
  { formula_code: 'B01', formula_name: 'Sữa tiệt trùng BLT', merchant_code: 'BLT', merchant_name: 'Bellat', product_line: 'U', product_line_name: 'Sữa tiệt trùng (UHT)', status: 'Active', line_count: 5, sku_count: 3 },
];

// Detail cho G33 (formula phổ biến nhất)
export const MOCK_FORMULA_G33: FormulaDto = {
  formula_code: 'G33',
  formula_name: 'Sữa tiệt trùng HNM',
  merchant_code: 'HNM',
  merchant_name: 'Hanoimilk',
  product_line: 'U',
  product_line_name: 'Sữa tiệt trùng (UHT)',
  status: 'Active',
  effective_date: '2025-01-15',
  description: 'Công thức sữa tiệt trùng chuẩn HNM, áp dụng từ Q1/2025',
  created_by: 'admin@hnm.vn',
  created_at: '2025-01-10T08:00:00Z',
  formula_lines: [
    { formula_code: 'G33', material_code: 'N1-SB11', material_name: 'Sữa bột nguyên kem', category: 'NL_Chinh', dosage: 80.0, unit: 'kg', unit_display: 'Kilogram' },
    { formula_code: 'G33', material_code: 'N1-SB12', material_name: 'Sữa bột gầy', category: 'NL_Chinh', dosage: 25.0, unit: 'kg', unit_display: 'Kilogram' },
    { formula_code: 'G33', material_code: 'N1-DU01', material_name: 'Dầu thực vật', category: 'NL_Chinh', dosage: 12.5, unit: 'lit', unit_display: 'Lít' },
    { formula_code: 'G33', material_code: 'N1-DU02', material_name: 'Đường kính trắng', category: 'NL_Chinh', dosage: 55.0, unit: 'kg', unit_display: 'Kilogram' },
    { formula_code: 'G33', material_code: 'N2-PG01', material_name: 'Chất ổn định E407', category: 'Phu_Gia', dosage: 2.5, unit: 'kg', unit_display: 'Kilogram' },
  ],
};

// Detail cho M22 (Draft — editable)
export const MOCK_FORMULA_M22: FormulaDto = {
  formula_code: 'M22',
  formula_name: 'Sữa chua MDB',
  merchant_code: 'MDB',
  merchant_name: 'Meadow',
  product_line: 'Y',
  product_line_name: 'Sữa chua ăn (Yogurt)',
  status: 'Draft',
  effective_date: null,
  description: 'Đang phát triển công thức mới cho MDB yogurt line',
  created_by: 'admin@hnm.vn',
  created_at: '2026-04-01T10:00:00Z',
  formula_lines: [
    { formula_code: 'M22', material_code: 'N1-SB11', material_name: 'Sữa bột nguyên kem', category: 'NL_Chinh', dosage: 60.0, unit: 'kg', unit_display: 'Kilogram' },
    { formula_code: 'M22', material_code: 'N1-DU02', material_name: 'Đường kính trắng', category: 'NL_Chinh', dosage: 70.0, unit: 'kg', unit_display: 'Kilogram' },
    { formula_code: 'M22', material_code: 'N2-PG02', material_name: 'Hương liệu vanilla', category: 'Phu_Gia', dosage: 1.5, unit: 'lit', unit_display: 'Lít' },
  ],
};
```

```typescript
// src/mocks/skus.ts

import type { SkuListItemDto, SkuDto } from '@/types/batch3';

export const MOCK_SKU_LIST: SkuListItemDto[] = [
  { sku_code: 'AVTV66102BUG33', sku_display: 'AVT V66102 B U G33', product_name: 'Sữa tiệt trùng AVT hương dâu', merchant_code: 'AVT', merchant_name: 'AVT', product_line: 'U', product_line_name: 'UHT', volume: 'B', volume_label: '110ml', formula_code: 'G33', status: 'Active', has_bom: true },
  { sku_code: 'MDBC00301DYG44', sku_display: 'MDB C003 01 D Y G44', product_name: 'Sữa chua MDB dâu', merchant_code: 'MDB', merchant_name: 'Meadow', product_line: 'Y', product_line_name: 'Yogurt', volume: 'D', volume_label: '180ml', formula_code: 'G44', status: 'Active', has_bom: true },
  { sku_code: 'HNMD00402BUG33', sku_display: 'HNM D004 02 B U G33', product_name: 'Sữa tiệt trùng HNM socola', merchant_code: 'HNM', merchant_name: 'Hanoimilk', product_line: 'U', product_line_name: 'UHT', volume: 'B', volume_label: '110ml', formula_code: 'G33', status: 'Active', has_bom: true },
  { sku_code: 'HNMD00501DPG55', sku_display: 'HNM D005 01 D P G55', product_name: 'Sữa thanh trùng HNM', merchant_code: 'HNM', merchant_name: 'Hanoimilk', product_line: 'P', product_line_name: 'Thanh trùng', volume: 'D', volume_label: '180ml', formula_code: 'G55', status: 'Active', has_bom: false },
  { sku_code: 'NTTC00101BUN11', sku_display: 'NTT C001 01 B U N11', product_name: 'Sữa UHT Nutifood', merchant_code: 'NTT', merchant_name: 'Nutifood', product_line: 'U', product_line_name: 'UHT', volume: 'B', volume_label: '110ml', formula_code: 'N11', status: 'Active', has_bom: true },
  { sku_code: 'BLTB00101BUB01', sku_display: 'BLT B001 01 B U B01', product_name: 'Sữa UHT Bellat', merchant_code: 'BLT', merchant_name: 'Bellat', product_line: 'U', product_line_name: 'UHT', volume: 'B', volume_label: '110ml', formula_code: 'B01', status: 'Active', has_bom: true },
  { sku_code: 'HNMN00101JYG44', sku_display: 'HNM N001 01 J Y G44', product_name: 'Sữa chua ăn HNM 70g', merchant_code: 'HNM', merchant_name: 'Hanoimilk', product_line: 'Y', product_line_name: 'Yogurt', volume: 'J', volume_label: '70g', formula_code: 'G44', status: 'Draft', has_bom: false },
  { sku_code: 'FDMD00101BUG33', sku_display: 'FDM D001 01 B U G33', product_name: 'Sữa UHT FD Milk', merchant_code: 'FDM', merchant_name: 'FD Milk', product_line: 'U', product_line_name: 'UHT', volume: 'B', volume_label: '110ml', formula_code: 'G33', status: 'Active', has_bom: true },
  { sku_code: 'HNMA00101KUG33', sku_display: 'HNM A001 01 K U G33', product_name: 'Sữa UHT HNM 100g', merchant_code: 'HNM', merchant_name: 'Hanoimilk', product_line: 'U', product_line_name: 'UHT', volume: 'K', volume_label: '100g', formula_code: 'G33', status: 'Discontinued', has_bom: true },
  { sku_code: 'MDBC00401DYG44', sku_display: 'MDB C004 01 D Y G44', product_name: 'Sữa chua MDB việt quất', merchant_code: 'MDB', merchant_name: 'Meadow', product_line: 'Y', product_line_name: 'Yogurt', volume: 'D', volume_label: '180ml', formula_code: 'G44', status: 'Active', has_bom: false },
];

// Detail cho SKU đầu tiên
export const MOCK_SKU_DETAIL: SkuDto = {
  sku_code: 'AVTV66102BUG33',
  sku_display: 'AVT V66102 B U G33',
  product_name: 'Sữa tiệt trùng AVT hương dâu',
  product_code: 'V66102',
  formula_code: 'G33',
  formula_name: 'Sữa tiệt trùng HNM',
  merchant_code: 'AVT',
  merchant_name: 'AVT',
  product_line: 'U',
  product_line_name: 'Sữa tiệt trùng (UHT)',
  volume: 'B',
  volume_label: '110ml',
  is_override: false,
  override_reason: null,
  barcode: '8936042060029',
  barcode_type: 'EAN13',
  status: 'Active',
  has_bom: true,
  created_by: 'admin@hnm.vn',
  created_at: '2025-02-15T09:00:00Z',
};
```

```typescript
// src/mocks/boms.ts

import type { BomListItemDto, BomDto, BomLineDto } from '@/types/batch3';

export const MOCK_BOM_LIST: BomListItemDto[] = [
  { bom_code: 'BOM-001', sku_code: 'AVTV66102BUG33', sku_display: 'AVT V66102 B U G33', product_name: 'Sữa tiệt trùng AVT hương dâu', merchant_name: 'AVT', status: 'Active', effective_date: '2025-03-01', line_count_a: 5, line_count_b: 3 },
  { bom_code: 'BOM-002', sku_code: 'MDBC00301DYG44', sku_display: 'MDB C003 01 D Y G44', product_name: 'Sữa chua MDB dâu', merchant_name: 'Meadow', status: 'Active', effective_date: '2025-03-15', line_count_a: 6, line_count_b: 4 },
  { bom_code: 'BOM-003', sku_code: 'HNMD00402BUG33', sku_display: 'HNM D004 02 B U G33', product_name: 'Sữa tiệt trùng HNM socola', merchant_name: 'Hanoimilk', status: 'Active', effective_date: '2025-02-01', line_count_a: 5, line_count_b: 3 },
  { bom_code: 'BOM-004', sku_code: 'NTTC00101BUN11', sku_display: 'NTT C001 01 B U N11', product_name: 'Sữa UHT Nutifood', merchant_name: 'Nutifood', status: 'Draft', effective_date: '2026-05-01', line_count_a: 5, line_count_b: 2 },
  { bom_code: 'BOM-005', sku_code: 'BLTB00101BUB01', sku_display: 'BLT B001 01 B U B01', product_name: 'Sữa UHT Bellat', merchant_name: 'Bellat', status: 'Active', effective_date: '2025-04-01', line_count_a: 5, line_count_b: 3 },
  { bom_code: 'BOM-006', sku_code: 'FDMD00101BUG33', sku_display: 'FDM D001 01 B U G33', product_name: 'Sữa UHT FD Milk', merchant_name: 'FD Milk', status: 'Active', effective_date: '2025-06-01', line_count_a: 5, line_count_b: 3 },
  { bom_code: 'BOM-007', sku_code: 'HNMA00101KUG33', sku_display: 'HNM A001 01 K U G33', product_name: 'Sữa UHT HNM 100g (cũ)', merchant_name: 'Hanoimilk', status: 'Active', effective_date: '2024-01-01', line_count_a: 5, line_count_b: 2 },
];

// Detail cho BOM-001 (cho SKU AVT V66102 B U G33, Formula G33)
export const MOCK_BOM_001: BomDto = {
  bom_code: 'BOM-001',
  sku_code: 'AVTV66102BUG33',
  sku_display: 'AVT V66102 B U G33',
  product_name: 'Sữa tiệt trùng AVT hương dâu',
  status: 'Active',
  effective_date: '2025-03-01',
  created_by: 'admin@hnm.vn',
  created_at: '2025-02-20T10:00:00Z',
  section_a: [
    { bom_code: 'BOM-001', material_code: 'N1-SB11', material_name: 'Sữa bột nguyên kem', category: 'NL_Chinh', quantity: 80.0, unit: 'kg', unit_display: 'Kilogram', loss_rate: 0.01, source: 'Formula_Inherited' },
    { bom_code: 'BOM-001', material_code: 'N1-SB12', material_name: 'Sữa bột gầy', category: 'NL_Chinh', quantity: 25.0, unit: 'kg', unit_display: 'Kilogram', loss_rate: 0.01, source: 'Formula_Inherited' },
    { bom_code: 'BOM-001', material_code: 'N1-DU01', material_name: 'Dầu thực vật', category: 'NL_Chinh', quantity: 12.5, unit: 'lit', unit_display: 'Lít', loss_rate: 0.005, source: 'Formula_Inherited' },
    { bom_code: 'BOM-001', material_code: 'N1-DU02', material_name: 'Đường kính trắng', category: 'NL_Chinh', quantity: 55.0, unit: 'kg', unit_display: 'Kilogram', loss_rate: 0.01, source: 'Formula_Inherited' },
    { bom_code: 'BOM-001', material_code: 'N2-PG01', material_name: 'Chất ổn định E407', category: 'Phu_Gia', quantity: 2.5, unit: 'kg', unit_display: 'Kilogram', loss_rate: 0.0, source: 'Formula_Inherited' },
  ],
  section_b: [
    { bom_code: 'BOM-001', material_code: 'N3-BD02', material_name: 'Bịch sữa 110ml', category: 'Bao_Bi', quantity: 9091, unit: 'cai', unit_display: 'Cái', loss_rate: 0.02, source: 'Manual' },
    { bom_code: 'BOM-001', material_code: 'N3-MCTB', material_name: 'Màng co thân bịch', category: 'Bao_Bi', quantity: 190, unit: 'cuon', unit_display: 'Cuộn', loss_rate: 0.01, source: 'Manual' },
    { bom_code: 'BOM-001', material_code: 'N3-OH01', material_name: 'Ống hút giấy', category: 'Bao_Bi', quantity: 9091, unit: 'cai', unit_display: 'Cái', loss_rate: 0.03, source: 'Manual' },
  ],
};
```

---

## 4. DROPDOWN DATA (cần thiết cho forms)

Batch 3 forms cần:
- **Merchants**: từ `src/mocks/merchants.ts` (Batch 1 đã có)
- **ProductLines**: từ `src/mocks/product-lines.ts` (Batch 1)
- **Volumes**: từ `src/mocks/volumes.ts` (Batch 1)
- **UoMs**: từ `src/mocks/uoms.ts` (Batch 1)
- **Materials (N1+N2 only)**: filter từ `src/mocks/materials.ts` (Batch 2) where category != 'Bao_Bi'
- **Materials (N3 only)**: filter where category == 'Bao_Bi'
- **Formulas (Active only)**: từ `src/mocks/formulas.ts` (Batch 3 this file)
- **SKUs (Active, chưa có BOM)**: từ `src/mocks/skus.ts` (Batch 3 this file) where has_bom == false

---

## 5. NOTES CHO IMPLEMENTATION

### 5.1 FormulaLineSubform

Pattern giống SupplierSubform (Batch 2), nhưng:
- Chỉ accept NVL N1 hoặc N2 (filter Material dropdown by category)
- Field `dosage` thay vì `unit_price`
- Không có `is_primary` logic
- Editable khi Formula.status === 'Draft', read-only khi Active

### 5.2 SkuCodePreview

Live component hiển thị:
```
SKU: [AVT][V66102][B][U][G33] → AVTV66102BUG33
Hiển thị: AVT V66102 B U G33
```

Update realtime khi user chọn/nhập từng segment. Nếu thiếu segment → "—".
Nếu `is_override` = true → cho user nhập tay, preview hiện "(Override)".

### 5.3 BOM Section A/B split

Khi tạo BOM:
1. User chọn SKU → system resolve Formula (qua SKU.formula_code)
2. Auto-populate Section A từ Formula_Line (read-only trừ loss_rate)
3. User thêm Section B thủ công (Material dropdown filtered N3 only)
4. Save gộp cả 2 section

Khi view/edit BOM:
- Section A: table read-only (xám), chỉ loss_rate có UnderlineInput editable
- Section B: full editable (thêm/xoá/sửa)
- Khi BOM Active → cả 2 section read-only. Muốn sửa → toggle Active → Draft
