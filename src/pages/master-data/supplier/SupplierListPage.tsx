import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageHeader } from '@/components/shared/PageHeader';
import { FilterToolbar } from '@/components/shared/FilterToolbar';
import { DataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { GlowStatusBadge } from '@/components/shared/GlowStatusBadge';
import { StateDisplay } from '@/components/shared/StateDisplay';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { useSuppliers, type SupplierFilters } from '@/hooks/useSuppliers';
import type { SupplierDto } from '@/types/batch1';
import { ROUTES } from '@/lib/routes';

function Dash() {
  return <span style={{ color: 'var(--on-surface-subtle)' }}>—</span>;
}

export function SupplierListPage() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<SupplierFilters['status']>('all');
  const [search, setSearch] = useState('');
  const filters = useMemo<SupplierFilters>(() => ({ status, search }), [status, search]);
  const { data, isLoading, isError } = useSuppliers(filters);

  const columns: DataTableColumn<SupplierDto>[] = [
    { key: 'supplier_code', header: 'Mã NCC', width: 110 },
    { key: 'supplier_name', header: 'Tên nhà cung cấp' },
    {
      key: 'contact_person',
      header: 'Người liên hệ',
      render: (r) => r.contact_person ?? <Dash />,
    },
    {
      key: 'phone',
      header: 'Điện thoại',
      render: (r) => r.phone ?? <Dash />,
      width: 150,
    },
    {
      key: 'tax_code',
      header: 'MST',
      render: (r) => r.tax_code ?? <Dash />,
      width: 150,
    },
    {
      key: 'status',
      header: 'Trạng thái',
      width: 160,
      render: (r) => <GlowStatusBadge variant={r.status === 'Active' ? 'active' : 'inactive'} />,
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <Breadcrumb items={[{ label: 'Trang chủ', href: '/' }, { label: 'Nhà cung cấp' }]} />
      <PageHeader
        title="Nhà cung cấp"
        actions={
          <Button variant="primary" onClick={() => navigate(ROUTES.supplierNew)}>
            <Plus className="w-4 h-4" /> Thêm NCC
          </Button>
        }
      />

      <FilterToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Tìm theo mã hoặc tên..."
        filters={
          <Select
            value={status}
            onChange={(e) => setStatus(e.target.value as SupplierFilters['status'])}
            options={[
              { value: 'all', label: 'Tất cả' },
              { value: 'Active', label: 'Hoạt động' },
              { value: 'Inactive', label: 'Ngừng HĐ' },
            ]}
            style={{ minWidth: 160 }}
          />
        }
      />

      {isLoading ? (
        <StateDisplay kind="loading" />
      ) : isError ? (
        <StateDisplay kind="error" />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={data ?? []}
            rowKey={(r) => r.supplier_code}
            onRowClick={(r) =>
              navigate(ROUTES.supplierDetail.replace(':code', r.supplier_code))
            }
          />
          <div className="flex justify-between items-center text-sm px-1" style={{ color: 'var(--on-surface-muted)' }}>
            <span>Hiển thị 1–{data?.length ?? 0} / {data?.length ?? 0}</span>
            <span className="text-xs italic">Click dòng để xem chi tiết.</span>
          </div>
        </>
      )}
    </div>
  );
}
