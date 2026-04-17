import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageHeader } from '@/components/shared/PageHeader';
import { FilterToolbar } from '@/components/shared/FilterToolbar';
import { DataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { GlowStatusBadge } from '@/components/shared/GlowStatusBadge';
import { CategoryBadge } from '@/components/shared/CategoryBadge';
import { CodeBadge } from '@/components/shared/CodeBadge';
import { CountBadge } from '@/components/shared/CountBadge';
import { StateDisplay } from '@/components/shared/StateDisplay';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { useMaterials, type MaterialFilters } from '@/hooks/useMaterials';
import type { MaterialListRow, MaterialDbCategory } from '@/types/batch2';
import { dbCategoryToVariant } from '@/types/batch2';
import { ROUTES } from '@/lib/routes';

function Dash() {
  return <span style={{ color: 'var(--on-surface-subtle)' }}>—</span>;
}

function fmtStock(v: number | null): string {
  if (v === null) return '—';
  return v.toLocaleString('vi-VN');
}

export function MaterialListPage() {
  const navigate = useNavigate();

  const [category, setCategory] = useState<MaterialDbCategory | 'all'>('all');
  const [status, setStatus] = useState<'Active' | 'Inactive' | 'all'>('all');
  const [belowSafety, setBelowSafety] = useState(false);
  const [noPrimary, setNoPrimary] = useState(false);
  const [search, setSearch] = useState('');

  const filters = useMemo<MaterialFilters>(
    () => ({ category, status, belowSafety, noPrimary, search }),
    [category, status, belowSafety, noPrimary, search]
  );

  const { data, isLoading, isError } = useMaterials(filters);

  const columns: DataTableColumn<MaterialListRow>[] = [
    {
      key: 'material_code',
      header: 'Mã',
      width: 110,
      render: (r) => <CodeBadge code={r.material_code} />,
    },
    { key: 'material_name', header: 'Tên NVL' },
    {
      key: 'category',
      header: 'Nhóm',
      width: 110,
      render: (r) => <CategoryBadge variant={dbCategoryToVariant(r.category)} />,
    },
    {
      key: 'unit_display',
      header: 'Đơn vị',
      width: 110,
      render: (r) => r.unit_display,
    },
    {
      key: 'current_stock_qty',
      header: 'Tồn HNM',
      width: 110,
      align: 'right',
      render: (r) => {
        const isBelowSafety =
          r.current_stock_qty !== null && r.current_stock_qty < r.safety_stock;
        if (r.current_stock_qty === null) return <Dash />;
        return (
          <span
            style={
              isBelowSafety
                ? { color: 'var(--error)', fontWeight: 600 }
                : { color: 'var(--on-surface)' }
            }
          >
            {fmtStock(r.current_stock_qty)}
          </span>
        );
      },
    },
    {
      key: 'safety_stock',
      header: 'Safety Stock',
      width: 120,
      align: 'right',
      render: (r) => fmtStock(r.safety_stock),
    },
    {
      key: 'primary_supplier_name',
      header: 'NCC chính',
      render: (r) =>
        r.primary_supplier_name ? (
          <span style={{ color: 'var(--on-surface)' }}>{r.primary_supplier_name}</span>
        ) : (
          <span style={{ color: 'var(--on-surface-subtle)', fontStyle: 'italic' }}>Chưa có</span>
        ),
    },
    {
      key: 'status',
      header: 'Trạng thái',
      width: 150,
      render: (r) => <GlowStatusBadge variant={r.status === 'Active' ? 'active' : 'inactive'} />,
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <Breadcrumb
        items={[{ label: 'Trang chủ', href: '/' }, { label: 'Nguyên vật liệu' }]}
      />
      <PageHeader
        title="Nguyên vật liệu"
        subtitle="NVL phân loại 3 nhóm: NL chính, Phụ gia, Bao bì"
        actions={
          <Button variant="primary" onClick={() => navigate(ROUTES.materialNew)}>
            <Plus className="w-4 h-4" /> Tạo NVL
          </Button>
        }
      />

      <FilterToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Tìm theo mã hoặc tên..."
        filters={
          <div className="flex items-center gap-3 flex-wrap">
            <Select
              value={category}
              onChange={(e) => setCategory(e.target.value as MaterialDbCategory | 'all')}
              options={[
                { value: 'all', label: 'Tất cả nhóm' },
                { value: 'NL_Chinh', label: 'NL chính' },
                { value: 'Phu_Gia', label: 'Phụ gia' },
                { value: 'Bao_Bi', label: 'Bao bì' },
              ]}
              style={{ minWidth: 144 }}
            />
            <Select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'Active' | 'Inactive' | 'all')}
              options={[
                { value: 'all', label: 'Tất cả trạng thái' },
                { value: 'Active', label: 'Hoạt động' },
                { value: 'Inactive', label: 'Ngừng HĐ' },
              ]}
              style={{ minWidth: 160 }}
            />
            <label
              className="flex items-center gap-2 text-sm cursor-pointer select-none"
              style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}
            >
              <input
                type="checkbox"
                checked={belowSafety}
                onChange={(e) => setBelowSafety(e.target.checked)}
                style={{ accentColor: 'var(--primary)', width: 16, height: 16 }}
              />
              Dưới tồn an toàn
            </label>
            <label
              className="flex items-center gap-2 text-sm cursor-pointer select-none"
              style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}
            >
              <input
                type="checkbox"
                checked={noPrimary}
                onChange={(e) => setNoPrimary(e.target.checked)}
                style={{ accentColor: 'var(--primary)', width: 16, height: 16 }}
              />
              Chưa có NCC chính
            </label>
          </div>
        }
      />

      <div className="flex items-center justify-between gap-3 -mt-1 px-1">
        <CountBadge count={data?.length ?? 0} unit="NVL" />
        <span
          className="text-xs italic"
          style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}
        >
          Row tô đỏ nhẹ = tồn dưới mức an toàn. Italic xám = chưa có NCC chính.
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
            rowKey={(r) => r.material_code}
            onRowClick={(r) =>
              navigate(ROUTES.materialDetail.replace(':code', r.material_code))
            }
            rowStyle={(r) => {
              if (r.status === 'Inactive') {
                return {
                  background: 'var(--surface-container-low)',
                  opacity: 0.7,
                };
              }
              const isBelowSafety =
                r.current_stock_qty !== null && r.current_stock_qty < r.safety_stock;
              if (isBelowSafety) {
                return {
                  background:
                    'color-mix(in srgb, var(--error-container) 40%, transparent)',
                };
              }
              return undefined;
            }}
          />

          <div className="flex justify-between items-center mt-2">
            <span className="text-sm px-1" style={{ color: 'var(--on-surface-muted)' }}>
              Hiển thị 1–{data?.length ?? 0} / {data?.length ?? 0}
            </span>
            <span
              className="text-xs italic"
              style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}
            >
              Click dòng để xem chi tiết.
            </span>
          </div>
        </>
      )}
    </div>
  );
}
