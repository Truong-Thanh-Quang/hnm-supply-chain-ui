// src/mocks/material-demand.ts — Batch 5a sample data

import type { MaterialDemandResult, DemandByMaterialRow } from '@/types/batch5a';

// ─── Tab 1 rows (pre-computed, N1-DU01 excluded — no NCC) ───────────────────

const R_SB11: DemandByMaterialRow = {
  material_code: 'N1-SB11', material_name: 'Sữa bột nguyên kem', category: 'NL_Chinh', unit_display: 'kg',
  material_demand: 2424.0, current_stock_qty: 1250, safety_stock: 500, stock_at_supplier: 3000, stock_in_transit: 200,
  available_stock: 950, material_to_purchase: 1474.0, packaging_spec: 'Bao 25kg',
  ncc_chain: 'NCC01', price_chain: '45.000', lead_time_chain: '7-10 ngày',
};

const R_SB12: DemandByMaterialRow = {
  material_code: 'N1-SB12', material_name: 'Sữa bột gầy', category: 'NL_Chinh', unit_display: 'kg',
  material_demand: 757.5, current_stock_qty: 250, safety_stock: 300, stock_at_supplier: null, stock_in_transit: 0,
  available_stock: -50, material_to_purchase: 807.5, packaging_spec: 'Bao 25kg',
  ncc_chain: 'NCC01', price_chain: '42.000', lead_time_chain: '7-10 ngày',
};

const R_DU02: DemandByMaterialRow = {
  material_code: 'N1-DU02', material_name: 'Đường kính trắng', category: 'NL_Chinh', unit_display: 'kg',
  material_demand: 1666.5, current_stock_qty: null, safety_stock: 800, stock_at_supplier: null, stock_in_transit: null,
  available_stock: -800, material_to_purchase: 2466.5, packaging_spec: null,
  ncc_chain: 'NCC01', price_chain: '22.000', lead_time_chain: '5 ngày',
};

const R_PG01: DemandByMaterialRow = {
  material_code: 'N2-PG01', material_name: 'Chất ổn định E407', category: 'Phu_Gia', unit_display: 'kg',
  material_demand: 75.75, current_stock_qty: 45, safety_stock: 20, stock_at_supplier: null, stock_in_transit: 0,
  available_stock: 25, material_to_purchase: 50.75, packaging_spec: 'Bao 5kg',
  ncc_chain: 'NCC03', price_chain: '120.000', lead_time_chain: '14 ngày',
};

const R_PG02: DemandByMaterialRow = {
  material_code: 'N2-PG02', material_name: 'Hương liệu vanilla', category: 'Phu_Gia', unit_display: 'Lít',
  material_demand: 22.5, current_stock_qty: 8, safety_stock: 10, stock_at_supplier: null, stock_in_transit: 0,
  available_stock: -2, material_to_purchase: 24.5, packaging_spec: 'Chai 1L',
  ncc_chain: 'NCC03', price_chain: '350.000', lead_time_chain: '14 ngày',
};

const R_BD02: DemandByMaterialRow = {
  material_code: 'N3-BD02', material_name: 'Bịch sữa 110ml', category: 'Bao_Bi', unit_display: 'Cái',
  material_demand: 218184, current_stock_qty: 125000, safety_stock: 50000, stock_at_supplier: null, stock_in_transit: 0,
  available_stock: 75000, material_to_purchase: 143184, packaging_spec: 'Thùng 1000 cái',
  ncc_chain: 'NCC02', price_chain: '85', lead_time_chain: '3-5 ngày',
};

const R_MCTB: DemandByMaterialRow = {
  material_code: 'N3-MCTB', material_name: 'Màng co thân bịch', category: 'Bao_Bi', unit_display: 'Cuộn',
  material_demand: 4564, current_stock_qty: 180, safety_stock: 100, stock_at_supplier: null, stock_in_transit: 0,
  available_stock: 80, material_to_purchase: 4484, packaging_spec: null,
  ncc_chain: 'NCC02', price_chain: '250.000', lead_time_chain: '3-5 ngày',
};

const R_OH01: DemandByMaterialRow = {
  material_code: 'N3-OH01', material_name: 'Ống hút giấy', category: 'Bao_Bi', unit_display: 'Cái',
  material_demand: 218184, current_stock_qty: 15000, safety_stock: 30000, stock_at_supplier: null, stock_in_transit: 0,
  available_stock: -15000, material_to_purchase: 233184, packaging_spec: 'Thùng 5000 cái',
  ncc_chain: 'NCC04', price_chain: '15', lead_time_chain: '7 ngày',
};

const R_TG01: DemandByMaterialRow = {
  material_code: 'N3-TG01', material_name: 'Thùng giấy carton', category: 'Bao_Bi', unit_display: 'Cái',
  material_demand: 4546, current_stock_qty: 12000, safety_stock: 5000, stock_at_supplier: null, stock_in_transit: 0,
  available_stock: 7000, material_to_purchase: 0, packaging_spec: 'Kiện 50 cái',
  ncc_chain: 'NCC02', price_chain: '12.000', lead_time_chain: '3-5 ngày',
};

// ─── Mock result for PLAN-2026-W15 ──────────────────────────────────────────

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

  tab1_rows: [R_SB11, R_SB12, R_DU02, R_PG01, R_PG02, R_BD02, R_MCTB, R_OH01, R_TG01],

  tab2_groups: [
    {
      ncc_chain: 'NCC01',
      ncc_display: 'Công ty TNHH Nguyên liệu ABC',
      subtotal_purchase: 4748.0,
      materials: [R_SB11, R_SB12, R_DU02],
    },
    {
      ncc_chain: 'NCC02',
      ncc_display: 'Công ty CP Bao bì Đại Việt',
      subtotal_purchase: 147668,
      materials: [R_BD02, R_MCTB, R_TG01],
    },
    {
      ncc_chain: 'NCC03',
      ncc_display: 'Công ty Phụ gia TP Sài Gòn',
      subtotal_purchase: 75.25,
      materials: [R_PG01, R_PG02],
    },
    {
      ncc_chain: 'NCC04',
      ncc_display: 'Công ty TNHH Ống hút Xanh',
      subtotal_purchase: 233184,
      materials: [R_OH01],
    },
  ],
};
