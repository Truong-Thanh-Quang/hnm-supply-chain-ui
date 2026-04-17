import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageHeader } from '@/components/shared/PageHeader';
import { FilterToolbar } from '@/components/shared/FilterToolbar';
import { DataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { GlowStatusBadge } from '@/components/shared/GlowStatusBadge';
import { CodeBadge } from '@/components/shared/CodeBadge';
import { CountBadge } from '@/components/shared/CountBadge';
import { StateDisplay } from '@/components/shared/StateDisplay';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { MOCK_MONTH_LIST } from '@/mocks/production-plans';
import { ROUTES } from '@/lib/routes';
import type { ProductionPlanMonthListItemDto } from '@/types/batch4';

const STATUS_LABELS: Record<string, string> = {
  Draft: 'Nháp',
  Active: 'Hoạt động',
  Closed: 'Đã đóng',
};

const STATUS_BADGE: Record<string, 'draft' | 'active' | 'closed'> = {
  Draft: 'draft',
  Active: 'active',
  Closed: 'closed',
};

export function ProductionPlanMonthListPage() {
  const navigate = useNavigate();
  const [yearFilter, setYearFilter] = useState('2026');
  const [statusFilter, setStatusFilter] = useState('');

  const filtered = [...MOCK_MONTH_LIST]
    .filter((p) => !yearFilter || p.year.toString() === yearFilter)
    .filter((p) => !statusFilter || p.status === statusFilter)
    .sort((a, b) => b.year !== a.year ? b.year - a.year : b.month - a.month);

  const columns: DataTableColumn<ProductionPlanMonthListItemDto>[] = [
    {
      key: 'month_plan_code',
      header: 'Mã KH',
      width: 150,
      render: (row) => <CodeBadge code={row.month_plan_code} />,
    },
    {
      key: 'month',
      header: 'Tháng',
      width: 120,
      render: (row) => `Tháng ${row.month}/${row.year}`,
    },
    {
      key: 'total_sku_count',
      header: 'Số SKU',
      width: 100,
      align: 'center',
      render: (row) => <CountBadge count={row.total_sku_count} unit="SKU" />,
    },
    {
      key: 'total_quantity',
      header: 'Sản lượng (tấn)',
      width: 140,
      align: 'right',
      render: (row) =>
        row.total_quantity.toLocaleString('vi-VN', {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        }),
    },
    {
      key: 'week_count',
      header: 'Số tuần',
      width: 100,
      align: 'center',
      render: (row) => <CountBadge count={row.week_count} unit="tuần" />,
    },
    {
      key: 'status',
      header: 'Trạng thái',
      width: 140,
      render: (row) => (
        <GlowStatusBadge
          variant={STATUS_BADGE[row.status] ?? 'draft'}
          label={STATUS_LABELS[row.status] ?? row.status}
        />
      ),
    },
  ];


  return (
    <div className="flex flex-col gap-6">
      <Breadcrumb
        items={[
          { label: 'Trang chủ', href: '/' },
          { label: 'KH Tháng' },
        ]}
      />

      <PageHeader
        title="KH sản xuất tháng"
        subtitle="Kế hoạch sản xuất theo tháng — nền tảng cho KH Tuần"
        actions={
          <Button variant="primary" onClick={() => navigate(ROUTES.planMonthNew)}>
            + Tạo KH Tháng
          </Button>
        }
      />

      <FilterToolbar
        filters={
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <span
                className="text-xs font-bold uppercase"
                style={{
                  color: 'var(--on-surface-muted)',
                  fontFamily: 'var(--font-body)',
                  letterSpacing: '0.04em',
                }}
              >
                Năm
              </span>
              <Select
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                options={[
                  { value: '2024', label: '2024' },
                  { value: '2025', label: '2025' },
                  { value: '2026', label: '2026' },
                ]}
                style={{ minWidth: 100 }}
              />
            </div>
            <div className="flex items-center gap-2">
              <span
                className="text-xs font-bold uppercase"
                style={{
                  color: 'var(--on-surface-muted)',
                  fontFamily: 'var(--font-body)',
                  letterSpacing: '0.04em',
                }}
              >
                Trạng thái
              </span>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                options={[
                  { value: '', label: 'Tất cả' },
                  { value: 'Draft', label: 'Nháp' },
                  { value: 'Active', label: 'Hoạt động' },
                  { value: 'Closed', label: 'Đã đóng' },
                ]}
                style={{ minWidth: 140 }}
              />
            </div>
          </div>
        }
      />

      <div className="flex items-center justify-between gap-3 -mt-1 px-1">
        <CountBadge count={filtered.length} unit="KH tháng" />
        <span
          className="text-xs italic"
          style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}
        >
          KH Tháng Active mới được phép tạo KH Tuần phụ thuộc.
        </span>
      </div>

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(row) => row.month_plan_code}
        onRowClick={(row) => navigate(`/plans/months/${row.month_plan_code}`)}
        empty={
          <StateDisplay
            kind="empty"
            title="Không có KH Tháng"
            description="Thay đổi bộ lọc hoặc tạo KH Tháng mới."
          />
        }
      />
    </div>
  );
}
