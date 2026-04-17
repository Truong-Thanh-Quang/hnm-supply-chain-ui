import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, CheckCircle2 } from 'lucide-react';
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
import { useSkus, type SkuFilters } from '@/hooks/useSkus';
import { skuStatusVariant } from '@/types/batch3';
import type { SkuListItemDto } from '@/types/batch3';
import { MOCK_MERCHANTS } from '@/mocks/merchants';
import { MOCK_PRODUCT_LINES } from '@/mocks/product-lines';
import { MOCK_VOLUMES } from '@/mocks/volumes';
import { ROUTES } from '@/lib/routes';

export function SkuListPage() {
  const navigate = useNavigate();

  const [merchant, setMerchant] = useState('all');
  const [productLine, setProductLine] = useState('all');
  const [volume, setVolume] = useState('all');
  const [status, setStatus] = useState('all');
  const [noBom, setNoBom] = useState(false);
  const [search, setSearch] = useState('');

  const filters = useMemo<SkuFilters>(
    () => ({ merchant_code: merchant, product_line: productLine, volume, status, noBom, search }),
    [merchant, productLine, volume, status, noBom, search]
  );

  const { data, isLoading, isError } = useSkus(filters);

  const columns: DataTableColumn<SkuListItemDto>[] = [
    {
      key: 'sku_display',
      header: 'Mã SKU',
      width: 200,
      render: (r) => <CodeBadge code={r.sku_display} />,
    },
    { key: 'product_name', header: 'Tên sản phẩm' },
    { key: 'merchant_name', header: 'Thương nhân', width: 120 },
    { key: 'product_line_name', header: 'Dòng SP', width: 180 },
    { key: 'volume_label', header: 'Thể tích', width: 90 },
    {
      key: 'formula_code',
      header: 'Công thức',
      width: 110,
      render: (r) => <CodeBadge code={r.formula_code} />,
    },
    {
      key: 'has_bom',
      header: 'BOM',
      width: 110,
      render: (r) =>
        r.has_bom ? (
          <span
            className="flex items-center gap-1.5 text-sm"
            style={{ color: 'var(--success)', fontFamily: 'var(--font-body)' }}
          >
            <CheckCircle2 className="w-4 h-4" />
            Có
          </span>
        ) : (
          <em
            className="text-sm"
            style={{ color: 'var(--warning)', fontFamily: 'var(--font-body)' }}
          >
            Chưa có
          </em>
        ),
    },
    {
      key: 'status',
      header: 'Trạng thái',
      width: 140,
      render: (r) => (
        <GlowStatusBadge
          variant={skuStatusVariant(r.status)}
          label={r.status === 'Active' ? 'Hoạt động' : r.status === 'Draft' ? 'Nháp' : 'Ngừng SX'}
        />
      ),
    },
  ];


  const merchantOptions = [
    { value: 'all', label: 'Tất cả thương nhân' },
    ...MOCK_MERCHANTS.filter((m) => m.status === 'Active').map((m) => ({ value: m.merchant_code, label: m.merchant_name })),
  ];

  const productLineOptions = [
    { value: 'all', label: 'Tất cả dòng SP' },
    ...MOCK_PRODUCT_LINES.filter((p) => p.status === 'Active').map((p) => ({ value: p.product_line_code, label: p.product_line_name })),
  ];

  const volumeOptions = [
    { value: 'all', label: 'Tất cả thể tích' },
    ...MOCK_VOLUMES.filter((v) => v.status === 'Active').map((v) => ({ value: v.volume_code, label: `${v.volume_label} (${v.volume_code})` })),
  ];

  const statusOptions = [
    { value: 'all', label: 'Tất cả trạng thái' },
    { value: 'Draft', label: 'Nháp' },
    { value: 'Active', label: 'Hoạt động' },
    { value: 'Discontinued', label: 'Ngừng SX' },
  ];

  return (
    <div className="flex flex-col gap-4">
      <Breadcrumb items={[{ label: 'Trang chủ', href: '/' }, { label: 'SKU' }]} />

      <PageHeader
        title="SKU"
        subtitle="Mã sản phẩm hoàn chỉnh gắn với thương nhân, dòng SP và thể tích"
        actions={
          <Button variant="primary" onClick={() => navigate(ROUTES.skuNew)}>
            <Plus className="w-4 h-4 mr-2" />
            Tạo SKU
          </Button>
        }
      />

      <FilterToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Tìm theo mã hoặc tên..."
        filters={
          <div className="flex items-center gap-3 flex-wrap">
            <Select value={merchant} onChange={(e) => setMerchant(e.target.value)} options={merchantOptions} style={{ minWidth: 160 }} />
            <Select value={productLine} onChange={(e) => setProductLine(e.target.value)} options={productLineOptions} style={{ minWidth: 140 }} />
            <Select value={volume} onChange={(e) => setVolume(e.target.value)} options={volumeOptions} style={{ minWidth: 120 }} />
            <Select value={status} onChange={(e) => setStatus(e.target.value)} options={statusOptions} style={{ minWidth: 140 }} />
            <label className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
              <input
                type="checkbox"
                checked={noBom}
                onChange={(e) => setNoBom(e.target.checked)}
                className="w-4 h-4 accent-[var(--primary)]"
              />
              Chưa có BOM
            </label>
          </div>
        }
      />

      <div className="flex items-center justify-between gap-3 -mt-1 px-1">
        <CountBadge count={data?.length ?? 0} unit="SKU" />
        <span
          className="text-xs italic"
          style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}
        >
          SKU cần có BOM trước khi đưa vào kế hoạch sản xuất.
        </span>
      </div>

      {isLoading && <StateDisplay kind="loading" />}
      {isError && <StateDisplay kind="error" />}
      {!isLoading && !isError && (
        <>
          <DataTable
            columns={columns}
            rows={data ?? []}
            rowKey={(r) => r.sku_code}
            onRowClick={(r) => navigate(`/skus/${r.sku_code}`)}
            rowStyle={(r) =>
              r.status === 'Discontinued'
                ? { opacity: 0.7, background: 'var(--surface-container-low)' }
                : undefined
            }
            empty={
              <StateDisplay
                kind="empty"
                title="Không tìm thấy SKU"
                description="Thử điều chỉnh bộ lọc hoặc tạo SKU mới."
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
