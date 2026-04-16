import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageHeader } from '@/components/shared/PageHeader';
import { FilterToolbar } from '@/components/shared/FilterToolbar';
import { DataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { GlowStatusBadge } from '@/components/shared/GlowStatusBadge';
import { CrudModal } from '@/components/shared/CrudModal';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { StateDisplay } from '@/components/shared/StateDisplay';
import { UnderlineInput } from '@/components/shared/UnderlineInput';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { useToast } from '@/components/shared/ToastStack';
import { useProductLines, type ProductLineFilters } from '@/hooks/useProductLines';
import { PRODUCT_LINE_DEPENDENCIES } from '@/mocks/product-lines';
import type { ProductLineDto } from '@/types/batch1';

type ModalMode =
  | { kind: 'closed' }
  | { kind: 'create' }
  | { kind: 'edit'; row: ProductLineDto };

type DialogState =
  | { kind: 'none' }
  | { kind: 'dependency'; row: ProductLineDto }
  | { kind: 'cascade'; row: ProductLineDto };

export function ProductLineListPage() {
  const [status, setStatus] = useState<ProductLineFilters['status']>('all');
  const filters = useMemo<ProductLineFilters>(() => ({ status }), [status]);
  const { data, isLoading, isError } = useProductLines(filters);

  const [modal, setModal] = useState<ModalMode>({ kind: 'closed' });
  const [dialog, setDialog] = useState<DialogState>({ kind: 'none' });
  const { push } = useToast();

  const columns: DataTableColumn<ProductLineDto>[] = [
    { key: 'product_line_code', header: 'Mã', width: 100 },
    { key: 'product_line_name', header: 'Tên dòng sản phẩm' },
    {
      key: 'status',
      header: 'Trạng thái',
      width: 160,
      render: (r) => <GlowStatusBadge variant={r.status === 'Active' ? 'active' : 'inactive'} />,
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <Breadcrumb items={[{ label: 'Trang chủ', href: '/' }, { label: 'Dòng sản phẩm' }]} />
      <PageHeader
        title="Dòng sản phẩm"
        actions={
          <Button variant="primary" onClick={() => setModal({ kind: 'create' })}>
            <Plus className="w-4 h-4" /> Thêm dòng SP
          </Button>
        }
      />

      <FilterToolbar
        filters={
          <Select
            value={status}
            onChange={(e) => setStatus(e.target.value as ProductLineFilters['status'])}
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
        <DataTable
          columns={columns}
          rows={data ?? []}
          rowKey={(r) => r.product_line_code}
          onRowClick={(r) => setModal({ kind: 'edit', row: r })}
        />
      )}

      {modal.kind !== 'closed' && (
        <ProductLineModal
          mode={modal.kind}
          initial={modal.kind === 'edit' ? modal.row : undefined}
          onClose={() => setModal({ kind: 'closed' })}
          onSaved={() => {
            push({ variant: 'success', title: 'Lưu thành công' });
            setModal({ kind: 'closed' });
          }}
          onRequestDeactivate={(row) => {
            const deps = PRODUCT_LINE_DEPENDENCIES[row.product_line_code];
            if (deps && deps.length > 0) {
              setModal({ kind: 'closed' });
              setDialog({ kind: 'dependency', row });
            } else {
              setModal({ kind: 'closed' });
              setDialog({ kind: 'cascade', row });
            }
          }}
        />
      )}

      {dialog.kind === 'dependency' && (
        <ConfirmDialog
          open
          variant="dependency-warning"
          onClose={() => setDialog({ kind: 'none' })}
          title="Không thể ngừng hoạt động"
          description={`Dòng sản phẩm ${dialog.row.product_line_code} đang được sử dụng bởi:`}
          dependencies={PRODUCT_LINE_DEPENDENCIES[dialog.row.product_line_code] ?? []}
        />
      )}
      {dialog.kind === 'cascade' && (
        <ConfirmDialog
          open
          variant="cascade-warning"
          onClose={() => setDialog({ kind: 'none' })}
          onConfirm={() =>
            push({
              variant: 'success',
              title: `Đã ngừng hoạt động ${dialog.row.product_line_code}`,
            })
          }
          title="Xác nhận ngừng hoạt động"
          description={`Ngừng hoạt động Dòng sản phẩm ${dialog.row.product_line_code}?`}
          cascadeMessage="Thao tác có thể hoàn tác sau này nếu cần."
        />
      )}
    </div>
  );
}

interface ProductLineModalProps {
  mode: 'create' | 'edit';
  initial?: ProductLineDto;
  onClose: () => void;
  onSaved: () => void;
  onRequestDeactivate: (row: ProductLineDto) => void;
}

function ProductLineModal({
  mode,
  initial,
  onClose,
  onSaved,
  onRequestDeactivate,
}: ProductLineModalProps) {
  const [code, setCode] = useState(initial?.product_line_code ?? '');
  const [name, setName] = useState(initial?.product_line_name ?? '');
  const [active, setActive] = useState(initial ? initial.status === 'Active' : true);

  const handleToggle = (next: boolean) => {
    if (!initial) {
      setActive(next);
      return;
    }
    if (next) {
      setActive(true);
      return;
    }
    onRequestDeactivate(initial);
  };

  const submit = () => {
    if (!code.trim() || !name.trim()) return;
    onSaved();
  };

  return (
    <CrudModal
      open
      onClose={onClose}
      onSubmit={submit}
      title={mode === 'create' ? 'Thêm dòng sản phẩm' : 'Sửa dòng sản phẩm'}
    >
      <UnderlineInput
        label="Mã dòng SP"
        required
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 1))}
        placeholder="VD: U"
        disabled={mode === 'edit'}
        maxLength={1}
      />
      <UnderlineInput
        label="Tên dòng SP"
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="VD: Sữa tiệt trùng (UHT)"
      />
      {mode === 'edit' && (
        <div className="flex items-center justify-between py-1">
          <span
            className="text-base font-medium"
            style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}
          >
            Trạng thái
          </span>
          <div className="flex items-center gap-2">
            <span className="text-sm" style={{ color: 'var(--on-surface-muted)' }}>
              {active ? 'Hoạt động' : 'Ngừng HĐ'}
            </span>
            <Switch checked={active} onCheckedChange={handleToggle} />
          </div>
        </div>
      )}
    </CrudModal>
  );
}
