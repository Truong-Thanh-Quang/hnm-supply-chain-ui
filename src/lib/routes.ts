export const ROUTES = {
  // DỮ LIỆU NỀN
  merchants: '/merchants',
  uoms: '/uoms',
  suppliers: '/suppliers',
  supplierNew: '/suppliers/new',
  supplierEdit: '/suppliers/:code/edit',
  supplierDetail: '/suppliers/:code',
  volumes: '/volumes',
  productLines: '/product-lines',
  materials: '/materials',
  materialNew: '/materials/new',
  materialDetail: '/materials/:code',
  formulas: '/formulas',
  formulaNew: '/formulas/new',
  formulaDetail: '/formulas/:code',
  skus: '/skus',
  skuNew: '/skus/new',
  skuDetail: '/skus/:code',
  boms: '/boms',
  bomNew: '/boms/new',
  bomDetail: '/boms/:code',

  // KH SẢN XUẤT
  plansMonths: '/plans/months',
  planMonthNew: '/plans/months/new',
  planMonthDetail: '/plans/months/:code',
  plansWeeks: '/plans/weeks',
  planWeekNew: '/plans/weeks/new',
  planWeekImport: '/plans/weeks/import',
  planWeekDetail: '/plans/weeks/:code',

  // NHU CẦU NVL
  materialDemand: '/material-demand',
  migration: '/migration',

  // BÁO CÁO
  dashboard: '/reports/dashboard',
  reportsFormulaOverview: '/reports/formula-overview',
  reportsProductionPlan: '/reports/production-plan',
  reportsPlan: '/reports/plan',

  // HỆ THỐNG
  audit: '/audit',
  systemConfig: '/system/config',
  systemSyncLogs: '/system/sync-logs',

  // Auth / errors
  login: '/login',
  forbidden: '/403',
  notFound: '/404',
  serverError: '/500',

  // Root
  home: '/',
} as const;

export type RouteKey = keyof typeof ROUTES;

export const DEFAULT_ROUTE = ROUTES.merchants;
