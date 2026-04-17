import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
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
import { useBoms, type BomFilters } from '@/hooks/useBoms';
import { bomStatusVariant } from '@/types/batch3';
import type { BomListItemDto } from '@/types/batch3';
import { ROUTES } from '@/lib/routes';

export function BomListPage() {
  const navigate = useNavigate();

  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');

  const filters = useMemo<BomFilters>(
    () => ({ status, search }),
    [status, search]
  );

  const { data, isLoading, isError } = useBoms(filters);

  const columns: DataTableColumn<BomListItemDto>[] = [
    {
      key: 'bom_code',
      header: 'Mã BOM',
      width: 110,
      render: (r) => <CodeBadge code={r.bom_code} />,
    },
    {
      key: 'sku_display',
      header: 'SKU',
      width: 220,
      render: (r) => <CodeBadge code={r.sku_display} />,
    },
    { key: 'product_name', header: 'Tên sản phẩm' },
    { key: 'merchant_name', header: 'Thương nhân', width: 130 },
    {
      key: 'line_count_a',
      header: 'NVL phối trộn',
      width: 130,
      align: 'center',
      render: (r) => <CountBadge count={r.line_count_a} unit="dòng" />,
    },
    {
      key: 'line_count_b',
      header: 'Bao bì',
      width: 110,
      align: 'center',
      render: (r) => <CountBadge count={r.line_count_b} unit="dòng" />,
    },
    {
      key: 'status',
      header: 'Trạng thái',
      width: 130,
      render: (r) => (
        <GlowStatusBadge
          variant={bomStatusVariant(r.status)}
          label={r.status === 'Active' ? 'Hoạt động' : 'Nháp'}
        />
      ),
    },
  ];


  const statusOptions = [
    { value: 'all', label: 'Tất cả trạng thái' },
    { value: 'Draft', label: 'Nháp' },
    { value: 'Active', label: 'Hoạt động' },
  ];

  return (
    <div className="flex flex-col gap-4">
      <Breadcrumb items={[{ label: 'Trang chủ', href: '/' }, { label: 'Định mức vật tư' }]} />

      <PageHeader
        title="Định mức vật tư (BOM)"
        subtitle="Định mức NVL cho mỗi SKU — Section A (công thức) + Section B (bao bì)"
        actions={
          <Button variant="primary" onClick={() => navigate(ROUTES.bomNew)}>
            <Plus className="w-4 h-4 mr-2" />
            Tạo BOM
          </Button>
        }
      />

      <FilterToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Tìm theo mã BOM hoặc SKU..."
        filters={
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
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              options={statusOptions}
              style={{ minWidth: 140 }}
            />
          </div>
        }
      />

      <div className="flex items-center justify-between gap-3 -mt-1 px-1">
        <CountBadge count={data?.length ?? 0} unit="BOM" />
        <span
          className="text-xs italic"
          style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}
        >
          Mỗi SKU chỉ có 1 BOM Active tại một thời điểm.
        </span>
      </div>

      {isLoading && <StateDisplay kind="loading" />}
      {isError && <StateDisplay kind="error" />}
      {!isLoading && !isError && (
        <>
          <DataTable
            columns={columns}
            rows={data ?? []}
            rowKey={(r) => r.bom_code}
            onRowClick={(r) => navigate(`/boms/${r.bom_code}`)}
            empty={
              <StateDisplay
                kind="empty"
                title="Không tìm thấy BOM"
                description="Thử điều chỉnh bộ lọc hoặc tạo BOM mới."
              />
            }
          />
          <p className="text-xs text-right" style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}>
            Hiển thị 1–{data?.length ?? 0} / {data?.length ?? 0}
          </p>
        </>
      )}
    </div>
  );
}
