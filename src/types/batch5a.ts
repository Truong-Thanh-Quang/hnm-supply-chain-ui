// src/types/batch5a.ts — Batch 5a: Material Demand (Tính nhu cầu NVL)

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
