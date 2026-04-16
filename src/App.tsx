import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppShell } from '@/components/shared/AppShell';
import { ToastProvider } from '@/components/shared/ToastStack';
import { ROUTES } from '@/lib/routes';
import { LoginPage } from '@/pages/auth/LoginPage';
import { ForbiddenPage, NotFoundPage, ServerErrorPage } from '@/pages/auth/ErrorPage';

import { MerchantListPage } from '@/pages/master-data/merchant/MerchantListPage';
import { UomListPage } from '@/pages/master-data/uom/UomListPage';
import { VolumeListPage } from '@/pages/master-data/volume/VolumeListPage';
import { ProductLineListPage } from '@/pages/master-data/product-line/ProductLineListPage';
import { SupplierListPage } from '@/pages/master-data/supplier/SupplierListPage';
import { SupplierCreateEditPage } from '@/pages/master-data/supplier/SupplierCreateEditPage';
import { SupplierDetailPage } from '@/pages/master-data/supplier/SupplierDetailPage';

import { MaterialListPage } from '@/pages/master-data/material/MaterialListPage';
import { MaterialDetailPage } from '@/pages/master-data/material/MaterialDetailPage';
import { MaterialCreatePage } from '@/pages/master-data/material/MaterialCreatePage';

import { FormulaListPage } from '@/pages/master-data/formula/FormulaListPage';
import { FormulaDetailPage } from '@/pages/master-data/formula/FormulaDetailPage';
import { FormulaCreatePage } from '@/pages/master-data/formula/FormulaCreatePage';
import { SkuListPage } from '@/pages/master-data/sku/SkuListPage';
import { SkuDetailPage } from '@/pages/master-data/sku/SkuDetailPage';
import { SkuCreatePage } from '@/pages/master-data/sku/SkuCreatePage';
import { BomListPage } from '@/pages/master-data/bom/BomListPage';
import { BomDetailPage } from '@/pages/master-data/bom/BomDetailPage';
import { BomCreatePage } from '@/pages/master-data/bom/BomCreatePage';

import { ProductionPlanMonthListPage } from '@/pages/production-plan/ProductionPlanMonthListPage';
import { ProductionPlanMonthDetailPage } from '@/pages/production-plan/ProductionPlanMonthDetailPage';
import { ProductionPlanMonthCreatePage } from '@/pages/production-plan/ProductionPlanMonthCreatePage';
import { ProductionPlanWeekListPage } from '@/pages/production-plan/ProductionPlanWeekListPage';
import { ProductionPlanWeekDetailPage } from '@/pages/production-plan/ProductionPlanWeekDetailPage';
import { ProductionPlanWeekCreatePage } from '@/pages/production-plan/ProductionPlanWeekCreatePage';
import { ProductionPlanWeekImportPage } from '@/pages/production-plan/ProductionPlanWeekImportPage';

import { MaterialDemandPage } from '@/pages/material-demand/MaterialDemandPage';

import { MigrationImportWizardPage } from '@/pages/migration/MigrationImportWizardPage';

import { DashboardPage } from '@/pages/reports/DashboardPage';
import { ReportFormulaPage } from '@/pages/reports/ReportFormulaPage';
import { ReportPlanPage } from '@/pages/reports/ReportPlanPage';

import { AuditTrailListPage } from '@/pages/audit/AuditTrailListPage';
import { SystemConfigListPage } from '@/pages/system/SystemConfigListPage';
import { SyncLogListPage } from '@/pages/system/SyncLogListPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route path={ROUTES.login} element={<LoginPage />} />
            <Route path={ROUTES.forbidden} element={<ForbiddenPage />} />
            <Route path={ROUTES.notFound} element={<NotFoundPage />} />
            <Route path={ROUTES.serverError} element={<ServerErrorPage />} />

            <Route
              path="/*"
              element={
                <AppShell>
                  <Routes>
                    <Route path="/" element={<Navigate to={ROUTES.merchants} replace />} />

                    {/* Batch 1 — Reference Data */}
                    <Route path={ROUTES.merchants} element={<MerchantListPage />} />
                    <Route path={ROUTES.uoms} element={<UomListPage />} />
                    <Route path={ROUTES.volumes} element={<VolumeListPage />} />
                    <Route path={ROUTES.productLines} element={<ProductLineListPage />} />
                    <Route path={ROUTES.suppliers} element={<SupplierListPage />} />
                    <Route
                      path={ROUTES.supplierNew}
                      element={<SupplierCreateEditPage mode="create" />}
                    />
                    <Route
                      path={ROUTES.supplierEdit}
                      element={<SupplierCreateEditPage mode="edit" />}
                    />
                    <Route path={ROUTES.supplierDetail} element={<SupplierDetailPage />} />

                    {/* Batch 2 — Material CRUD */}
                    <Route path={ROUTES.materials} element={<MaterialListPage />} />
                    <Route path={ROUTES.materialNew} element={<MaterialCreatePage />} />
                    <Route path={ROUTES.materialDetail} element={<MaterialDetailPage />} />

                    {/* Batch 3 — Formula / SKU / BOM */}
                    <Route path={ROUTES.formulas} element={<FormulaListPage />} />
                    <Route path={ROUTES.formulaNew} element={<FormulaCreatePage />} />
                    <Route path={ROUTES.formulaDetail} element={<FormulaDetailPage />} />
                    <Route path="/formulas/:code/edit" element={<FormulaCreatePage />} />
                    <Route path={ROUTES.skus} element={<SkuListPage />} />
                    <Route path={ROUTES.skuNew} element={<SkuCreatePage />} />
                    <Route path={ROUTES.skuDetail} element={<SkuDetailPage />} />
                    <Route path={ROUTES.boms} element={<BomListPage />} />
                    <Route path={ROUTES.bomNew} element={<BomCreatePage />} />
                    <Route path={ROUTES.bomDetail} element={<BomDetailPage />} />

                    {/* Batch 4 — Production Plan */}
                    <Route path={ROUTES.plansMonths} element={<ProductionPlanMonthListPage />} />
                    <Route path={ROUTES.planMonthNew} element={<ProductionPlanMonthCreatePage />} />
                    <Route path={ROUTES.planMonthDetail} element={<ProductionPlanMonthDetailPage />} />
                    <Route path={ROUTES.plansWeeks} element={<ProductionPlanWeekListPage />} />
                    <Route path={ROUTES.planWeekImport} element={<ProductionPlanWeekImportPage />} />
                    <Route path={ROUTES.planWeekNew} element={<ProductionPlanWeekCreatePage />} />
                    <Route path={ROUTES.planWeekDetail} element={<ProductionPlanWeekDetailPage />} />

                    {/* Batch 5a — Material Demand */}
                    <Route path={ROUTES.materialDemand} element={<MaterialDemandPage />} />

                    {/* Batch 5b — Migration */}
                    <Route path={ROUTES.migration} element={<MigrationImportWizardPage />} />

                    {/* Batch 6 — Reports / Dashboard */}
                    <Route path={ROUTES.dashboard} element={<DashboardPage />} />
                    <Route path={ROUTES.reportsFormulaOverview} element={<ReportFormulaPage />} />
                    <Route path={ROUTES.reportsPlan} element={<ReportPlanPage />} />

                    {/* Batch 7 — Governance */}
                    <Route path={ROUTES.audit} element={<AuditTrailListPage />} />
                    <Route path={ROUTES.systemConfig} element={<SystemConfigListPage />} />
                    <Route path={ROUTES.systemSyncLogs} element={<SyncLogListPage />} />

                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </AppShell>
              }
            />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </QueryClientProvider>
  );
}
