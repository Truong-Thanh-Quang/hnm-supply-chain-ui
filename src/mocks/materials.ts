import type { MaterialListRow, MaterialDto, MaterialSupplierDto } from '@/types/batch2';

// ─── 12-row list mock (edge cases: below safety, null stock, no primary, Inactive) ───
export const MOCK_MATERIAL_LIST: MaterialListRow[] = [
  // NL_Chinh ─ Normal: above safety, has primary
  { material_code: 'N1-SB11', material_name: 'Sữa bột nguyên kem',   category: 'NL_Chinh', unit_display: 'Kilogram', current_stock_qty: 1250,   safety_stock: 500,   primary_supplier_name: 'Công ty TNHH Nguyên liệu ABC',    status: 'Active' },
  // NL_Chinh ─ Below safety
  { material_code: 'N1-SB12', material_name: 'Sữa bột gầy',           category: 'NL_Chinh', unit_display: 'Kilogram', current_stock_qty: 250,    safety_stock: 300,   primary_supplier_name: 'Công ty TNHH Nguyên liệu ABC',    status: 'Active' },
  // NL_Chinh ─ No primary supplier
  { material_code: 'N1-DU01', material_name: 'Dầu thực vật',           category: 'NL_Chinh', unit_display: 'Lít',      current_stock_qty: 480,    safety_stock: 200,   primary_supplier_name: null,                               status: 'Active' },
  // NL_Chinh ─ Null stock (never synced)
  { material_code: 'N1-DU02', material_name: 'Đường kính trắng',       category: 'NL_Chinh', unit_display: 'Kilogram', current_stock_qty: null,   safety_stock: 800,   primary_supplier_name: 'Công ty TNHH Nguyên liệu ABC',    status: 'Active' },
  // NL_Chinh ─ Inactive + below safety + no primary
  { material_code: 'N1-CA01', material_name: 'Cacao bột',               category: 'NL_Chinh', unit_display: 'Kilogram', current_stock_qty: 0,      safety_stock: 100,   primary_supplier_name: null,                               status: 'Inactive' },
  // Phu_Gia ─ Normal
  { material_code: 'N2-PG01', material_name: 'Chất ổn định E407',      category: 'Phu_Gia',  unit_display: 'Kilogram', current_stock_qty: 45,     safety_stock: 20,    primary_supplier_name: 'Công ty Phụ gia TP Sài Gòn',      status: 'Active' },
  // Phu_Gia ─ Below safety
  { material_code: 'N2-PG02', material_name: 'Hương liệu vanilla',      category: 'Phu_Gia',  unit_display: 'Lít',      current_stock_qty: 8,      safety_stock: 10,    primary_supplier_name: 'Công ty Phụ gia TP Sài Gòn',      status: 'Active' },
  // Phu_Gia ─ Normal
  { material_code: 'N2-VT01', material_name: 'Vitamin D3 premix',       category: 'Phu_Gia',  unit_display: 'Kilogram', current_stock_qty: 12,     safety_stock: 5,     primary_supplier_name: 'Công ty Phụ gia TP Sài Gòn',      status: 'Active' },
  // Bao_Bi ─ Normal (large numbers)
  { material_code: 'N3-BD02', material_name: 'Bịch sữa 110ml',          category: 'Bao_Bi',   unit_display: 'Cái',      current_stock_qty: 125000, safety_stock: 50000, primary_supplier_name: 'Công ty CP Bao bì Đại Việt',      status: 'Active' },
  // Bao_Bi ─ No primary
  { material_code: 'N3-MCTB', material_name: 'Màng co thân bịch',       category: 'Bao_Bi',   unit_display: 'Cuộn',     current_stock_qty: 180,    safety_stock: 100,   primary_supplier_name: null,                               status: 'Active' },
  // Bao_Bi ─ Below safety
  { material_code: 'N3-OH01', material_name: 'Ống hút giấy',             category: 'Bao_Bi',   unit_display: 'Cái',      current_stock_qty: 15000,  safety_stock: 30000, primary_supplier_name: 'Công ty TNHH Ống hút Xanh',       status: 'Active' },
  // Bao_Bi ─ Normal
  { material_code: 'N3-TG01', material_name: 'Thùng giấy carton',        category: 'Bao_Bi',   unit_display: 'Cái',      current_stock_qty: 12000,  safety_stock: 5000,  primary_supplier_name: 'Công ty CP Bao bì Đại Việt',      status: 'Active' },
];

// ─── Full detail mock (N1-SB11 as default detail) ────────────────────
export const MOCK_MATERIAL_DETAIL: MaterialDto = {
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

// ─── Material–Supplier links ──────────────────────────────────────────
export const MOCK_MATERIAL_SUPPLIERS: Record<string, MaterialSupplierDto[]> = {
  'N1-SB11': [
    { id: 'ms-001', supplier_code: 'NCC01', supplier_name: 'Công ty TNHH Nguyên liệu ABC',   unit_price: 45000, lead_time_note: '7-10 ngày',  is_primary: true,  status: 'Active' },
    { id: 'ms-002', supplier_code: 'NCC03', supplier_name: 'Công ty Phụ gia TP Sài Gòn',     unit_price: 47500, lead_time_note: '14 ngày',     is_primary: false, status: 'Active' },
  ],
  'N1-SB12': [
    { id: 'ms-003', supplier_code: 'NCC01', supplier_name: 'Công ty TNHH Nguyên liệu ABC',   unit_price: 38000, lead_time_note: '7-10 ngày',  is_primary: true,  status: 'Active' },
  ],
  'N1-DU01': [],
  'N1-DU02': [
    { id: 'ms-006', supplier_code: 'NCC01', supplier_name: 'Công ty TNHH Nguyên liệu ABC',   unit_price: 18000, lead_time_note: '3-5 ngày',   is_primary: true,  status: 'Active' },
  ],
  'N2-PG01': [
    { id: 'ms-004', supplier_code: 'NCC03', supplier_name: 'Công ty Phụ gia TP Sài Gòn',     unit_price: 95000, lead_time_note: '5-7 ngày',   is_primary: true,  status: 'Active' },
  ],
  'N2-PG02': [
    { id: 'ms-007', supplier_code: 'NCC03', supplier_name: 'Công ty Phụ gia TP Sài Gòn',     unit_price: 350000, lead_time_note: '10 ngày',   is_primary: true,  status: 'Active' },
  ],
  'N3-BD02': [
    { id: 'ms-005', supplier_code: 'NCC02', supplier_name: 'Công ty CP Bao bì Đại Việt',     unit_price: 850,   lead_time_note: '14-21 ngày', is_primary: true,  status: 'Active' },
  ],
  'N3-OH01': [
    { id: 'ms-008', supplier_code: 'NCC04', supplier_name: 'Công ty TNHH Ống hút Xanh',       unit_price: 120,   lead_time_note: '7 ngày',     is_primary: true,  status: 'Active' },
  ],
  'N3-TG01': [
    { id: 'ms-009', supplier_code: 'NCC02', supplier_name: 'Công ty CP Bao bì Đại Việt',     unit_price: 15000, lead_time_note: '10-14 ngày', is_primary: true,  status: 'Active' },
  ],
};
