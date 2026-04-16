import type { BomListItemDto, BomDto } from '@/types/batch3';

export const MOCK_BOM_LIST: BomListItemDto[] = [
  { bom_code: 'BOM-001', sku_code: 'AVTV66102BUG33', sku_display: 'AVT V66102 B U G33', product_name: 'Sữa tiệt trùng AVT hương dâu',   merchant_name: 'AVT',       status: 'Active', effective_date: '2025-03-01', line_count_a: 5, line_count_b: 3 },
  { bom_code: 'BOM-002', sku_code: 'MDBC00301DYG44', sku_display: 'MDB C003 01 D Y G44', product_name: 'Sữa chua MDB dâu',             merchant_name: 'Meadow',    status: 'Active', effective_date: '2025-03-15', line_count_a: 6, line_count_b: 4 },
  { bom_code: 'BOM-003', sku_code: 'HNMD00402BUG33', sku_display: 'HNM D004 02 B U G33', product_name: 'Sữa tiệt trùng HNM socola',   merchant_name: 'Hanoimilk', status: 'Active', effective_date: '2025-02-01', line_count_a: 5, line_count_b: 3 },
  { bom_code: 'BOM-004', sku_code: 'NTTC00101BUN11', sku_display: 'NTT C001 01 B U N11', product_name: 'Sữa UHT Nutifood',            merchant_name: 'Nutifood',  status: 'Draft',  effective_date: '2026-05-01', line_count_a: 5, line_count_b: 2 },
  { bom_code: 'BOM-005', sku_code: 'BLTB00101BUB01', sku_display: 'BLT B001 01 B U B01', product_name: 'Sữa UHT Bellat',              merchant_name: 'Bellat',    status: 'Active', effective_date: '2025-04-01', line_count_a: 5, line_count_b: 3 },
  { bom_code: 'BOM-006', sku_code: 'FDMD00101BUG33', sku_display: 'FDM D001 01 B U G33', product_name: 'Sữa UHT FD Milk',             merchant_name: 'FD Milk',   status: 'Active', effective_date: '2025-06-01', line_count_a: 5, line_count_b: 3 },
  { bom_code: 'BOM-007', sku_code: 'HNMA00101KUG33', sku_display: 'HNM A001 01 K U G33', product_name: 'Sữa UHT HNM 100g (cũ)',      merchant_name: 'Hanoimilk', status: 'Active', effective_date: '2024-01-01', line_count_a: 5, line_count_b: 2 },
];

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
    { bom_code: 'BOM-001', material_code: 'N1-SB11', material_name: 'Sữa bột nguyên kem', category: 'NL_Chinh', quantity: 80.0,  unit: 'kg',   unit_display: 'Kilogram', loss_rate: 0.01,  source: 'Formula_Inherited' },
    { bom_code: 'BOM-001', material_code: 'N1-SB12', material_name: 'Sữa bột gầy',         category: 'NL_Chinh', quantity: 25.0,  unit: 'kg',   unit_display: 'Kilogram', loss_rate: 0.01,  source: 'Formula_Inherited' },
    { bom_code: 'BOM-001', material_code: 'N1-DU01', material_name: 'Dầu thực vật',         category: 'NL_Chinh', quantity: 12.5,  unit: 'lit',  unit_display: 'Lít',      loss_rate: 0.005, source: 'Formula_Inherited' },
    { bom_code: 'BOM-001', material_code: 'N1-DU02', material_name: 'Đường kính trắng',     category: 'NL_Chinh', quantity: 55.0,  unit: 'kg',   unit_display: 'Kilogram', loss_rate: 0.01,  source: 'Formula_Inherited' },
    { bom_code: 'BOM-001', material_code: 'N2-PG01', material_name: 'Chất ổn định E407',   category: 'Phu_Gia',  quantity: 2.5,   unit: 'kg',   unit_display: 'Kilogram', loss_rate: 0.0,   source: 'Formula_Inherited' },
  ],
  section_b: [
    { bom_code: 'BOM-001', material_code: 'N3-BD02', material_name: 'Bịch sữa 110ml',   category: 'Bao_Bi', quantity: 9091, unit: 'cai',  unit_display: 'Cái',   loss_rate: 0.02, source: 'Manual' },
    { bom_code: 'BOM-001', material_code: 'N3-MCTB', material_name: 'Màng co thân bịch', category: 'Bao_Bi', quantity: 190,  unit: 'cuon', unit_display: 'Cuộn',  loss_rate: 0.01, source: 'Manual' },
    { bom_code: 'BOM-001', material_code: 'N3-OH01', material_name: 'Ống hút giấy',      category: 'Bao_Bi', quantity: 9091, unit: 'cai',  unit_display: 'Cái',   loss_rate: 0.03, source: 'Manual' },
  ],
};
