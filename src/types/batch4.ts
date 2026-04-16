// src/types/batch4.ts — Batch 4: Production Plan (KH Tháng + KH Tuần)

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
