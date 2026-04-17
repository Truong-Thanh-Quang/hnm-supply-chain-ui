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
import { useFormulas, type FormulaFilters } from '@/hooks/useFormulas';
import { formulaStatusVariant } from '@/types/batch3';
import type { FormulaListItemDto } from '@/types/batch3';
import { MOCK_MERCHANTS } from '@/mocks/merchants';
import { MOCK_PRODUCT_LINES } from '@/mocks/product-lines';
import { ROUTES } from '@/lib/routes';

export function FormulaListPage() {
  const navigate = useNavigate();

  const [merchant, setMerchant] = useState('all');
  const [productLine, setProductLine] = useState('all');
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');

  const filters = useMemo<FormulaFilters>(
    () => ({ merchant_code: merchant, product_line: productLine, status, search }),
    [merchant, productLine, status, search]
  );

  const { data, isLoading, isError } = useFormulas(filters);

  const columns: DataTableColumn<FormulaListItemDto>[] = [
    {
      key: 'formula_code',
      header: 'Mã',
      width: 100,
      render: (r) => <CodeBadge code={r.formula_code} />,
    },
    { key: 'formula_name', header: 'Tên công thức' },
    { key: 'merchant_name', header: 'Thương nhân', width: 140 },
    { key: 'product_line_name', header: 'Dòng SP', width: 200 },
    {
      key: 'line_count',
      header: 'Số NVL',
      width: 100,
      align: 'center',
      render: (r) => <CountBadge count={r.line_count} unit="dòng" />,
    },
    {
      key: 'sku_count',
      header: 'Số SKU',
      width: 100,
      align: 'center',
      render: (r) => <CountBadge count={r.sku_count} unit="SKU" />,
    },
    {
      key: 'status',
      header: 'Trạng thái',
      width: 140,
      render: (r) => (
        <GlowStatusBadge
          variant={formulaStatusVariant(r.status)}
          label={r.status === 'Active' ? 'Hoạt động' : r.status === 'Draft' ? 'Nháp' : 'Ngừng dùng'}
        />
      ),
    },
  ];


  const merchantOptions = [
    { value: 'all', label: 'Tất cả thương nhân' },
    ...MOCK_MERCHANTS.filter((m) => m.status === 'Active').map((m) => ({
      value: m.merchant_code,
      label: m.merchant_name,
    })),
  ];

  const productLineOptions = [
    { value: 'all', label: 'Tất cả dòng SP' },
    ...MOCK_PRODUCT_LINES.filter((p) => p.status === 'Active').map((p) => ({
      value: p.product_line_code,
      label: p.product_line_name,
    })),
  ];

  const statusOptions = [
    { value: 'all', label: 'Tất cả trạng thái' },
    { value: 'Draft', label: 'Nháp' },
    { value: 'Active', label: 'Hoạt động' },
    { value: 'Deprecated', label: 'Ngừng dùng' },
  ];

  return (
    <div className="flex flex-col gap-4">
      <Breadcrumb items={[{ label: 'Trang chủ', href: '/' }, { label: 'Công thức' }]} />

      <PageHeader
        title="Công thức"
        subtitle="Công thức pha trộn NVL cho mỗi dòng sản phẩm"
        actions={
          <Button variant="primary" onClick={() => navigate(ROUTES.formulaNew)}>
            <Plus className="w-4 h-4 mr-2" />
            Tạo công thức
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
              value={merchant}
              onChange={(e) => setMerchant(e.target.value)}
              options={merchantOptions}
              style={{ minWidth: 160 }}
            />
            <Select
              value={productLine}
              onChange={(e) => setProductLine(e.target.value)}
              options={productLineOptions}
              style={{ minWidth: 160 }}
            />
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
        <CountBadge count={data?.length ?? 0} unit="Công thức" />
        <span
          className="text-xs italic"
          style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}
        >
          Công thức Draft chỉ có thể activate sau khi đủ các dòng NL bắt buộc.
        </span>
      </div>

      {isLoading && <StateDisplay kind="loading" />}
      {isError && <StateDisplay kind="error" />}
      {!isLoading && !isError && (
        <>
          <DataTable
            columns={columns}
            rows={data ?? []}
            rowKey={(r) => r.formula_code}
            onRowClick={(r) => navigate(`/formulas/${r.formula_code}`)}
            empty={
              <StateDisplay
                kind="empty"
                title="Không tìm thấy công thức"
                description="Thử điều chỉnh bộ lọc hoặc tạo công thức mới."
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
