import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageHeader } from '@/components/shared/PageHeader';
import { ImportWizard } from '@/components/shared/ImportWizard';
import { ROUTES } from '@/lib/routes';

export function ProductionPlanWeekImportPage() {
  return (
    <div className="flex flex-col gap-6">
      <Breadcrumb
        items={[
          { label: 'Trang chủ', href: '/' },
          { label: 'KH Tuần', href: ROUTES.plansWeeks },
          { label: 'Import từ CSV' },
        ]}
      />

      <PageHeader title="Import KH Tuần từ CSV" />

      <ImportWizard />
    </div>
  );
}
