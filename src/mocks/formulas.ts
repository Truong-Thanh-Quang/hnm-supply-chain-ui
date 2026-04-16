import type { FormulaListItemDto, FormulaDto, FormulaLineDto } from '@/types/batch3';

export const MOCK_FORMULA_LIST: FormulaListItemDto[] = [
  { formula_code: 'G33', formula_name: 'Sữa tiệt trùng HNM',    merchant_code: 'HNM', merchant_name: 'Hanoimilk', product_line: 'U', product_line_name: 'Sữa tiệt trùng (UHT)', status: 'Active',     line_count: 5, sku_count: 12 },
  { formula_code: 'G44', formula_name: 'Sữa chua ăn HNM',        merchant_code: 'HNM', merchant_name: 'Hanoimilk', product_line: 'Y', product_line_name: 'Sữa chua ăn (Yogurt)', status: 'Active',     line_count: 6, sku_count: 8  },
  { formula_code: 'G55', formula_name: 'Sữa thanh trùng HNM',    merchant_code: 'HNM', merchant_name: 'Hanoimilk', product_line: 'P', product_line_name: 'Sữa thanh trùng',      status: 'Active',     line_count: 4, sku_count: 5  },
  { formula_code: 'M11', formula_name: 'Sữa tiệt trùng MDB',     merchant_code: 'MDB', merchant_name: 'Meadow',    product_line: 'U', product_line_name: 'Sữa tiệt trùng (UHT)', status: 'Active',     line_count: 5, sku_count: 10 },
  { formula_code: 'M22', formula_name: 'Sữa chua MDB',           merchant_code: 'MDB', merchant_name: 'Meadow',    product_line: 'Y', product_line_name: 'Sữa chua ăn (Yogurt)', status: 'Draft',      line_count: 3, sku_count: 0  },
  { formula_code: 'N11', formula_name: 'Sữa UHT Nutifood',        merchant_code: 'NTT', merchant_name: 'Nutifood',  product_line: 'U', product_line_name: 'Sữa tiệt trùng (UHT)', status: 'Active',     line_count: 5, sku_count: 6  },
  { formula_code: 'G99', formula_name: 'Công thức cũ (test)',     merchant_code: 'HNM', merchant_name: 'Hanoimilk', product_line: 'U', product_line_name: 'Sữa tiệt trùng (UHT)', status: 'Deprecated', line_count: 4, sku_count: 0  },
  { formula_code: 'B01', formula_name: 'Sữa tiệt trùng BLT',     merchant_code: 'BLT', merchant_name: 'Bellat',    product_line: 'U', product_line_name: 'Sữa tiệt trùng (UHT)', status: 'Active',     line_count: 5, sku_count: 3  },
];

// ─── Full detail mocks ─────────────────────────────────────────────────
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
    { formula_code: 'G33', material_code: 'N1-SB11', material_name: 'Sữa bột nguyên kem', category: 'NL_Chinh', dosage: 80.0, unit: 'kg',  unit_display: 'Kilogram' },
    { formula_code: 'G33', material_code: 'N1-SB12', material_name: 'Sữa bột gầy',         category: 'NL_Chinh', dosage: 25.0, unit: 'kg',  unit_display: 'Kilogram' },
    { formula_code: 'G33', material_code: 'N1-DU01', material_name: 'Dầu thực vật',         category: 'NL_Chinh', dosage: 12.5, unit: 'lit', unit_display: 'Lít' },
    { formula_code: 'G33', material_code: 'N1-DU02', material_name: 'Đường kính trắng',     category: 'NL_Chinh', dosage: 55.0, unit: 'kg',  unit_display: 'Kilogram' },
    { formula_code: 'G33', material_code: 'N2-PG01', material_name: 'Chất ổn định E407',   category: 'Phu_Gia',  dosage: 2.5,  unit: 'kg',  unit_display: 'Kilogram' },
  ],
};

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
    { formula_code: 'M22', material_code: 'N1-SB11', material_name: 'Sữa bột nguyên kem', category: 'NL_Chinh', dosage: 60.0, unit: 'kg',  unit_display: 'Kilogram' },
    { formula_code: 'M22', material_code: 'N1-DU02', material_name: 'Đường kính trắng',   category: 'NL_Chinh', dosage: 70.0, unit: 'kg',  unit_display: 'Kilogram' },
    { formula_code: 'M22', material_code: 'N2-PG02', material_name: 'Hương liệu vanilla', category: 'Phu_Gia',  dosage: 1.5,  unit: 'lit', unit_display: 'Lít' },
  ],
};

// ─── Formula lines lookup (for BOM auto-inherit) ───────────────────────
export const MOCK_FORMULA_LINES: Record<string, FormulaLineDto[]> = {
  'G33': MOCK_FORMULA_G33.formula_lines!,
  'M22': MOCK_FORMULA_M22.formula_lines!,
  'G44': [
    { formula_code: 'G44', material_code: 'N1-SB11', material_name: 'Sữa bột nguyên kem', category: 'NL_Chinh', dosage: 60.0, unit: 'kg',  unit_display: 'Kilogram' },
    { formula_code: 'G44', material_code: 'N1-SB12', material_name: 'Sữa bột gầy',         category: 'NL_Chinh', dosage: 20.0, unit: 'kg',  unit_display: 'Kilogram' },
    { formula_code: 'G44', material_code: 'N1-DU02', material_name: 'Đường kính trắng',     category: 'NL_Chinh', dosage: 80.0, unit: 'kg',  unit_display: 'Kilogram' },
    { formula_code: 'G44', material_code: 'N1-DU01', material_name: 'Dầu thực vật',         category: 'NL_Chinh', dosage: 5.0,  unit: 'lit', unit_display: 'Lít' },
    { formula_code: 'G44', material_code: 'N2-PG01', material_name: 'Chất ổn định E407',   category: 'Phu_Gia',  dosage: 3.0,  unit: 'kg',  unit_display: 'Kilogram' },
    { formula_code: 'G44', material_code: 'N2-PG02', material_name: 'Hương liệu vanilla',  category: 'Phu_Gia',  dosage: 1.5,  unit: 'lit', unit_display: 'Lít' },
  ],
  'G55': [
    { formula_code: 'G55', material_code: 'N1-SB11', material_name: 'Sữa bột nguyên kem', category: 'NL_Chinh', dosage: 70.0, unit: 'kg', unit_display: 'Kilogram' },
    { formula_code: 'G55', material_code: 'N1-SB12', material_name: 'Sữa bột gầy',         category: 'NL_Chinh', dosage: 30.0, unit: 'kg', unit_display: 'Kilogram' },
    { formula_code: 'G55', material_code: 'N1-DU02', material_name: 'Đường kính trắng',     category: 'NL_Chinh', dosage: 60.0, unit: 'kg', unit_display: 'Kilogram' },
    { formula_code: 'G55', material_code: 'N2-PG01', material_name: 'Chất ổn định E407',   category: 'Phu_Gia',  dosage: 2.0,  unit: 'kg', unit_display: 'Kilogram' },
  ],
  'N11': [
    { formula_code: 'N11', material_code: 'N1-SB11', material_name: 'Sữa bột nguyên kem', category: 'NL_Chinh', dosage: 75.0, unit: 'kg',  unit_display: 'Kilogram' },
    { formula_code: 'N11', material_code: 'N1-SB12', material_name: 'Sữa bột gầy',         category: 'NL_Chinh', dosage: 30.0, unit: 'kg',  unit_display: 'Kilogram' },
    { formula_code: 'N11', material_code: 'N1-DU01', material_name: 'Dầu thực vật',         category: 'NL_Chinh', dosage: 10.0, unit: 'lit', unit_display: 'Lít' },
    { formula_code: 'N11', material_code: 'N1-DU02', material_name: 'Đường kính trắng',     category: 'NL_Chinh', dosage: 50.0, unit: 'kg',  unit_display: 'Kilogram' },
    { formula_code: 'N11', material_code: 'N2-PG01', material_name: 'Chất ổn định E407',   category: 'Phu_Gia',  dosage: 3.0,  unit: 'kg',  unit_display: 'Kilogram' },
  ],
  'B01': [
    { formula_code: 'B01', material_code: 'N1-SB11', material_name: 'Sữa bột nguyên kem', category: 'NL_Chinh', dosage: 82.0, unit: 'kg',  unit_display: 'Kilogram' },
    { formula_code: 'B01', material_code: 'N1-SB12', material_name: 'Sữa bột gầy',         category: 'NL_Chinh', dosage: 28.0, unit: 'kg',  unit_display: 'Kilogram' },
    { formula_code: 'B01', material_code: 'N1-DU01', material_name: 'Dầu thực vật',         category: 'NL_Chinh', dosage: 15.0, unit: 'lit', unit_display: 'Lít' },
    { formula_code: 'B01', material_code: 'N1-DU02', material_name: 'Đường kính trắng',     category: 'NL_Chinh', dosage: 52.0, unit: 'kg',  unit_display: 'Kilogram' },
    { formula_code: 'B01', material_code: 'N2-VT01', material_name: 'Vitamin D3 premix',   category: 'Phu_Gia',  dosage: 0.5,  unit: 'kg',  unit_display: 'Kilogram' },
  ],
  'M11': [
    { formula_code: 'M11', material_code: 'N1-SB11', material_name: 'Sữa bột nguyên kem', category: 'NL_Chinh', dosage: 78.0, unit: 'kg',  unit_display: 'Kilogram' },
    { formula_code: 'M11', material_code: 'N1-SB12', material_name: 'Sữa bột gầy',         category: 'NL_Chinh', dosage: 22.0, unit: 'kg',  unit_display: 'Kilogram' },
    { formula_code: 'M11', material_code: 'N1-DU01', material_name: 'Dầu thực vật',         category: 'NL_Chinh', dosage: 11.0, unit: 'lit', unit_display: 'Lít' },
    { formula_code: 'M11', material_code: 'N1-DU02', material_name: 'Đường kính trắng',     category: 'NL_Chinh', dosage: 53.0, unit: 'kg',  unit_display: 'Kilogram' },
    { formula_code: 'M11', material_code: 'N2-PG01', material_name: 'Chất ổn định E407',   category: 'Phu_Gia',  dosage: 2.8,  unit: 'kg',  unit_display: 'Kilogram' },
  ],
};
