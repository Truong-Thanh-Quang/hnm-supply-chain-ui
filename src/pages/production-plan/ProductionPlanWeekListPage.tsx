import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageHeader } from '@/components/shared/PageHeader';
import { FilterToolbar } from '@/components/shared/FilterToolbar';
import { DataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { GlowStatusBadge } from '@/components/shared/GlowStatusBadge';
import { CodeBadge } from '@/components/shared/CodeBadge';
import { CountBadge } from '@/components/shared/CountBadge';
import { VarianceBadge } from '@/components/shared/VarianceBadge';
import { StateDisplay } from '@/components/shared/StateDisplay';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { MOCK_WEEK_LIST } from '@/mocks/production-plans';
import { ROUTES } from '@/lib/routes';
import type { ProductionPlanWeekListItemDto } from '@/types/batch4';

const STATUS_LABELS: Record<string, string> = {
  Draft: 'Nháp',
  Active: 'Hoạt động',
  Completed: 'Hoàn thành',
  Cancelled: 'Đã huỷ',
};
const STATUS_BADGE: Record<string, 'draft' | 'active' | 'completed' | 'cancelled'> = {
  Draft: 'draft',
  Active: 'active',
  Completed: 'completed',
  Cancelled: 'cancelled',
};

export function ProductionPlanWeekListPage() {
  const navigate = useNavigate();
  const [monthFilter, setMonthFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  const filtered = MOCK_WEEK_LIST
    .filter((p) => !monthFilter || p.month_plan_code === monthFilter)
    .filter((p) => !statusFilter || p.status === statusFilter)
    .filter((p) => !search || p.plan_code.toLowerCase().includes(search.toLowerCase()) || p.week_code.toLowerCase().includes(search.toLowerCase()));

  const columns: DataTableColumn<ProductionPlanWeekListItemDto>[] = [
    {
      key: 'plan_code',
      header: 'Mã KH',
      width: 160,
      render: (row) => <CodeBadge code={row.plan_code} />,
    },
    {
      key: 'week_number',
      header: 'Tuần',
      width: 80,
      render: (row) => (
        <span style={{ fontFamily: 'var(--font-body)', fontSize: 13, fontWeight: 500 }}>
          W{row.week_number}
        </span>
      ),
    },
    {
      key: 'month_plan_code',
      header: 'KH Tháng',
      width: 160,
      render: (row) =>
        row.month_plan_code ? (
          <CodeBadge code={row.month_plan_code} />
        ) : (
          <span
            style={{
              color: 'var(--on-surface-muted)',
              fontSize: 13,
              fontFamily: 'var(--font-body)',
            }}
          >
            —
          </span>
        ),
    },
    {
      key: 'total_sku_lines',
      header: 'Số SKU',
      width: 100,
      align: 'center',
      render: (row) => <CountBadge count={row.total_sku_lines} unit="SKU" />,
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
      key: 'variance_vs_month',
      header: 'Variance',
      width: 110,
      render: (row) => <VarianceBadge value={row.variance_vs_month} />,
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
          { label: 'KH Tuần' },
        ]}
      />

      <PageHeader
        title="KH sản xuất tuần"
        subtitle="Kế hoạch tuần chi tiết — phân rã từ KH Tháng Active"
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <Button variant="primary" onClick={() => navigate(ROUTES.planWeekNew)}>
              + Tạo KH Tuần
            </Button>
            <Button variant="secondary" onClick={() => navigate(ROUTES.planWeekImport)}>
              Import CSV
            </Button>
          </div>
        }
      />

      <FilterToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Tìm theo mã tuần..."
        filters={
          <div className="flex items-center gap-3 flex-wrap">
            <Select
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              options={[
                { value: '', label: 'Tất cả KH Tháng' },
                { value: 'PLAN-2026-04', label: 'PLAN-2026-04' },
                { value: 'PLAN-2026-03', label: 'PLAN-2026-03' },
              ]}
              style={{ minWidth: 180 }}
            />
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: '', label: 'Tất cả trạng thái' },
                { value: 'Draft', label: 'Nháp' },
                { value: 'Active', label: 'Hoạt động' },
                { value: 'Completed', label: 'Hoàn thành' },
                { value: 'Cancelled', label: 'Đã huỷ' },
              ]}
              style={{ minWidth: 140 }}
            />
          </div>
        }
      />

      <div className="flex items-center justify-between gap-3 -mt-1 px-1">
        <CountBadge count={filtered.length} unit="KH tuần" />
        <span
          className="text-xs italic"
          style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}
        >
          Variance = chênh lệch giữa KH Tuần và phân bổ KH Tháng.
        </span>
      </div>

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(row) => row.plan_code}
        onRowClick={(row) => navigate(`/plans/weeks/${row.plan_code}`)}
        empty={
          <StateDisplay
            kind="empty"
            title="Không có KH Tuần"
            description="Thay đổi bộ lọc hoặc tạo KH Tuần mới."
          />
        }
      />
    </div>
  );
}
