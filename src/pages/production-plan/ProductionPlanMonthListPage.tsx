import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageHeader } from '@/components/shared/PageHeader';
import { FilterToolbar } from '@/components/shared/FilterToolbar';
import { DataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { GlowStatusBadge } from '@/components/shared/GlowStatusBadge';
import { StateDisplay } from '@/components/shared/StateDisplay';
import { Button } from '@/components/ui/Button';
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
      render: (row: ProductionPlanMonthListItemDto) => (
        <span style={{ fontFamily: 'monospace', fontSize: 13, color: 'var(--on-surface)' }}>
          {row.month_plan_code}
        </span>
      ),
    },
    {
      key: 'month',
      header: 'Tháng',
      render: (row: ProductionPlanMonthListItemDto) => (
        <span style={{ fontFamily: 'var(--font-body)', fontSize: 13 }}>
          Tháng {row.month}/{row.year}
        </span>
      ),
    },
    {
      key: 'total_sku_count',
      header: 'Số SKU',
      render: (row: ProductionPlanMonthListItemDto) => (
        <span style={{ fontFamily: 'var(--font-body)', fontSize: 13 }}>{row.total_sku_count}</span>
      ),
    },
    {
      key: 'total_quantity',
      header: 'Sản lượng (tấn)',
      render: (row: ProductionPlanMonthListItemDto) => (
        <span style={{ fontFamily: 'var(--font-body)', fontSize: 13, textAlign: 'right', display: 'block' }}>
          {row.total_quantity.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
        </span>
      ),
    },
    {
      key: 'week_count',
      header: 'Số tuần',
      render: (row: ProductionPlanMonthListItemDto) =>
        row.week_count === 0 ? (
          <span style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)', fontSize: 13 }}>—</span>
        ) : (
          <span style={{ fontFamily: 'var(--font-body)', fontSize: 13 }}>
            {row.week_count}{' '}
            <span style={{ color: 'var(--on-surface-muted)', fontSize: 12 }}>tuần</span>
          </span>
        ),
    },
    {
      key: 'status',
      header: 'Trạng thái',
      render: (row: ProductionPlanMonthListItemDto) => (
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
        actions={
          <Button variant="primary" onClick={() => navigate(ROUTES.planMonthNew)}>
            + Tạo KH Tháng
          </Button>
        }
      />

      <FilterToolbar
        search=""
        onSearchChange={() => {}}
        filters={
          <div style={{ display: 'flex', gap: 8 }}>
            <StyledSelect value={yearFilter} onChange={(e) => setYearFilter(e.target.value)} minWidth={120}>
              <option value="2024">2024</option>
              <option value="2025">2025</option>
              <option value="2026">2026</option>
            </StyledSelect>
            <StyledSelect value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} minWidth={140}>
              <option value="">Tất cả trạng thái</option>
              <option value="Draft">Nháp</option>
              <option value="Active">Hoạt động</option>
              <option value="Closed">Đã đóng</option>
            </StyledSelect>
          </div>
        }
      />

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
