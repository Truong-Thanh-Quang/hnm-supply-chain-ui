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
import { useMerchants, type MerchantFilters } from '@/hooks/useMerchants';
import { MERCHANT_DEPENDENCIES } from '@/mocks/merchants';
import type { MerchantDto } from '@/types/batch1';

type ModalMode = { kind: 'closed' } | { kind: 'create' } | { kind: 'edit'; row: MerchantDto };

type DialogState =
  | { kind: 'none' }
  | { kind: 'dependency'; row: MerchantDto }
  | { kind: 'cascade'; row: MerchantDto };

export function MerchantListPage() {
  const [status, setStatus] = useState<MerchantFilters['status']>('all');
  const [search, setSearch] = useState('');
  const filters = useMemo<MerchantFilters>(() => ({ status, search }), [status, search]);
  const { data, isLoading, isError } = useMerchants(filters);

  const [modal, setModal] = useState<ModalMode>({ kind: 'closed' });
  const [dialog, setDialog] = useState<DialogState>({ kind: 'none' });
  const { push } = useToast();

  const columns: DataTableColumn<MerchantDto>[] = [
    {
      key: 'merchant_code',
      header: 'Mã',
      width: 120,
      render: (r) => <CodeBadge code={r.merchant_code} />,
    },
    { key: 'merchant_name', header: 'Tên thương nhân' },
    {
      key: 'status',
      header: 'Trạng thái',
      width: 160,
      render: (r) => (
        <GlowStatusBadge variant={r.status === 'Active' ? 'active' : 'inactive'} />
      ),
    },
  ];

  const totalCount = data?.length ?? 0;

  return (
    <div className="flex flex-col gap-4">
      <Breadcrumb items={[{ label: 'Trang chủ', href: '/' }, { label: 'Thương nhân' }]} />
      <PageHeader
        title="Thương nhân"
        subtitle="Danh mục thương nhân gia công (OEM/ODM)"
        actions={
          <Button variant="primary" onClick={() => setModal({ kind: 'create' })}>
            <Plus className="w-4 h-4" /> Thêm thương nhân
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
              onChange={(e) => setStatus(e.target.value as MerchantFilters['status'])}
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
        <CountBadge count={totalCount} unit="Thương nhân" />
        <span
          className="text-xs italic"
          style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}
        >
          Click dòng để sửa. 13 thương nhân Phase 1 là cố định.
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
            rowKey={(r) => r.merchant_code}
            onRowClick={(r) => setModal({ kind: 'edit', row: r })}
          />
          <div
            className="flex justify-between items-center text-sm px-1"
            style={{ color: 'var(--on-surface-muted)' }}
          >
            <span>Hiển thị 1–{data?.length ?? 0} / {data?.length ?? 0}</span>
          </div>
        </>
      )}

      {modal.kind !== 'closed' && (
        <MerchantModal
          mode={modal.kind}
          initial={modal.kind === 'edit' ? modal.row : undefined}
          onClose={() => setModal({ kind: 'closed' })}
          onRequestDeactivate={(row) => {
            const deps = MERCHANT_DEPENDENCIES[row.merchant_code];
            if (deps && deps.length > 0) {
              setModal({ kind: 'closed' });
              setDialog({ kind: 'dependency', row });
            } else {
              setModal({ kind: 'closed' });
              setDialog({ kind: 'cascade', row });
            }
          }}
          onSaved={() => {
            push({ variant: 'success', title: 'Lưu thành công' });
            setModal({ kind: 'closed' });
          }}
        />
      )}

      {dialog.kind === 'dependency' && (
        <ConfirmDialog
          open
          variant="dependency-warning"
          onClose={() => setDialog({ kind: 'none' })}
          title="Không thể ngừng hoạt động"
          description={`Thương nhân ${dialog.row.merchant_code} đang được sử dụng bởi:`}
          dependencies={MERCHANT_DEPENDENCIES[dialog.row.merchant_code] ?? []}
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
              title: `Đã ngừng hoạt động ${dialog.row.merchant_code}`,
            });
          }}
          title="Xác nhận ngừng hoạt động"
          description={`Ngừng hoạt động Thương nhân ${dialog.row.merchant_code}?`}
          cascadeMessage="Thao tác có thể hoàn tác sau này nếu cần."
          confirmLabel="Xác nhận"
        />
      )}
    </div>
  );
}

interface MerchantModalProps {
  mode: 'create' | 'edit';
  initial?: MerchantDto;
  onClose: () => void;
  onSaved: () => void;
  onRequestDeactivate: (row: MerchantDto) => void;
}

function MerchantModal({ mode, initial, onClose, onSaved, onRequestDeactivate }: MerchantModalProps) {
  const [code, setCode] = useState(initial?.merchant_code ?? '');
  const [name, setName] = useState(initial?.merchant_name ?? '');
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
      title={mode === 'create' ? 'Thêm thương nhân' : 'Sửa thương nhân'}
    >
      <UnderlineInput
        label="Mã thương nhân"
        required
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 3))}
        placeholder="VD: TST"
        disabled={mode === 'edit'}
        maxLength={3}
      />
      <UnderlineInput
        label="Tên thương nhân"
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="VD: Test Corp"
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
            <span
              className="text-sm"
              style={{ color: 'var(--on-surface-muted)' }}
            >
              {active ? 'Hoạt động' : 'Ngừng HĐ'}
            </span>
            <Switch checked={active} onCheckedChange={handleToggle} />
          </div>
        </div>
      )}
    </CrudModal>
  );
}
