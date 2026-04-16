// src/mocks/production-plans.ts — Batch 4 sample data

import type {
  ProductionPlanMonthListItemDto,
  ProductionPlanMonthDto,
  ProductionPlanWeekListItemDto,
  ProductionPlanWeekDto,
} from '@/types/batch4';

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

// ═══ MONTH DETAIL (May 2026 — Draft) ═══

export const MOCK_MONTH_MAY: ProductionPlanMonthDto = {
  month_plan_code: 'PLAN-2026-05',
  year: 2026,
  month: 5,
  status: 'Draft',
  total_quantity: 95.0,
  total_sku_count: 6,
  created_by: 'planner@hnm.vn',
  created_at: '2026-04-20T09:00:00Z',
  lines: [
    { month_plan_code: 'PLAN-2026-05', sku_code: 'AVTV66102BUG33', sku_display: 'AVT V66102 B U G33', product_name: 'Sữa tiệt trùng AVT hương dâu', merchant_name: 'AVT', quantity: 18.0 },
    { month_plan_code: 'PLAN-2026-05', sku_code: 'HNMD00402BUG33', sku_display: 'HNM D004 02 B U G33', product_name: 'Sữa tiệt trùng HNM socola', merchant_name: 'Hanoimilk', quantity: 22.0 },
    { month_plan_code: 'PLAN-2026-05', sku_code: 'MDBC00301DYG44', sku_display: 'MDB C003 01 D Y G44', product_name: 'Sữa chua MDB dâu', merchant_name: 'Meadow', quantity: 16.0 },
    { month_plan_code: 'PLAN-2026-05', sku_code: 'NTTC00101BUN11', sku_display: 'NTT C001 01 B U N11', product_name: 'Sữa UHT Nutifood', merchant_name: 'Nutifood', quantity: 14.0 },
    { month_plan_code: 'PLAN-2026-05', sku_code: 'BLTB00101BUB01', sku_display: 'BLT B001 01 B U B01', product_name: 'Sữa UHT Bellat', merchant_name: 'Bellat', quantity: 12.0 },
    { month_plan_code: 'PLAN-2026-05', sku_code: 'FDMD00101BUG33', sku_display: 'FDM D001 01 B U G33', product_name: 'Sữa UHT FD Milk', merchant_name: 'FD Milk', quantity: 13.0 },
  ],
  linked_weeks: [],
};

// ═══ MONTH DETAIL (March 2026 — Closed) ═══

export const MOCK_MONTH_MARCH: ProductionPlanMonthDto = {
  month_plan_code: 'PLAN-2026-03',
  year: 2026,
  month: 3,
  status: 'Closed',
  total_quantity: 148.2,
  total_sku_count: 10,
  created_by: 'manager@hnm.vn',
  created_at: '2026-02-22T10:00:00Z',
  lines: [
    { month_plan_code: 'PLAN-2026-03', sku_code: 'AVTV66102BUG33', sku_display: 'AVT V66102 B U G33', product_name: 'Sữa tiệt trùng AVT hương dâu', merchant_name: 'AVT', quantity: 24.0 },
    { month_plan_code: 'PLAN-2026-03', sku_code: 'HNMD00402BUG33', sku_display: 'HNM D004 02 B U G33', product_name: 'Sữa tiệt trùng HNM socola', merchant_name: 'Hanoimilk', quantity: 30.0 },
    { month_plan_code: 'PLAN-2026-03', sku_code: 'MDBC00301DYG44', sku_display: 'MDB C003 01 D Y G44', product_name: 'Sữa chua MDB dâu', merchant_name: 'Meadow', quantity: 20.0 },
    { month_plan_code: 'PLAN-2026-03', sku_code: 'NTTC00101BUN11', sku_display: 'NTT C001 01 B U N11', product_name: 'Sữa UHT Nutifood', merchant_name: 'Nutifood', quantity: 18.0 },
    { month_plan_code: 'PLAN-2026-03', sku_code: 'BLTB00101BUB01', sku_display: 'BLT B001 01 B U B01', product_name: 'Sữa UHT Bellat', merchant_name: 'Bellat', quantity: 15.0 },
    { month_plan_code: 'PLAN-2026-03', sku_code: 'FDMD00101BUG33', sku_display: 'FDM D001 01 B U G33', product_name: 'Sữa UHT FD Milk', merchant_name: 'FD Milk', quantity: 12.0 },
    { month_plan_code: 'PLAN-2026-03', sku_code: 'HNMD00501DPG55', sku_display: 'HNM D005 01 D P G55', product_name: 'Sữa thanh trùng HNM', merchant_name: 'Hanoimilk', quantity: 10.2 },
    { month_plan_code: 'PLAN-2026-03', sku_code: 'HNMN00101JYG44', sku_display: 'HNM N001 01 J Y G44', product_name: 'Sữa chua ăn HNM 70g', merchant_name: 'Hanoimilk', quantity: 8.0 },
    { month_plan_code: 'PLAN-2026-03', sku_code: 'AVTS00101BUG33', sku_display: 'AVT S001 01 B U G33', product_name: 'Sữa đặc có đường AVT', merchant_name: 'AVT', quantity: 6.0 },
    { month_plan_code: 'PLAN-2026-03', sku_code: 'MDBF00201DYG44', sku_display: 'MDB F002 01 D Y G44', product_name: 'Sữa tươi tiệt trùng MDB', merchant_name: 'Meadow', quantity: 5.0 },
  ],
  linked_weeks: [
    { plan_code: 'PLAN-2026-W09', week_number: 9, status: 'Completed', total_quantity: 30.0 },
    { plan_code: 'PLAN-2026-W10', week_number: 10, status: 'Completed', total_quantity: 29.5 },
    { plan_code: 'PLAN-2026-W11', week_number: 11, status: 'Completed', total_quantity: 31.0 },
    { plan_code: 'PLAN-2026-W12', week_number: 12, status: 'Completed', total_quantity: 27.5 },
    { plan_code: 'PLAN-2026-W13', week_number: 13, status: 'Completed', total_quantity: 30.2 },
  ],
};

// ═══ MONTH DETAIL (February 2026 — Closed) ═══

export const MOCK_MONTH_FEB: ProductionPlanMonthDto = {
  month_plan_code: 'PLAN-2026-02',
  year: 2026,
  month: 2,
  status: 'Closed',
  total_quantity: 132.0,
  total_sku_count: 9,
  created_by: 'manager@hnm.vn',
  created_at: '2026-01-22T10:00:00Z',
  lines: [
    { month_plan_code: 'PLAN-2026-02', sku_code: 'AVTV66102BUG33', sku_display: 'AVT V66102 B U G33', product_name: 'Sữa tiệt trùng AVT hương dâu', merchant_name: 'AVT', quantity: 22.0 },
    { month_plan_code: 'PLAN-2026-02', sku_code: 'HNMD00402BUG33', sku_display: 'HNM D004 02 B U G33', product_name: 'Sữa tiệt trùng HNM socola', merchant_name: 'Hanoimilk', quantity: 28.0 },
    { month_plan_code: 'PLAN-2026-02', sku_code: 'MDBC00301DYG44', sku_display: 'MDB C003 01 D Y G44', product_name: 'Sữa chua MDB dâu', merchant_name: 'Meadow', quantity: 18.0 },
    { month_plan_code: 'PLAN-2026-02', sku_code: 'NTTC00101BUN11', sku_display: 'NTT C001 01 B U N11', product_name: 'Sữa UHT Nutifood', merchant_name: 'Nutifood', quantity: 16.0 },
    { month_plan_code: 'PLAN-2026-02', sku_code: 'BLTB00101BUB01', sku_display: 'BLT B001 01 B U B01', product_name: 'Sữa UHT Bellat', merchant_name: 'Bellat', quantity: 14.0 },
    { month_plan_code: 'PLAN-2026-02', sku_code: 'FDMD00101BUG33', sku_display: 'FDM D001 01 B U G33', product_name: 'Sữa UHT FD Milk', merchant_name: 'FD Milk', quantity: 11.0 },
    { month_plan_code: 'PLAN-2026-02', sku_code: 'HNMD00501DPG55', sku_display: 'HNM D005 01 D P G55', product_name: 'Sữa thanh trùng HNM', merchant_name: 'Hanoimilk', quantity: 10.0 },
    { month_plan_code: 'PLAN-2026-02', sku_code: 'HNMN00101JYG44', sku_display: 'HNM N001 01 J Y G44', product_name: 'Sữa chua ăn HNM 70g', merchant_name: 'Hanoimilk', quantity: 8.0 },
    { month_plan_code: 'PLAN-2026-02', sku_code: 'AVTS00101BUG33', sku_display: 'AVT S001 01 B U G33', product_name: 'Sữa đặc có đường AVT', merchant_name: 'AVT', quantity: 5.0 },
  ],
  linked_weeks: [
    { plan_code: 'PLAN-2026-W05', week_number: 5, status: 'Completed', total_quantity: 32.0 },
    { plan_code: 'PLAN-2026-W06', week_number: 6, status: 'Completed', total_quantity: 33.0 },
    { plan_code: 'PLAN-2026-W07', week_number: 7, status: 'Completed', total_quantity: 34.0 },
    { plan_code: 'PLAN-2026-W08', week_number: 8, status: 'Completed', total_quantity: 33.0 },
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

// ═══ WEEK DETAIL (W14 — Completed) ═══

export const MOCK_WEEK_W14: ProductionPlanWeekDto = {
  plan_code: 'PLAN-2026-W14',
  week_code: '2026-W14',
  month_plan_code: 'PLAN-2026-04',
  year: 2026,
  week_number: 14,
  status: 'Completed',
  note: null,
  total_sku_lines: 6,
  variance_vs_month: 3.8,
  created_by: 'planner@hnm.vn',
  created_at: '2026-03-31T08:00:00Z',
  activated_by: 'manager@hnm.vn',
  activated_at: '2026-04-01T09:00:00Z',
  lines: [
    { plan_code: 'PLAN-2026-W14', sku_code: 'AVTV66102BUG33', sku_display: 'AVT V66102 B U G33', product_name: 'Sữa tiệt trùng AVT hương dâu', merchant_name: 'AVT', quantity: 5.5, month_quantity: 20.0 },
    { plan_code: 'PLAN-2026-W14', sku_code: 'HNMD00402BUG33', sku_display: 'HNM D004 02 B U G33', product_name: 'Sữa tiệt trùng HNM socola', merchant_name: 'Hanoimilk', quantity: 6.5, month_quantity: 25.0 },
    { plan_code: 'PLAN-2026-W14', sku_code: 'MDBC00301DYG44', sku_display: 'MDB C003 01 D Y G44', product_name: 'Sữa chua MDB dâu', merchant_name: 'Meadow', quantity: 5.5, month_quantity: 18.5 },
    { plan_code: 'PLAN-2026-W14', sku_code: 'NTTC00101BUN11', sku_display: 'NTT C001 01 B U N11', product_name: 'Sữa UHT Nutifood', merchant_name: 'Nutifood', quantity: 5.0, month_quantity: 15.0 },
    { plan_code: 'PLAN-2026-W14', sku_code: 'BLTB00101BUB01', sku_display: 'BLT B001 01 B U B01', product_name: 'Sữa UHT Bellat', merchant_name: 'Bellat', quantity: 5.5, month_quantity: 12.0 },
    { plan_code: 'PLAN-2026-W14', sku_code: 'FDMD00101BUG33', sku_display: 'FDM D001 01 B U G33', product_name: 'Sữa UHT FD Milk', merchant_name: 'FD Milk', quantity: 4.5, month_quantity: 10.0 },
  ],
};

// ═══ WEEK DETAIL (W16 — Draft) ═══

export const MOCK_WEEK_W16: ProductionPlanWeekDto = {
  plan_code: 'PLAN-2026-W16',
  week_code: '2026-W16',
  month_plan_code: 'PLAN-2026-04',
  year: 2026,
  week_number: 16,
  status: 'Draft',
  note: null,
  total_sku_lines: 5,
  variance_vs_month: -10.5,
  created_by: 'planner@hnm.vn',
  created_at: '2026-04-12T08:00:00Z',
  lines: [
    { plan_code: 'PLAN-2026-W16', sku_code: 'AVTV66102BUG33', sku_display: 'AVT V66102 B U G33', product_name: 'Sữa tiệt trùng AVT hương dâu', merchant_name: 'AVT', quantity: 5.0, month_quantity: 20.0 },
    { plan_code: 'PLAN-2026-W16', sku_code: 'HNMD00402BUG33', sku_display: 'HNM D004 02 B U G33', product_name: 'Sữa tiệt trùng HNM socola', merchant_name: 'Hanoimilk', quantity: 5.5, month_quantity: 25.0 },
    { plan_code: 'PLAN-2026-W16', sku_code: 'MDBC00301DYG44', sku_display: 'MDB C003 01 D Y G44', product_name: 'Sữa chua MDB dâu', merchant_name: 'Meadow', quantity: 5.0, month_quantity: 18.5 },
    { plan_code: 'PLAN-2026-W16', sku_code: 'NTTC00101BUN11', sku_display: 'NTT C001 01 B U N11', product_name: 'Sữa UHT Nutifood', merchant_name: 'Nutifood', quantity: 6.5, month_quantity: 15.0 },
    { plan_code: 'PLAN-2026-W16', sku_code: 'HNMD00501DPG55', sku_display: 'HNM D005 01 D P G55', product_name: 'Sữa thanh trùng HNM', merchant_name: 'Hanoimilk', quantity: 6.0, month_quantity: 15.0 },
  ],
};

// ═══ WEEK DETAIL (W17 — Draft) ═══

export const MOCK_WEEK_W17: ProductionPlanWeekDto = {
  plan_code: 'PLAN-2026-W17',
  week_code: '2026-W17',
  month_plan_code: 'PLAN-2026-04',
  year: 2026,
  week_number: 17,
  status: 'Draft',
  note: 'Dự phòng tăng theo đơn hàng cuối tháng',
  total_sku_lines: 7,
  variance_vs_month: 12.0,
  created_by: 'planner@hnm.vn',
  created_at: '2026-04-14T10:00:00Z',
  lines: [
    { plan_code: 'PLAN-2026-W17', sku_code: 'AVTV66102BUG33', sku_display: 'AVT V66102 B U G33', product_name: 'Sữa tiệt trùng AVT hương dâu', merchant_name: 'AVT', quantity: 5.5, month_quantity: 20.0 },
    { plan_code: 'PLAN-2026-W17', sku_code: 'HNMD00402BUG33', sku_display: 'HNM D004 02 B U G33', product_name: 'Sữa tiệt trùng HNM socola', merchant_name: 'Hanoimilk', quantity: 7.0, month_quantity: 25.0 },
    { plan_code: 'PLAN-2026-W17', sku_code: 'MDBC00301DYG44', sku_display: 'MDB C003 01 D Y G44', product_name: 'Sữa chua MDB dâu', merchant_name: 'Meadow', quantity: 5.5, month_quantity: 18.5 },
    { plan_code: 'PLAN-2026-W17', sku_code: 'NTTC00101BUN11', sku_display: 'NTT C001 01 B U N11', product_name: 'Sữa UHT Nutifood', merchant_name: 'Nutifood', quantity: 4.5, month_quantity: 15.0 },
    { plan_code: 'PLAN-2026-W17', sku_code: 'BLTB00101BUB01', sku_display: 'BLT B001 01 B U B01', product_name: 'Sữa UHT Bellat', merchant_name: 'Bellat', quantity: 4.0, month_quantity: 12.0 },
    { plan_code: 'PLAN-2026-W17', sku_code: 'FDMD00101BUG33', sku_display: 'FDM D001 01 B U G33', product_name: 'Sữa UHT FD Milk', merchant_name: 'FD Milk', quantity: 4.5, month_quantity: 10.0 },
    { plan_code: 'PLAN-2026-W17', sku_code: 'HNMD00501DPG55', sku_display: 'HNM D005 01 D P G55', product_name: 'Sữa thanh trùng HNM', merchant_name: 'Hanoimilk', quantity: 4.0, month_quantity: 15.0 },
  ],
};

// ═══ WEEK DETAIL (W18 — Draft, không thuộc tháng) ═══

export const MOCK_WEEK_W18: ProductionPlanWeekDto = {
  plan_code: 'PLAN-2026-W18',
  week_code: '2026-W18',
  month_plan_code: null,
  year: 2026,
  week_number: 18,
  status: 'Draft',
  note: 'Tuần thử nghiệm — chưa liên kết KH Tháng',
  total_sku_lines: 3,
  variance_vs_month: null,
  created_by: 'planner@hnm.vn',
  created_at: '2026-04-16T14:00:00Z',
  lines: [
    { plan_code: 'PLAN-2026-W18', sku_code: 'AVTV66102BUG33', sku_display: 'AVT V66102 B U G33', product_name: 'Sữa tiệt trùng AVT hương dâu', merchant_name: 'AVT', quantity: 5.0 },
    { plan_code: 'PLAN-2026-W18', sku_code: 'HNMD00402BUG33', sku_display: 'HNM D004 02 B U G33', product_name: 'Sữa tiệt trùng HNM socola', merchant_name: 'Hanoimilk', quantity: 6.0 },
    { plan_code: 'PLAN-2026-W18', sku_code: 'MDBC00301DYG44', sku_display: 'MDB C003 01 D Y G44', product_name: 'Sữa chua MDB dâu', merchant_name: 'Meadow', quantity: 4.0 },
  ],
};

// ═══ WEEK DETAIL (W13 — Completed, thuộc tháng 03) ═══

export const MOCK_WEEK_W13: ProductionPlanWeekDto = {
  plan_code: 'PLAN-2026-W13',
  week_code: '2026-W13',
  month_plan_code: 'PLAN-2026-03',
  year: 2026,
  week_number: 13,
  status: 'Completed',
  note: null,
  total_sku_lines: 8,
  variance_vs_month: 1.2,
  created_by: 'planner@hnm.vn',
  created_at: '2026-03-24T08:00:00Z',
  activated_by: 'manager@hnm.vn',
  activated_at: '2026-03-25T09:30:00Z',
  lines: [
    { plan_code: 'PLAN-2026-W13', sku_code: 'AVTV66102BUG33', sku_display: 'AVT V66102 B U G33', product_name: 'Sữa tiệt trùng AVT hương dâu', merchant_name: 'AVT', quantity: 6.0, month_quantity: 24.0 },
    { plan_code: 'PLAN-2026-W13', sku_code: 'HNMD00402BUG33', sku_display: 'HNM D004 02 B U G33', product_name: 'Sữa tiệt trùng HNM socola', merchant_name: 'Hanoimilk', quantity: 7.5, month_quantity: 30.0 },
    { plan_code: 'PLAN-2026-W13', sku_code: 'MDBC00301DYG44', sku_display: 'MDB C003 01 D Y G44', product_name: 'Sữa chua MDB dâu', merchant_name: 'Meadow', quantity: 5.0, month_quantity: 20.0 },
    { plan_code: 'PLAN-2026-W13', sku_code: 'NTTC00101BUN11', sku_display: 'NTT C001 01 B U N11', product_name: 'Sữa UHT Nutifood', merchant_name: 'Nutifood', quantity: 4.5, month_quantity: 18.0 },
    { plan_code: 'PLAN-2026-W13', sku_code: 'BLTB00101BUB01', sku_display: 'BLT B001 01 B U B01', product_name: 'Sữa UHT Bellat', merchant_name: 'Bellat', quantity: 4.0, month_quantity: 15.0 },
    { plan_code: 'PLAN-2026-W13', sku_code: 'FDMD00101BUG33', sku_display: 'FDM D001 01 B U G33', product_name: 'Sữa UHT FD Milk', merchant_name: 'FD Milk', quantity: 3.0, month_quantity: 12.0 },
    { plan_code: 'PLAN-2026-W13', sku_code: 'HNMD00501DPG55', sku_display: 'HNM D005 01 D P G55', product_name: 'Sữa thanh trùng HNM', merchant_name: 'Hanoimilk', quantity: 4.5, month_quantity: 10.2 },
    { plan_code: 'PLAN-2026-W13', sku_code: 'HNMN00101JYG44', sku_display: 'HNM N001 01 J Y G44', product_name: 'Sữa chua ăn HNM 70g', merchant_name: 'Hanoimilk', quantity: 3.5, month_quantity: 8.0 },
  ],
};
