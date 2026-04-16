export interface DashboardMetrics {
  total_skus: number;
  active_skus: number;
  total_materials: number;
  low_stock_count: number;
  active_formulas: number;
  active_boms: number;
  plans_this_month: number;
  sync_success_rate: number;
}

export interface SkuByMerchantRow {
  merchant: string;
  count: number;
}

export interface MaterialByCategoryRow {
  category: 'NL_Chinh' | 'Phu_Gia' | 'Bao_Bi';
  label: string;
  count: number;
}

export interface LowStockMaterialRow {
  material_code: string;
  material_name: string;
  current: number;
  safety: number;
  gap: number;
}

export interface DashboardData {
  metrics: DashboardMetrics;
  sku_by_merchant: SkuByMerchantRow[];
  material_by_category: MaterialByCategoryRow[];
  low_stock_materials: LowStockMaterialRow[];
}

export const MOCK_DASHBOARD: DashboardData = {
  metrics: {
    total_skus: 361,
    active_skus: 348,
    total_materials: 87,
    low_stock_count: 5,
    active_formulas: 35,
    active_boms: 340,
    plans_this_month: 4,
    sync_success_rate: 98.5,
  },
  sku_by_merchant: [
    { merchant: 'HNM', count: 120 },
    { merchant: 'MDB', count: 65 },
    { merchant: 'AVT', count: 42 },
    { merchant: 'NTT', count: 38 },
    { merchant: 'BLT', count: 30 },
    { merchant: 'Others', count: 66 },
  ],
  material_by_category: [
    { category: 'NL_Chinh', label: 'NL chính', count: 25 },
    { category: 'Phu_Gia', label: 'Phụ gia', count: 18 },
    { category: 'Bao_Bi', label: 'Bao bì', count: 44 },
  ],
  low_stock_materials: [
    { material_code: 'N1-SB12', material_name: 'Sữa bột gầy', current: 250, safety: 300, gap: -50 },
    { material_code: 'N2-PG02', material_name: 'Hương liệu vanilla', current: 8, safety: 10, gap: -2 },
    { material_code: 'N3-OH01', material_name: 'Ống hút giấy', current: 15000, safety: 30000, gap: -15000 },
    { material_code: 'N1-CA01', material_name: 'Cacao bột', current: 0, safety: 100, gap: -100 },
    { material_code: 'N2-VT01', material_name: 'Vitamin D3 premix', current: 12, safety: 15, gap: -3 },
  ],
};
