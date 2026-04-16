import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { XCircle } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageHeader } from '@/components/shared/PageHeader';
import { FormSection } from '@/components/shared/FormSection';
import { SupplierSubform, type SupplierRow } from '@/components/shared/SupplierSubform';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { UnderlineInput } from '@/components/shared/UnderlineInput';
import { Button } from '@/components/ui/Button';
import { Switch } from '@/components/ui/Switch';
import { Select } from '@/components/ui/Select';
import { useToast } from '@/components/shared/ToastStack';
import type { MaterialDbCategory } from '@/types/batch2';
import { categoryToPrefix } from '@/types/batch2';
import { MOCK_MATERIAL_LIST } from '@/mocks/materials';
import { ROUTES } from '@/lib/routes';
import type { EntityStatus } from '@/types/batch1';

// ─── UoM options (from D16) ───────────────────────────────────────────
const UOM_OPTIONS = [
  { value: 'kg', label: 'Kilogram (kg)' },
  { value: 'lit', label: 'Lít (lit)' },
  { value: 'gam', label: 'Gram (gam)' },
  { value: 'cai', label: 'Cái (cai)' },
  { value: 'cuon', label: 'Cuộn (cuon)' },
  { value: 'hop', label: 'Hộp (hop)' },
];

// ─── Active suppliers ─────────────────────────────────────────────────
const ACTIVE_SUPPLIER_OPTIONS = [
  { supplier_code: 'NCC01', supplier_name: 'Công ty TNHH Nguyên liệu ABC' },
  { supplier_code: 'NCC02', supplier_name: 'Công ty CP Bao bì Đại Việt' },
  { supplier_code: 'NCC03', supplier_name: 'Công ty Phụ gia TP Sài Gòn' },
  { supplier_code: 'NCC04', supplier_name: 'Công ty TNHH Ống hút Xanh' },
];

// ─── Form state ───────────────────────────────────────────────────────
interface FormState {
  category: MaterialDbCategory | '';
  material_code: string;
  material_name: string;
  unit: string;
  safety_stock: string;
  packaging_spec: string;
  shelf_life_days: string;
  status: EntityStatus;
}

const EMPTY_FORM: FormState = {
  category: '',
  material_code: '',
  material_name: '',
  unit: '',
  safety_stock: '0',
  packaging_spec: '',
  shelf_life_days: '',
  status: 'Active',
};

// ─── Validation ───────────────────────────────────────────────────────
interface ValidationErrors {
  category?: string;
  material_code?: string;
  material_name?: string;
  unit?: string;
  suppliers?: string;
}

function validate(form: FormState, suppliers: SupplierRow[]): ValidationErrors {
  const errs: ValidationErrors = {};
  if (!form.category) {
    errs.category = 'Vui lòng chọn nhóm NVL.';
  }
  if (!form.material_code.trim()) {
    errs.material_code = 'Mã NVL không được để trống.';
  } else if (form.category && !form.material_code.startsWith(categoryToPrefix(form.category as MaterialDbCategory))) {
    errs.material_code = `Mã phải bắt đầu bằng ${categoryToPrefix(form.category as MaterialDbCategory)}.`;
  } else if (MOCK_MATERIAL_LIST.some((r) => r.material_code === form.material_code.trim())) {
    errs.material_code = `Mã "${form.material_code}" đã tồn tại.`;
  }
  if (!form.material_name.trim()) {
    errs.material_name = 'Tên NVL không được để trống.';
  } else if (form.material_name.trim().length > 200) {
    errs.material_name = 'Tên NVL tối đa 200 ký tự.';
  }
  if (!form.unit) {
    errs.unit = 'Vui lòng chọn đơn vị tính.';
  }
  // Supplier validation
  if (suppliers.length > 0) {
    const missingCode = suppliers.some((s) => !s.supplier_code);
    if (missingCode) {
      errs.suppliers = 'Mỗi dòng NCC phải chọn mã NCC.';
    }
    const codes = suppliers.map((s) => s.supplier_code);
    const hasDuplicates = new Set(codes).size !== codes.length;
    if (hasDuplicates) {
      errs.suppliers = 'Mỗi NCC chỉ được gán một lần.';
    }
    const negativePrice = suppliers.some((s) => s.unit_price !== null && s.unit_price < 0);
    if (negativePrice) {
      errs.suppliers = 'Giá không được âm.';
    }
  }
  return errs;
}

export function MaterialCreatePage() {
  const navigate = useNavigate();
  const { push } = useToast();

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [suppliers, setSuppliers] = useState<SupplierRow[]>([]);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [cancelConfirm, setCancelConfirm] = useState(false);

  const dirty = useMemo(
    () => JSON.stringify(form) !== JSON.stringify(EMPTY_FORM) || suppliers.length > 0,
    [form, suppliers]
  );

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleCategoryChange = (cat: MaterialDbCategory) => {
    const prefix = categoryToPrefix(cat);
    // Auto-set prefix in code field if currently empty or old prefix
    setForm((prev) => {
      const oldPrefix = prev.category ? categoryToPrefix(prev.category as MaterialDbCategory) : '';
      const newCode = prev.material_code.startsWith(oldPrefix)
        ? prefix + prev.material_code.slice(oldPrefix.length)
        : prefix;
      return { ...prev, category: cat, material_code: newCode };
    });
  };

  const errorList = Object.values(errors).filter(Boolean) as string[];

  const handleSave = () => {
    const errs = validate(form, suppliers);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    // Mock atomic save
    push({
      variant: 'success',
      title: 'Lưu thành công',
      description: 'Đang chuyển đến chi tiết...',
    });

    // Post-save soft warnings
    if (suppliers.length === 0) {
      push({
        variant: 'info',
        title: 'NVL chưa có NCC',
        description: 'Vui lòng gán NCC trước khi lập kế hoạch sản xuất.',
      });
    } else if (suppliers.length >= 2 && !suppliers.some((s) => s.is_primary)) {
      push({
        variant: 'info',
        title: 'Chưa có NCC chính',
        description: 'Hệ thống sẽ gợi ý NCC chính khi lập kế hoạch.',
      });
    }

    navigate(ROUTES.materialDetail.replace(':code', form.material_code));
  };

  const handleCancel = () => {
    if (dirty) {
      setCancelConfirm(true);
    } else {
      navigate(ROUTES.materials);
    }
  };

  const placeholder = form.category
    ? `VD: ${categoryToPrefix(form.category as MaterialDbCategory)}SB15`
    : 'Chọn nhóm trước';

  return (
    <div className="flex flex-col gap-6 pb-24">
      <Breadcrumb
        items={[
          { label: 'Trang chủ', href: '/' },
          { label: 'Nguyên vật liệu', href: ROUTES.materials },
          { label: 'Tạo NVL' },
        ]}
      />
      <PageHeader title="Tạo Nguyên vật liệu" />

      {/* ── Validation error banner ──────────────────────────────────────── */}
      {errorList.length > 0 && (
        <div
          className="flex items-start gap-3 rounded-lg px-4 py-3"
          style={{
            background: 'var(--error-container)',
            borderLeft: '3px solid var(--error)',
          }}
        >
          <XCircle className="flex-shrink-0 mt-0.5 w-5 h-5" style={{ color: 'var(--error)' }} aria-hidden />
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--error)', fontFamily: 'var(--font-body)' }}>
              Có {errorList.length} lỗi cần sửa:
            </p>
            <ul className="mt-1 list-disc ml-5 text-xs space-y-0.5" style={{ color: 'var(--on-error-container)' }}>
              {errorList.map((e, i) => <li key={i}>{e}</li>)}
            </ul>
          </div>
        </div>
      )}

      {/* ── Panel A: Thông tin NVL ─────────────────────────────────────────── */}
      <FormSection
        title="Thông tin NVL"
        actions={
          <span
            className="px-2 py-0.5 rounded text-xs font-medium"
            style={{ background: 'var(--primary-container)', color: 'var(--on-primary-container)' }}
          >
            Bắt buộc
          </span>
        }
      >
        <div className="grid grid-cols-2 gap-6">
          {/* Left */}
          <div className="flex flex-col gap-4">
            {/* Nhóm */}
            <div className="flex flex-col gap-1.5">
              <span className="text-base font-medium" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
                Nhóm <span style={{ color: 'var(--error)' }} aria-hidden>*</span>
              </span>
              <div className="flex items-center gap-4 pt-1">
                {([
                  { value: 'NL_Chinh', label: 'N1 — NL chính' },
                  { value: 'Phu_Gia', label: 'N2 — Phụ gia' },
                  { value: 'Bao_Bi', label: 'N3 — Bao bì' },
                ] as const).map((opt) => (
                  <label
                    key={opt.value}
                    className="flex items-center gap-1.5 text-sm cursor-pointer select-none"
                    style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}
                  >
                    <input
                      type="radio"
                      name="category"
                      value={opt.value}
                      checked={form.category === opt.value}
                      onChange={() => handleCategoryChange(opt.value)}
                      style={{ accentColor: 'var(--primary)' }}
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
              {errors.category && (
                <span className="text-xs" style={{ color: 'var(--error)' }}>{errors.category}</span>
              )}
            </div>

            {/* Mã NVL */}
            <UnderlineInput
              label="Mã NVL"
              required
              value={form.material_code}
              onChange={(e) => set('material_code', e.target.value.toUpperCase())}
              placeholder={placeholder}
              disabled={!form.category}
              error={errors.material_code}
              hint={
                form.category
                  ? `Mã phải có prefix ${categoryToPrefix(form.category as MaterialDbCategory)}. Không đổi được sau tạo.`
                  : undefined
              }
            />

            {/* Tên NVL */}
            <UnderlineInput
              label="Tên NVL"
              required
              value={form.material_name}
              onChange={(e) => set('material_name', e.target.value)}
              placeholder="VD: Sữa bột nguyên kem"
              error={errors.material_name}
            />

            {/* Đơn vị tính */}
            <div className="flex flex-col gap-1.5">
              <Select
                label="Đơn vị tính *"
                value={form.unit}
                onChange={(e) => set('unit', e.target.value)}
                options={[{ value: '', label: 'Chọn đơn vị...' }, ...UOM_OPTIONS]}
              />
              {errors.unit && (
                <span className="text-xs" style={{ color: 'var(--error)' }}>{errors.unit}</span>
              )}
            </div>
          </div>

          {/* Right */}
          <div className="flex flex-col gap-4">
            {/* Tồn an toàn */}
            <UnderlineInput
              label="Tồn an toàn"
              type="number"
              min={0}
              value={form.safety_stock}
              onChange={(e) => set('safety_stock', e.target.value)}
              placeholder="0"
            />

            {/* Quy cách bao gói */}
            <UnderlineInput
              label="Quy cách bao gói"
              value={form.packaging_spec}
              onChange={(e) => set('packaging_spec', e.target.value)}
              placeholder="VD: Bao 25kg, Thùng 10L"
            />

            {/* Hạn sử dụng */}
            <UnderlineInput
              label="Hạn sử dụng (ngày)"
              type="number"
              min={0}
              value={form.shelf_life_days}
              onChange={(e) => set('shelf_life_days', e.target.value)}
              placeholder="Để trống nếu không áp dụng"
              hint="Informational — hỗ trợ FIFO/FEFO"
            />

            {/* Trạng thái */}
            <div className="flex items-center justify-between py-1">
              <span className="text-base font-medium" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
                Trạng thái
              </span>
              <div className="flex items-center gap-2">
                <span className="text-sm" style={{ color: 'var(--on-surface-muted)' }}>
                  {form.status === 'Active' ? 'Hoạt động' : 'Ngừng HĐ'}
                </span>
                <Switch
                  checked={form.status === 'Active'}
                  onCheckedChange={(next) => set('status', next ? 'Active' : 'Inactive')}
                />
              </div>
            </div>
          </div>
        </div>
      </FormSection>

      {/* ── Panel B: Nhà cung cấp ─────────────────────────────────────────── */}
      <FormSection
        title="Nhà cung cấp"
        actions={
          <span
            className="px-2 py-0.5 rounded text-xs"
            style={{ background: 'var(--surface-container-high)', color: 'var(--on-surface-muted)' }}
          >
            Tuỳ chọn
          </span>
        }
      >
        <SupplierSubform
          rows={suppliers}
          onChange={setSuppliers}
          supplierOptions={ACTIVE_SUPPLIER_OPTIONS}
          emptyVariant="card"
        />

        {errors.suppliers && (
          <p className="mt-2 text-xs" style={{ color: 'var(--error)' }}>{errors.suppliers}</p>
        )}

        {suppliers.length > 0 && (
          <ul
            className="mt-3 space-y-1 text-xs"
            style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}
          >
            <li>• Mỗi NVL tối đa 1 NCC chính. Tick ô "NCC chính" trên dòng khác sẽ auto uncheck dòng cũ.</li>
            <li>• Giá có thể để trống nếu chưa có.</li>
            <li>• Mỗi NCC chỉ được gán 1 lần cho NVL này.</li>
          </ul>
        )}
      </FormSection>

      {/* ── Sticky footer ────────────────────────────────────────────────── */}
      <div
        className="fixed bottom-0 left-0 right-0 flex justify-end gap-2 py-3 z-10"
        style={{
          background: 'var(--surface-container-lowest)',
          boxShadow: 'var(--shadow-cloud-sm)',
          paddingLeft: 'calc(240px + 32px)',
          paddingRight: 32,
        }}
      >
        <Button variant="secondary" onClick={handleCancel}>Huỷ</Button>
        <Button variant="primary" onClick={handleSave}>Lưu</Button>
      </div>

      {/* ── Cancel confirm ────────────────────────────────────────────────── */}
      {cancelConfirm && (
        <ConfirmDialog
          open
          variant="simple"
          onClose={() => setCancelConfirm(false)}
          onConfirm={() => navigate(ROUTES.materials)}
          title="Xác nhận huỷ"
          description="Bạn có thay đổi chưa lưu. Thoát?"
          confirmLabel="Thoát"
          cancelLabel="Ở lại"
        />
      )}
    </div>
  );
}
