import { useMemo, useState } from 'react';
import { Plus, Award, AlertCircle, LineChart } from 'lucide-react';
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
import { useSuppliers, type SupplierFilters } from '@/hooks/useSuppliers';
import type { SupplierDto } from '@/types/batch1';
import { MOCK_MATERIAL_SUPPLIERS } from '@/mocks/materials';
import { ROUTES } from '@/lib/routes';

function Dash() {
  return <span style={{ color: 'var(--on-surface-subtle)' }}>—</span>;
}

function buildMaterialCountMap(): Record<string, number> {
  const map: Record<string, number> = {};
  for (const rows of Object.values(MOCK_MATERIAL_SUPPLIERS)) {
    for (const r of rows) {
      if (!r.is_primary) continue;
      map[r.supplier_code] = (map[r.supplier_code] ?? 0) + 1;
    }
  }
  return map;
}

export function SupplierListPage() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<SupplierFilters['status']>('all');
  const [search, setSearch] = useState('');
  const filters = useMemo<SupplierFilters>(() => ({ status, search }), [status, search]);
  const { data, isLoading, isError } = useSuppliers(filters);

  const materialCountBySupplier = useMemo(buildMaterialCountMap, []);
  const totalCount = data?.length ?? 0;

  const columns: DataTableColumn<SupplierDto>[] = [
    {
      key: 'supplier_code',
      header: 'Mã NCC',
      width: 110,
      render: (r) => <CodeBadge code={r.supplier_code} />,
    },
    { key: 'supplier_name', header: 'Tên NCC' },
    {
      key: 'contact_person',
      header: 'Người liên hệ',
      render: (r) => r.contact_person ?? <Dash />,
    },
    {
      key: 'phone',
      header: 'Số điện thoại',
      render: (r) => r.phone ?? <Dash />,
      width: 150,
    },
    {
      key: 'email',
      header: 'Email',
      render: (r) => r.email ?? <Dash />,
      width: 180,
    },
    {
      key: 'tax_code',
      header: 'MST',
      render: (r) => r.tax_code ?? <Dash />,
      width: 130,
    },
    {
      key: 'material_count',
      header: 'Số NVL',
      width: 100,
      align: 'center',
      render: (r) => (
        <CountBadge
          count={materialCountBySupplier[r.supplier_code] ?? 0}
          unit="NVL"
        />
      ),
    },
    {
      key: 'status',
      header: 'Trạng thái',
      width: 140,
      render: (r) => <GlowStatusBadge variant={r.status === 'Active' ? 'active' : 'inactive'} />,
    },
  ];

  const strategicSupplier = useMemo(() => {
    let best: { name: string; count: number } | null = null;
    for (const [code, count] of Object.entries(materialCountBySupplier)) {
      if (!best || count > best.count) {
        const sup = data?.find((s) => s.supplier_code === code);
        best = { name: sup?.supplier_name ?? code, count };
      }
    }
    return best;
  }, [materialCountBySupplier, data]);

  const needsDataCheck = useMemo(
    () =>
      (data ?? []).find(
        (s) => s.status === 'Active' && (!s.tax_code || !s.contact_person)
      ),
    [data]
  );

  return (
    <div className="flex flex-col gap-4">
      <Breadcrumb items={[{ label: 'Trang chủ', href: '/' }, { label: 'Nhà cung cấp' }]} />
      <PageHeader
        title="Nhà cung cấp"
        subtitle="Quản lý danh sách NCC nguyên vật liệu"
        actions={
          <Button variant="primary" onClick={() => navigate(ROUTES.supplierNew)}>
            <Plus className="w-4 h-4" /> Tạo NCC
          </Button>
        }
      />

      <FilterToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Tìm theo mã, tên, MST..."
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
              onChange={(e) => setStatus(e.target.value as SupplierFilters['status'])}
              options={[
                { value: 'all', label: 'Tất cả' },
                { value: 'Active', label: 'Hoạt động' },
                { value: 'Inactive', label: 'Ngừng HĐ' },
              ]}
              style={{ minWidth: 140 }}
            />
          </div>
        }
      />

      <div className="flex items-center justify-between gap-3 -mt-1 px-1">
        <CountBadge count={totalCount} unit="NCC" />
        <span
          className="text-xs italic"
          style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}
        >
          Các trường liên hệ (người liên hệ, SĐT, email, MST) sẽ được bổ sung dần sau migration.
        </span>
      </div>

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
          <div
            className="flex justify-between items-center text-sm px-1"
            style={{ color: 'var(--on-surface-muted)' }}
          >
            <span>
              Hiển thị 1–{totalCount} / {totalCount}
            </span>
            <span className="text-xs italic">Click dòng để xem chi tiết.</span>
          </div>

          <div
            className="grid grid-cols-3 gap-4 mt-4"
            style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}
          >
            <StrategicSupplierCard
              name={strategicSupplier?.name ?? 'Chưa có dữ liệu'}
              materialCount={strategicSupplier?.count ?? 0}
            />
            <DataCheckCard
              name={needsDataCheck?.supplier_name ?? 'Không có cảnh báo'}
              onAction={
                needsDataCheck
                  ? () =>
                      navigate(
                        ROUTES.supplierEdit.replace(':code', needsDataCheck.supplier_code)
                      )
                  : undefined
              }
            />
            <AnalyticsCard
              metric="94%"
              label="Hiệu quả cung ứng ổn định"
              caption="Dữ liệu được cập nhật hàng giờ"
            />
          </div>
        </>
      )}
    </div>
  );
}

function StrategicSupplierCard({ name, materialCount }: { name: string; materialCount: number }) {
  const pct = Math.min(100, Math.round((materialCount / 20) * 100));
  return (
    <div
      className="p-5 rounded-xl flex flex-col gap-3"
      style={{ background: 'var(--surface-container-lowest)' }}
    >
      <div
        className="text-xs font-bold uppercase"
        style={{
          color: 'var(--on-surface-muted)',
          fontFamily: 'var(--font-body)',
          letterSpacing: '0.04em',
        }}
      >
        Nhà cung cấp chiến lược
      </div>
      <div className="flex items-center gap-3">
        <div
          className="flex items-center justify-center rounded-full flex-shrink-0"
          style={{
            width: 40,
            height: 40,
            background: 'var(--primary-container)',
            color: 'var(--primary)',
          }}
        >
          <Award className="w-5 h-5" />
        </div>
        <div className="flex flex-col leading-tight min-w-0">
          <div
            className="text-base font-semibold truncate"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--on-surface)' }}
          >
            {name}
          </div>
          <div className="text-xs" style={{ color: 'var(--on-surface-muted)' }}>
            {materialCount} NVL chính do NCC này cung cấp
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-xs" style={{ color: 'var(--on-surface-muted)' }}>
          Mức độ phụ thuộc
        </span>
        <span
          className="text-xs font-semibold"
          style={{ color: 'var(--primary)', fontFamily: 'var(--font-body)' }}
        >
          {pct}%
        </span>
      </div>
      <div
        className="w-full rounded-full overflow-hidden"
        style={{ height: 6, background: 'var(--surface-container-high)' }}
      >
        <div
          className="rounded-full"
          style={{
            width: `${pct}%`,
            height: '100%',
            background: 'var(--primary)',
          }}
        />
      </div>
    </div>
  );
}

function DataCheckCard({ name, onAction }: { name: string; onAction?: () => void }) {
  return (
    <div
      className="p-5 rounded-xl flex flex-col gap-3"
      style={{ background: 'var(--surface-container-lowest)' }}
    >
      <div
        className="text-xs font-bold uppercase"
        style={{
          color: 'var(--on-surface-muted)',
          fontFamily: 'var(--font-body)',
          letterSpacing: '0.04em',
        }}
      >
        Cần kiểm tra dữ liệu
      </div>
      <div className="flex items-center gap-3">
        <div
          className="flex items-center justify-center rounded-full flex-shrink-0"
          style={{
            width: 40,
            height: 40,
            background: 'var(--warning-container)',
            color: 'var(--warning)',
          }}
        >
          <AlertCircle className="w-5 h-5" />
        </div>
        <div className="flex flex-col leading-tight min-w-0">
          <div
            className="text-base font-semibold truncate"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--on-surface)' }}
          >
            {name}
          </div>
          <div className="text-xs" style={{ color: 'var(--on-surface-muted)' }}>
            Thiếu MST &amp; liên hệ
          </div>
        </div>
      </div>
      <Button
        variant="secondary"
        size="sm"
        onClick={onAction}
        disabled={!onAction}
        className="w-full"
      >
        Cập nhật ngay
      </Button>
    </div>
  );
}

function AnalyticsCard({
  metric,
  label,
  caption,
}: {
  metric: string;
  label: string;
  caption: string;
}) {
  return (
    <div
      className="p-5 rounded-xl flex flex-col gap-3"
      style={{
        background:
          'linear-gradient(135deg, var(--primary) 0%, var(--on-primary-container) 100%)',
        color: 'var(--on-primary)',
      }}
    >
      <div
        className="text-xs font-bold uppercase"
        style={{
          color: 'rgba(255,255,255,0.75)',
          fontFamily: 'var(--font-body)',
          letterSpacing: '0.04em',
        }}
      >
        Phân tích hệ thống
      </div>
      <div className="flex items-baseline gap-2">
        <span
          className="text-2xl font-bold"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {label} {metric}
        </span>
      </div>
      <div
        className="flex items-center gap-2 text-xs"
        style={{ color: 'rgba(255,255,255,0.75)' }}
      >
        <LineChart className="w-4 h-4" />
        {caption}
      </div>
    </div>
  );
}
