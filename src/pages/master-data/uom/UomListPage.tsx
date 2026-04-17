import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageHeader } from '@/components/shared/PageHeader';
import { FilterToolbar } from '@/components/shared/FilterToolbar';
import { DataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { GlowStatusBadge } from '@/components/shared/GlowStatusBadge';
import { CodeBadge } from '@/components/shared/CodeBadge';
import { CountBadge } from '@/components/shared/CountBadge';
import { CrudModal } from '@/components/shared/CrudModal';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { StateDisplay } from '@/components/shared/StateDisplay';
import { UnderlineInput } from '@/components/shared/UnderlineInput';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { useToast } from '@/components/shared/ToastStack';
import { useUoms, type UomFilters } from '@/hooks/useUoms';
import { UOM_DEPENDENCIES } from '@/mocks/uoms';
import type { UomDto } from '@/types/batch1';

type ModalMode = { kind: 'closed' } | { kind: 'create' } | { kind: 'edit'; row: UomDto };

type DialogState =
  | { kind: 'none' }
  | { kind: 'dependency'; row: UomDto }
  | { kind: 'cascade'; row: UomDto };

export function UomListPage() {
  const [status, setStatus] = useState<UomFilters['status']>('all');
  const [search, setSearch] = useState('');
  const filters = useMemo<UomFilters>(() => ({ status, search }), [status, search]);
  const { data, isLoading, isError } = useUoms(filters);

  const [modal, setModal] = useState<ModalMode>({ kind: 'closed' });
  const [dialog, setDialog] = useState<DialogState>({ kind: 'none' });
  const { push } = useToast();

  const columns: DataTableColumn<UomDto>[] = [
    {
      key: 'uom_code',
      header: 'Mã',
      width: 120,
      render: (r) => <CodeBadge code={r.uom_code} />,
    },
    { key: 'uom_name', header: 'Tên (VN)' },
    { key: 'uom_name_en', header: 'Tên (EN)', width: 160 },
    {
      key: 'status',
      header: 'Trạng thái',
      width: 160,
      render: (r) => <GlowStatusBadge variant={r.status === 'Active' ? 'active' : 'inactive'} />,
    },
  ];

  const totalCount = data?.length ?? 0;

  return (
    <div className="flex flex-col gap-4">
      <Breadcrumb items={[{ label: 'Trang chủ', href: '/' }, { label: 'Đơn vị tính' }]} />
      <PageHeader
        title="Đơn vị tính"
        subtitle="Đơn vị đo lường chuẩn cho vật tư và sản xuất"
        actions={
          <Button variant="primary" onClick={() => setModal({ kind: 'create' })}>
            <Plus className="w-4 h-4" /> Thêm đơn vị
          </Button>
        }
      />

      <FilterToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Tìm theo mã hoặc tên..."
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
              onChange={(e) => setStatus(e.target.value as UomFilters['status'])}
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
        <CountBadge count={totalCount} unit="Đơn vị" />
        <span
          className="text-xs italic"
          style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}
        >
          Đơn vị tên EN dùng để đồng bộ Zoho Inventory.
        </span>
      </div>

      {isLoading ? (
        <StateDisplay kind="loading" />
      ) : isError ? (
        <StateDisplay kind="error" />
      ) : (
        <DataTable
          columns={columns}
          rows={data ?? []}
          rowKey={(r) => r.uom_code}
          onRowClick={(r) => setModal({ kind: 'edit', row: r })}
        />
      )}

      {modal.kind !== 'closed' && (
        <UomModal
          mode={modal.kind}
          initial={modal.kind === 'edit' ? modal.row : undefined}
          onClose={() => setModal({ kind: 'closed' })}
          onSaved={() => {
            push({ variant: 'success', title: 'Lưu thành công' });
            setModal({ kind: 'closed' });
          }}
          onRequestDeactivate={(row) => {
            const deps = UOM_DEPENDENCIES[row.uom_code];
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
          description={`Đơn vị tính ${dialog.row.uom_code} đang được sử dụng bởi:`}
          dependencies={UOM_DEPENDENCIES[dialog.row.uom_code] ?? []}
        />
      )}
      {dialog.kind === 'cascade' && (
        <ConfirmDialog
          open
          variant="cascade-warning"
          onClose={() => setDialog({ kind: 'none' })}
          onConfirm={() => {
            push({
              variant: 'success',
              title: `Đã ngừng hoạt động ${dialog.row.uom_code}`,
            });
          }}
          title="Xác nhận ngừng hoạt động"
          description={`Ngừng hoạt động Đơn vị tính ${dialog.row.uom_code}?`}
          cascadeMessage="Thao tác có thể hoàn tác sau này nếu cần."
        />
      )}
    </div>
  );
}

interface UomModalProps {
  mode: 'create' | 'edit';
  initial?: UomDto;
  onClose: () => void;
  onSaved: () => void;
  onRequestDeactivate: (row: UomDto) => void;
}

function UomModal({ mode, initial, onClose, onSaved, onRequestDeactivate }: UomModalProps) {
  const [code, setCode] = useState(initial?.uom_code ?? '');
  const [nameVi, setNameVi] = useState(initial?.uom_name ?? '');
  const [nameEn, setNameEn] = useState(initial?.uom_name_en ?? '');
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
    if (!code.trim() || !nameVi.trim()) return;
    onSaved();
  };

  return (
    <CrudModal
      open
      onClose={onClose}
      onSubmit={submit}
      title={mode === 'create' ? 'Thêm đơn vị tính' : 'Sửa đơn vị tính'}
    >
      <UnderlineInput
        label="Mã đơn vị"
        required
        value={code}
        onChange={(e) => setCode(e.target.value.toLowerCase().slice(0, 10))}
        placeholder="VD: kg"
        disabled={mode === 'edit'}
        maxLength={10}
      />
      <UnderlineInput
        label="Tên tiếng Việt"
        required
        value={nameVi}
        onChange={(e) => setNameVi(e.target.value)}
        placeholder="VD: Kilogram"
      />
      <UnderlineInput
        label="Tên tiếng Anh"
        value={nameEn}
        onChange={(e) => setNameEn(e.target.value)}
        placeholder="VD: kg"
        hint="Dùng cho đồng bộ Zoho Inventory"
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
