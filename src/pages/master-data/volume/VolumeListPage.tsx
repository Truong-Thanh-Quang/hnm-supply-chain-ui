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
import { useVolumes, type VolumeFilters } from '@/hooks/useVolumes';
import { VOLUME_DEPENDENCIES, computeKgPerCarton } from '@/mocks/volumes';
import type { VolumeDto } from '@/types/batch1';
import { formatNumber } from '@/lib/utils';

type ModalMode = { kind: 'closed' } | { kind: 'create' } | { kind: 'edit'; row: VolumeDto };

type DialogState =
  | { kind: 'none' }
  | { kind: 'dependency'; row: VolumeDto }
  | { kind: 'cascade'; row: VolumeDto };

export function VolumeListPage() {
  const [status, setStatus] = useState<VolumeFilters['status']>('all');
  const [search, setSearch] = useState('');
  const filters = useMemo<VolumeFilters>(() => ({ status, search }), [status, search]);
  const { data, isLoading, isError } = useVolumes(filters);

  const [modal, setModal] = useState<ModalMode>({ kind: 'closed' });
  const [dialog, setDialog] = useState<DialogState>({ kind: 'none' });
  const { push } = useToast();

  const columns: DataTableColumn<VolumeDto>[] = [
    {
      key: 'volume_code',
      header: 'Mã',
      width: 80,
      render: (r) => <CodeBadge code={r.volume_code} />,
    },
    { key: 'volume_label', header: 'Nhãn', width: 160 },
    {
      key: 'units_per_carton',
      header: 'Số hộp/thùng',
      width: 160,
      align: 'right',
      render: (r) => formatNumber(r.units_per_carton),
    },
    {
      key: 'kg_per_carton',
      header: (
        <div className="flex flex-col items-end">
          <span>Kg/thùng</span>
          <span
            className="text-xs italic font-normal"
            style={{ color: 'var(--on-surface-muted)' }}
          >
            (tự tính)
          </span>
        </div>
      ),
      width: 160,
      align: 'right',
      render: (r) => r.kg_per_carton.toFixed(2),
    },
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
      <Breadcrumb items={[{ label: 'Trang chủ', href: '/' }, { label: 'Thể tích' }]} />
      <PageHeader
        title="Thể tích / Khối lượng"
        subtitle="Quy cách đóng gói — số hộp và khối lượng quy đổi mỗi thùng"
        actions={
          <Button variant="primary" onClick={() => setModal({ kind: 'create' })}>
            <Plus className="w-4 h-4" /> Thêm thể tích
          </Button>
        }
      />

      <FilterToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Tìm theo mã hoặc nhãn..."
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
              onChange={(e) => setStatus(e.target.value as VolumeFilters['status'])}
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
        <CountBadge count={totalCount} unit="Quy cách" />
        <span
          className="text-xs italic"
          style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}
        >
          Kg/thùng tự tính dựa trên nhãn thể tích và số hộp/thùng.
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
          rowKey={(r) => r.volume_code}
          onRowClick={(r) => setModal({ kind: 'edit', row: r })}
        />
      )}

      {modal.kind !== 'closed' && (
        <VolumeModal
          mode={modal.kind}
          initial={modal.kind === 'edit' ? modal.row : undefined}
          onClose={() => setModal({ kind: 'closed' })}
          onSaved={() => {
            push({ variant: 'success', title: 'Lưu thành công' });
            setModal({ kind: 'closed' });
          }}
          onRequestDeactivate={(row) => {
            const deps = VOLUME_DEPENDENCIES[row.volume_code];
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
          description={`Thể tích ${dialog.row.volume_code}-${dialog.row.volume_label} đang được sử dụng bởi:`}
          dependencies={VOLUME_DEPENDENCIES[dialog.row.volume_code] ?? []}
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
              title: `Đã ngừng hoạt động ${dialog.row.volume_code}`,
            })
          }
          title="Xác nhận ngừng hoạt động"
          description={`Ngừng hoạt động Thể tích ${dialog.row.volume_code}?`}
          cascadeMessage="Thao tác có thể hoàn tác sau này nếu cần."
        />
      )}
    </div>
  );
}

interface VolumeModalProps {
  mode: 'create' | 'edit';
  initial?: VolumeDto;
  onClose: () => void;
  onSaved: () => void;
  onRequestDeactivate: (row: VolumeDto) => void;
}

function VolumeModal({ mode, initial, onClose, onSaved, onRequestDeactivate }: VolumeModalProps) {
  const [code, setCode] = useState(initial?.volume_code ?? '');
  const [label, setLabel] = useState(initial?.volume_label ?? '');
  const [units, setUnits] = useState<number>(initial?.units_per_carton ?? 48);
  const [active, setActive] = useState(initial ? initial.status === 'Active' : true);

  const kg = computeKgPerCarton(label, units);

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
    if (!code.trim() || !label.trim() || !Number.isFinite(units)) return;
    onSaved();
  };

  return (
    <CrudModal
      open
      onClose={onClose}
      onSubmit={submit}
      title={mode === 'create' ? 'Thêm thể tích' : 'Sửa thể tích'}
    >
      <UnderlineInput
        label="Mã thể tích"
        required
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 1))}
        placeholder="VD: S"
        disabled={mode === 'edit'}
        maxLength={1}
      />
      <UnderlineInput
        label="Nhãn"
        required
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        placeholder="VD: 330ml"
      />
      <UnderlineInput
        label="Số hộp/thùng"
        required
        type="number"
        value={units}
        onChange={(e) => setUnits(e.target.value === '' ? 0 : Number(e.target.value))}
      />
      <div className="flex flex-col gap-1.5">
        <span
          className="text-base font-medium"
          style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}
        >
          Kg/thùng <span className="text-xs italic" style={{ color: 'var(--on-surface-muted)' }}>(tự tính)</span>
        </span>
        <div
          className="rounded-md px-3 py-2 text-sm"
          style={{
            background: 'var(--surface-container)',
            color: 'var(--on-surface-muted)',
            fontFamily: 'var(--font-body)',
          }}
        >
          {kg === null ? '—' : `${kg.toFixed(2)} kg`}
        </div>
      </div>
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
