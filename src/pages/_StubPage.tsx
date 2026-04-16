import type { ReactNode } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Breadcrumb, type BreadcrumbItem } from '@/components/shared/Breadcrumb';
import { StateDisplay } from '@/components/shared/StateDisplay';

export interface StubPageProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  note?: string;
  actions?: ReactNode;
}

export function StubPage({ title, subtitle, breadcrumbs, note, actions }: StubPageProps) {
  return (
    <div className="flex flex-col gap-4">
      {breadcrumbs && breadcrumbs.length > 0 && <Breadcrumb items={breadcrumbs} />}
      <PageHeader title={title} subtitle={subtitle} actions={actions} />
      <StateDisplay
        kind="empty"
        title="Màn hình chưa được build"
        description={note ?? 'Trang này sẽ được triển khai ở batch tương ứng. Foundation đã sẵn sàng.'}
      />
    </div>
  );
}
