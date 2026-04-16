import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageHeader } from '@/components/shared/PageHeader';
import { FormSection } from '@/components/shared/FormSection';
import { GlowStatusBadge } from '@/components/shared/GlowStatusBadge';
import { CategoryBadge } from '@/components/shared/CategoryBadge';
import { DataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { StateDisplay } from '@/components/shared/StateDisplay';
import { Button } from '@/components/ui/Button';
import { useSupplier, useSupplierMaterials } from '@/hooks/useSuppliers';
import { SUPPLIER_DEPENDENCIES } from '@/mocks/suppliers';
import { ROUTES } from '@/lib/routes';
import { formatNumber, formatDateTime } from '@/lib/utils';
import type { MaterialSupplierRow } from '@/types/batch1';

function LabelValue({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span
        className="text-sm font-medium"
        style={{ color: 'var(--on-surface-muted)' }}
      >
        {label}
      </span>
      <span
        className="text-sm font-medium"
        style={{ color: 'var(--on-surface)', lineHeight: 1.6 }}
      >
        {value ?? <span style={{ color: 'var(--on-surface-subtle)' }}>—</span>}
      </span>
    </div>
  );
}

export function SupplierDetailPage() {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const supplierQuery = useSupplier(code);
  const materialsQuery = useSupplierMaterials(code);
  const [dialogOpen, setDialogOpen] = useState(false);

  if (supplierQuery.isLoading || materialsQuery.isLoading) return <StateDisplay kind="loading" />;
  if (supplierQuery.isError || !supplierQuery.data) return <StateDisplay kind="error" />;

  const supplier = supplierQuery.data;
  const materials = materialsQuery.data ?? [];
  const dependencies = SUPPLIER_DEPENDENCIES[supplier.supplier_code] ?? [];

  const materialColumns: DataTableColumn<MaterialSupplierRow>[] = [
    { key: 'material_code', header: 'Mã NVL', width: 120 },
    { key: 'material_name', header: 'Tên NVL' },
    {
      key: 'category',
      header: 'Nhóm',
      width: 120,
      render: (r) => <CategoryBadge variant={r.category} />,
    },
    {
      key: 'price_vnd',
      header: 'Giá (VND)',
      width: 130,
      align: 'right',
      render: (r) =>
        r.price_vnd === null ? (
          <span style={{ color: 'var(--on-surface-subtle)' }}>—</span>
        ) : (
          formatNumber(r.price_vnd)
        ),
    },
    {
      key: 'lead_time_text',
      header: 'Lead time',
      width: 120,
      render: (r) => r.lead_time_text ?? <span style={{ color: 'var(--on-surface-subtle)' }}>—</span>,
    },
    {
      key: 'is_primary',
      header: 'NCC chính',
      width: 120,
      align: 'center',
      render: (r) =>
        r.is_primary ? (
          <CheckCircle2 className="inline-block w-4 h-4" style={{ color: 'var(--success)' }} aria-label="NCC chính" />
        ) : (
          <span style={{ color: 'var(--on-surface-subtle)' }}>—</span>
        ),
    },
    {
      key: 'status',
      header: 'Trạng thái',
      width: 140,
      render: (r) => <GlowStatusBadge variant={r.status === 'Active' ? 'active' : 'inactive'} />,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumb
        items={[
          { label: 'Trang chủ', href: '/' },
          { label: 'Nhà cung cấp', href: ROUTES.suppliers },
          { label: supplier.supplier_name },
        ]}
      />

      <PageHeader
        title={supplier.supplier_name}
        status={<GlowStatusBadge variant={supplier.status === 'Active' ? 'active' : 'inactive'} />}
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() =>
                navigate(ROUTES.supplierEdit.replace(':code', supplier.supplier_code))
              }
            >
              Sửa
            </Button>
            <button
              onClick={() => setDialogOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-lg font-medium h-10 px-4 text-sm transition-colors"
              style={{
                background: 'transparent',
                border: '1px solid var(--error)',
                color: 'var(--error)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--error-container)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
              }}
            >
              Ngừng HĐ
            </button>
          </>
        }
      />

      <FormSection title="Thông tin nhà cung cấp">
        <div className="grid grid-cols-2 gap-4">
          <LabelValue label="Mã NCC" value={supplier.supplier_code} />
          <LabelValue label="Email" value={supplier.email} />
          <LabelValue label="Tên" value={supplier.supplier_name} />
          <LabelValue label="Mã số thuế" value={supplier.tax_code} />
          <LabelValue label="Người liên hệ" value={supplier.contact_person} />
          <LabelValue label="Ghi chú" value={supplier.note} />
          <LabelValue label="Số điện thoại" value={supplier.phone} />
          <LabelValue
            label="Ngày tạo"
            value={supplier.created_at ? formatDateTime(supplier.created_at) : null}
          />
        </div>
      </FormSection>

      <FormSection
        title="Danh sách NVL cung cấp"
        description="Dữ liệu từ Material_Supplier. Chỉ xem."
      >
        <DataTable
          columns={materialColumns}
          rows={materials}
          rowKey={(r) => r.material_code}
          empty={
            <div className="text-center py-10 text-sm" style={{ color: 'var(--on-surface-subtle)' }}>
              NCC chưa được gán cho NVL nào.
            </div>
          }
        />
      </FormSection>

      {dialogOpen && (
        <ConfirmDialog
          open
          variant={dependencies.length > 0 ? 'dependency-warning' : 'cascade-warning'}
          onClose={() => setDialogOpen(false)}
          onConfirm={() => {
            /* mock: would dispatch deactivate */
          }}
          title={
            dependencies.length > 0
              ? 'Không thể ngừng hoạt động'
              : 'Xác nhận ngừng hoạt động'
          }
          description={
            dependencies.length > 0
              ? `Nhà cung cấp ${supplier.supplier_code} đang được liên kết với:`
              : `Ngừng hoạt động Nhà cung cấp ${supplier.supplier_code}?`
          }
          dependencies={dependencies.length > 0 ? dependencies : undefined}
          cascadeMessage={
            dependencies.length > 0
              ? undefined
              : 'Vui lòng gỡ các liên kết NVL trước khi thao tác nếu có.'
          }
        />
      )}
    </div>
  );
}
