import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageHeader } from '@/components/shared/PageHeader';
import { FormSection } from '@/components/shared/FormSection';
import { GlowStatusBadge } from '@/components/shared/GlowStatusBadge';
import { CategoryBadge } from '@/components/shared/CategoryBadge';
import { StockCards } from '@/components/shared/StockCards';
import { SupplierSubform, type SupplierRow } from '@/components/shared/SupplierSubform';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { StateDisplay } from '@/components/shared/StateDisplay';
import { Button } from '@/components/ui/Button';
import { Switch } from '@/components/ui/Switch';
import { Select } from '@/components/ui/Select';
import { UnderlineInput } from '@/components/shared/UnderlineInput';
import { useToast } from '@/components/shared/ToastStack';
import { useMaterial, useMaterialSuppliers } from '@/hooks/useMaterials';
import { dbCategoryToVariant } from '@/types/batch2';
import { ROUTES } from '@/lib/routes';
import { formatDateTime } from '@/lib/utils';
import type { EntityStatus } from '@/types/batch1';
import type { MaterialDto } from '@/types/batch2';

// Active suppliers available for selection in the subform
const ACTIVE_SUPPLIER_OPTIONS = [
  { supplier_code: 'NCC01', supplier_name: 'Công ty TNHH Nguyên liệu ABC' },
  { supplier_code: 'NCC02', supplier_name: 'Công ty CP Bao bì Đại Việt' },
  { supplier_code: 'NCC03', supplier_name: 'Công ty Phụ gia TP Sài Gòn' },
  { supplier_code: 'NCC04', supplier_name: 'Công ty TNHH Ống hút Xanh' },
  { supplier_code: 'NCC05', supplier_name: 'Công ty TNHH Đại Gia Phúc' },
];

// Editable fields (code, category, unit are locked)
interface EditForm {
  material_name: string;
  safety_stock: number;
  packaging_spec: string;
  shelf_life_days: number | '';
  status: EntityStatus;
}

function toEditForm(d: MaterialDto): EditForm {
  return {
    material_name: d.material_name,
    safety_stock: d.safety_stock,
    packaging_spec: d.packaging_spec ?? '',
    shelf_life_days: d.shelf_life_days ?? '',
    status: d.status,
  };
}

function LabelValue({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-sm" style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}>
        {label}
      </span>
      <span className="text-sm font-medium" style={{ color: 'var(--on-surface)', lineHeight: 1.6, fontFamily: 'var(--font-body)' }}>
        {value ?? <span style={{ color: 'var(--on-surface-subtle)' }}>—</span>}
      </span>
    </div>
  );
}

export function MaterialDetailPage() {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const { push } = useToast();

  const materialQuery = useMaterial(code);
  const suppliersQuery = useMaterialSuppliers(code);

  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState<EditForm>({ material_name: '', safety_stock: 0, packaging_spec: '', shelf_life_days: '', status: 'Active' });
  const [initialForm, setInitialForm] = useState<EditForm>(form);
  const [supplierRows, setSupplierRows] = useState<SupplierRow[]>([]);
  const [initialSupplierRows, setInitialSupplierRows] = useState<SupplierRow[]>([]);
  const [deactivateOpen, setDeactivateOpen] = useState(false);

  useEffect(() => {
    if (materialQuery.data) {
      const f = toEditForm(materialQuery.data);
      setForm(f);
      setInitialForm(f);
    }
  }, [materialQuery.data]);

  useEffect(() => {
    if (suppliersQuery.data) {
      const rows: SupplierRow[] = suppliersQuery.data.map((s) => ({
        id: s.id,
        supplier_code: s.supplier_code,
        supplier_name: s.supplier_name,
        unit_price: s.unit_price,
        lead_time_note: s.lead_time_note ?? '',
        is_primary: s.is_primary,
      }));
      setSupplierRows(rows);
      setInitialSupplierRows(rows);
    }
  }, [suppliersQuery.data]);

  const set = <K extends keyof EditForm>(key: K, value: EditForm[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleCancel = () => {
    setForm(initialForm);
    setSupplierRows(initialSupplierRows);
    setEditMode(false);
  };

  const handleSave = () => {
    if (!form.material_name.trim()) {
      push({ variant: 'error', title: 'Thiếu tên NVL', description: 'Vui lòng nhập Tên NVL.' });
      return;
    }
    push({ variant: 'success', title: 'Lưu thành công' });
    setInitialForm(form);
    setInitialSupplierRows(supplierRows);
    setEditMode(false);
  };

  const material = materialQuery.data;

  if (materialQuery.isLoading || suppliersQuery.isLoading) return <StateDisplay kind="loading" />;
  if (materialQuery.isError || !material) return <StateDisplay kind="error" />;

  const stockSnapshot = {
    onHand: material.current_stock_qty,
    inTransit: material.stock_in_transit,
    atSupplier: material.stock_at_supplier,
    safetyStock: material.safety_stock,
    uom: material.unit,
    syncedAt: material.stock_updated_at,
    state: (material.stock_updated_at ? 'fresh' : 'never-synced') as import('@/components/shared/StockCards').StockState,
  };

  const syncLabel = material.stock_updated_at
    ? `Cập nhật: ${formatDateTime(material.stock_updated_at)} · Nguồn: Zoho Inventory`
    : 'Chưa đồng bộ';

  // breadcrumb changes based on edit mode
  const breadcrumbs = editMode
    ? [
        { label: 'Trang chủ', href: '/' },
        { label: 'Nguyên vật liệu', href: ROUTES.materials },
        { label: material.material_name, href: ROUTES.materialDetail.replace(':code', material.material_code) },
        { label: 'Sửa' },
      ]
    : [
        { label: 'Trang chủ', href: '/' },
        { label: 'Nguyên vật liệu', href: ROUTES.materials },
        { label: material.material_name },
      ];

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumb items={breadcrumbs} />

      <PageHeader
        title={form.material_name || material.material_name}
        status={<GlowStatusBadge variant={form.status === 'Active' ? 'active' : 'inactive'} />}
        actions={
          editMode ? (
            <>
              <Button variant="secondary" onClick={handleCancel}>Huỷ</Button>
              <Button variant="primary" onClick={handleSave}>Lưu</Button>
            </>
          ) : (
            <>
              <Button variant="secondary" onClick={() => setEditMode(true)}>Sửa</Button>
              <button
                onClick={() => setDeactivateOpen(true)}
                className="inline-flex items-center justify-center gap-2 rounded-lg font-medium h-10 px-4 text-sm transition-colors"
                style={{
                  background: 'transparent',
                  border: '1px solid var(--error)',
                  color: 'var(--error)',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--error-container)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
              >
                Ngừng HĐ
              </button>
            </>
          )
        }
      />

      {/* ── Section 1: Thông tin chung ──────────────────────────────────── */}
      <FormSection title="Thông tin chung">
        <div className="grid grid-cols-2 gap-6">
          {/* Left column */}
          <div className="flex flex-col gap-4">
            <LabelValue label="Mã NVL" value={material.material_code} />

            {editMode ? (
              <UnderlineInput
                label="Tên NVL"
                required
                value={form.material_name}
                onChange={(e) => set('material_name', e.target.value)}
              />
            ) : (
              <LabelValue label="Tên NVL" value={material.material_name} />
            )}

            <div className="flex flex-col gap-1.5">
              <span className="text-base font-medium" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
                Nhóm
              </span>
              {editMode ? (
                <div className="flex items-center gap-4 pt-1">
                  {(['NL_Chinh', 'Phu_Gia', 'Bao_Bi'] as const).map((cat) => (
                    <label
                      key={cat}
                      className="flex items-center gap-1.5 text-sm cursor-not-allowed select-none"
                      style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}
                    >
                      <input
                        type="radio"
                        name="category"
                        value={cat}
                        checked={material.category === cat}
                        disabled
                        style={{ accentColor: 'var(--primary)' }}
                      />
                      {cat === 'NL_Chinh' ? 'N1 — NL chính' : cat === 'Phu_Gia' ? 'N2 — Phụ gia' : 'N3 — Bao bì'}
                    </label>
                  ))}
                </div>
              ) : (
                <CategoryBadge variant={dbCategoryToVariant(material.category)} />
              )}
            </div>

            {editMode ? (
              <Select
                label="Đơn vị tính"
                value={material.unit}
                disabled
                options={[
                  { value: material.unit, label: `${material.unit_display} (${material.unit})` },
                ]}
              />
            ) : (
              <LabelValue label="Đơn vị tính" value={`${material.unit_display} (${material.unit})`} />
            )}
          </div>

          {/* Right column */}
          <div className="flex flex-col gap-4">
            {editMode ? (
              <UnderlineInput
                label="Tồn an toàn"
                type="number"
                min={0}
                value={String(form.safety_stock)}
                onChange={(e) => set('safety_stock', Number(e.target.value))}
                trailing={<span className="text-xs">{material.unit}</span>}
              />
            ) : (
              <LabelValue label="Tồn an toàn" value={`${material.safety_stock} ${material.unit}`} />
            )}

            {editMode ? (
              <UnderlineInput
                label="Quy cách bao gói"
                value={form.packaging_spec}
                onChange={(e) => set('packaging_spec', e.target.value)}
                placeholder="VD: Bao 25kg"
              />
            ) : (
              <LabelValue label="Quy cách bao gói" value={material.packaging_spec} />
            )}

            {editMode ? (
              <UnderlineInput
                label="Hạn sử dụng (ngày)"
                type="number"
                min={0}
                value={String(form.shelf_life_days)}
                onChange={(e) =>
                  set('shelf_life_days', e.target.value === '' ? '' : Number(e.target.value))
                }
              />
            ) : (
              <LabelValue label="Hạn sử dụng (ngày)" value={material.shelf_life_days ?? null} />
            )}

            <div className="flex items-center justify-between py-1">
              <span className="text-base font-medium" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
                Trạng thái
              </span>
              {editMode ? (
                <div className="flex items-center gap-2">
                  <span className="text-sm" style={{ color: 'var(--on-surface-muted)' }}>
                    {form.status === 'Active' ? 'Hoạt động' : 'Ngừng HĐ'}
                  </span>
                  <Switch
                    checked={form.status === 'Active'}
                    onCheckedChange={(next) => set('status', next ? 'Active' : 'Inactive')}
                  />
                </div>
              ) : (
                <GlowStatusBadge variant={material.status === 'Active' ? 'active' : 'inactive'} />
              )}
            </div>
          </div>
        </div>
      </FormSection>

      {/* ── Section 2: Tồn kho (always read-only) ───────────────────────── */}
      <FormSection
        title="Tồn kho"
        description={syncLabel}
      >
        <StockCards data={stockSnapshot} />
      </FormSection>

      {/* ── Section 3: Nhà cung cấp ──────────────────────────────────────── */}
      <FormSection
        title="Nhà cung cấp"
        actions={
          editMode ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                setSupplierRows((prev) => [
                  ...prev,
                  {
                    id: crypto.randomUUID(),
                    supplier_code: '',
                    supplier_name: '',
                    unit_price: null,
                    lead_time_note: '',
                    is_primary: prev.length === 0,
                  },
                ])
              }
            >
              + Thêm dòng NCC
            </Button>
          ) : undefined
        }
      >
        <SupplierSubform
          rows={supplierRows}
          onChange={setSupplierRows}
          supplierOptions={ACTIVE_SUPPLIER_OPTIONS}
          readOnly={!editMode}
        />
      </FormSection>

      {/* ── Deactivate Dialog ─────────────────────────────────────────────── */}
      {deactivateOpen && (
        <ConfirmDialog
          open
          variant="cascade-warning"
          onClose={() => setDeactivateOpen(false)}
          onConfirm={() => {
            push({ variant: 'success', title: 'Đã ngừng hoạt động NVL.' });
            navigate(ROUTES.materials);
          }}
          title="Xác nhận ngừng hoạt động"
          description={`Ngừng hoạt động NVL ${material.material_code} — ${material.material_name}?`}
          cascadeMessage={
            <div>
              <div className="font-medium mb-1">Tác động kèm theo:</div>
              <ul className="list-disc ml-5 space-y-1 text-sm">
                <li>{supplierRows.length} liên kết Nhà cung cấp sẽ bị ngừng theo</li>
                <li>Dữ liệu giữ lại phục vụ audit</li>
              </ul>
              <p className="italic text-xs mt-2" style={{ color: 'var(--on-surface-muted)' }}>
                Có thể kích hoạt lại sau.
              </p>
            </div>
          }
          confirmLabel="Xác nhận"
        />
      )}
    </div>
  );
}
