import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageHeader } from '@/components/shared/PageHeader';
import { FilterToolbar } from '@/components/shared/FilterToolbar';
import { DataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { GlowStatusBadge } from '@/components/shared/GlowStatusBadge';
import { VarianceBadge } from '@/components/shared/VarianceBadge';
import { StateDisplay } from '@/components/shared/StateDisplay';
import { Button } from '@/components/ui/Button';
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

function StyledSelect(props: React.SelectHTMLAttributes<HTMLSelectElement> & { minWidth?: number }) {
  const { minWidth, ...rest } = props;
  return (
    <select
      {...rest}
      style={{
        height: 36,
        padding: '0 10px',
        fontSize: 13,
        borderRadius: '6px 6px 0 0',
        border: 'none',
        borderBottom: '1px solid var(--outline-variant)',
        outline: 'none',
        background: 'var(--surface-container-highest)',
        color: 'var(--on-surface)',
        fontFamily: 'var(--font-body)',
        minWidth: minWidth ?? 120,
        ...rest.style,
      }}
    />
  );
}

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
      render: (row: ProductionPlanWeekListItemDto) => (
        <span style={{ fontFamily: 'monospace', fontSize: 13, color: 'var(--on-surface)' }}>{row.plan_code}</span>
      ),
    },
    {
      key: 'week_number',
      header: 'Tuần',
      render: (row: ProductionPlanWeekListItemDto) => (
        <span style={{ fontFamily: 'var(--font-body)', fontSize: 13, fontWeight: 500 }}>W{row.week_number}</span>
      ),
    },
    {
      key: 'month_plan_code',
      header: 'KH Tháng',
      render: (row: ProductionPlanWeekListItemDto) =>
        row.month_plan_code ? (
          <span style={{ fontFamily: 'monospace', fontSize: 13 }}>{row.month_plan_code}</span>
        ) : (
          <span style={{ color: 'var(--on-surface-muted)', fontSize: 13, fontFamily: 'var(--font-body)' }}>—</span>
        ),
    },
    {
      key: 'total_sku_lines',
      header: 'Số SKU',
      render: (row: ProductionPlanWeekListItemDto) => (
        <span style={{ fontFamily: 'var(--font-body)', fontSize: 13 }}>{row.total_sku_lines}</span>
      ),
    },
    {
      key: 'total_quantity',
      header: 'Sản lượng (tấn)',
      render: (row: ProductionPlanWeekListItemDto) => (
        <span style={{ fontFamily: 'var(--font-body)', fontSize: 13, textAlign: 'right', display: 'block' }}>
          {row.total_quantity.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
        </span>
      ),
    },
    {
      key: 'variance_vs_month',
      header: 'Variance',
      render: (row: ProductionPlanWeekListItemDto) => <VarianceBadge value={row.variance_vs_month} />,
    },
    {
      key: 'status',
      header: 'Trạng thái',
      render: (row: ProductionPlanWeekListItemDto) => (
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
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <Button variant="primary" onClick={() => navigate(ROUTES.planWeekNew)}>+ Tạo KH Tuần</Button>
            <Button variant="secondary" onClick={() => navigate(ROUTES.planWeekImport)}>Import CSV</Button>
          </div>
        }
      />

      <FilterToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Tìm theo mã tuần..."
        filters={
          <div style={{ display: 'flex', gap: 8 }}>
            <StyledSelect value={monthFilter} onChange={(e) => setMonthFilter(e.target.value)} minWidth={180}>
              <option value="">Tất cả KH Tháng</option>
              <option value="PLAN-2026-04">PLAN-2026-04</option>
              <option value="PLAN-2026-03">PLAN-2026-03</option>
            </StyledSelect>
            <StyledSelect value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} minWidth={140}>
              <option value="">Tất cả trạng thái</option>
              <option value="Draft">Nháp</option>
              <option value="Active">Hoạt động</option>
              <option value="Completed">Hoàn thành</option>
              <option value="Cancelled">Đã huỷ</option>
            </StyledSelect>
          </div>
        }
      />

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
