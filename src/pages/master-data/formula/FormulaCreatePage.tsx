import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { XCircle } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageHeader } from '@/components/shared/PageHeader';
import { FormSection } from '@/components/shared/FormSection';
import { UnderlineInput } from '@/components/shared/UnderlineInput';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { FormulaLineSubform, type FormulaLineRow } from '@/components/shared/FormulaLineSubform';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/shared/ToastStack';
import { MOCK_MERCHANTS } from '@/mocks/merchants';
import { MOCK_PRODUCT_LINES } from '@/mocks/product-lines';
import { MOCK_MATERIAL_LIST } from '@/mocks/materials';
import { MOCK_UOMS } from '@/mocks/uoms';
import { ROUTES } from '@/lib/routes';

// ─── Inline styled select ───────────────────────────────────────────────
function StyledSelect(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className="w-full h-10 px-3 text-sm rounded-t-lg rounded-b-none border-0 border-b outline-none"
      style={{
        background: 'var(--surface-container-highest)',
        color: props.value ? 'var(--on-surface)' : 'var(--on-surface-muted)',
        borderBottomColor: 'var(--outline-variant)',
        fontFamily: 'var(--font-body)',
        ...props.style,
      }}
    />
  );
}

interface FormState {
  formula_code: string;
  formula_name: string;
  merchant_code: string;
  product_line: string;
  effective_date: string;
  description: string;
}

const INITIAL_FORM: FormState = {
  formula_code: '',
  formula_name: '',
  merchant_code: '',
  product_line: '',
  effective_date: '',
  description: '',
};

interface ValidationErrors {
  formula_code?: string;
  formula_name?: string;
  merchant_code?: string;
  product_line?: string;
  formula_lines?: string;
}

export function FormulaCreatePage() {
  const navigate = useNavigate();
  const { push } = useToast();

  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [lines, setLines] = useState<FormulaLineRow[]>([]);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  const isDirtyCheck = () =>
    form.formula_code !== '' || form.formula_name !== '' || form.merchant_code !== '' || lines.length > 0;

  const patchForm = (patch: Partial<FormState>) => setForm((prev) => ({ ...prev, ...patch }));

  const validate = (): ValidationErrors => {
    const e: ValidationErrors = {};
    if (!form.formula_code.trim()) e.formula_code = 'Mã công thức là bắt buộc';
    else if (form.formula_code.trim().length > 3) e.formula_code = 'Mã tối đa 3 ký tự';
    if (!form.formula_name.trim()) e.formula_name = 'Tên công thức là bắt buộc';
    if (!form.merchant_code) e.merchant_code = 'Vui lòng chọn thương nhân';
    if (!form.product_line) e.product_line = 'Vui lòng chọn dòng sản phẩm';
    if (lines.length === 0) e.formula_lines = 'Cần ít nhất 1 NVL phối trộn';
    else if (lines.some((l) => !l.material_code || l.dosage == null || l.dosage <= 0 || !l.unit))
      e.formula_lines = 'Mỗi dòng NVL cần đủ thông tin: NVL, Dosage > 0, Đơn vị';
    return e;
  };

  const handleSave = () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    push({ title: `Đã tạo công thức ${form.formula_code.toUpperCase()} thành công.`, variant: 'success' });
    navigate(`/formulas/${form.formula_code.toUpperCase()}`);
  };

  const handleCancel = () => {
    if (isDirtyCheck()) setShowCancelDialog(true);
    else navigate(ROUTES.formulas);
  };

  const materialOptions = MOCK_MATERIAL_LIST
    .filter((m) => m.status === 'Active' && m.category !== 'Bao_Bi')
    .map((m) => ({ material_code: m.material_code, material_name: m.material_name, category: m.category as 'NL_Chinh' | 'Phu_Gia' }));

  const uomOptions = MOCK_UOMS
    .filter((u) => u.status === 'Active')
    .map((u) => ({ uom_code: u.uom_code, uom_name: u.uom_name }));

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <div className="flex flex-col gap-6 pb-24">
      <Breadcrumb
        items={[
          { label: 'Trang chủ', href: '/' },
          { label: 'Công thức', href: ROUTES.formulas },
          { label: 'Tạo công thức' },
        ]}
      />

      <PageHeader title="Tạo công thức" />

      {hasErrors && (
        <div
          className="flex items-start gap-3 rounded-xl px-4 py-3"
          style={{ background: 'var(--error-container)', borderLeft: '4px solid var(--error)' }}
        >
          <XCircle style={{ width: 20, height: 20, color: 'var(--error)', flexShrink: 0, marginTop: 2 }} />
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--error)', fontFamily: 'var(--font-body)' }}>
              Vui lòng kiểm tra lại các trường bắt buộc
            </p>
            <ul className="mt-1 text-xs space-y-0.5" style={{ color: 'var(--on-error-container)', fontFamily: 'var(--font-body)' }}>
              {Object.values(errors).map((msg, i) => <li key={i}>• {msg}</li>)}
            </ul>
          </div>
        </div>
      )}

      {/* Section 1 — Thông tin */}
      <FormSection title="Thông tin công thức">
        <div className="grid grid-cols-2 gap-x-8 gap-y-6">
          <div className="flex flex-col gap-6">
            <UnderlineInput
              label="Mã công thức"
              required
              maxLength={3}
              placeholder="VD: G33"
              value={form.formula_code}
              onChange={(e) => patchForm({ formula_code: e.target.value.toUpperCase() })}
              error={errors.formula_code}
              hint="Tối đa 3 ký tự"
            />
            <UnderlineInput
              label="Tên công thức"
              required
              maxLength={200}
              placeholder="VD: Sữa tiệt trùng HNM"
              value={form.formula_name}
              onChange={(e) => patchForm({ formula_name: e.target.value })}
              error={errors.formula_name}
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-base font-medium" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
                Thương nhân <span style={{ color: 'var(--error)' }}>*</span>
              </label>
              <StyledSelect value={form.merchant_code} onChange={(e) => patchForm({ merchant_code: e.target.value })}>
                <option value="">— Chọn thương nhân —</option>
                {MOCK_MERCHANTS.filter((m) => m.status === 'Active').map((m) => (
                  <option key={m.merchant_code} value={m.merchant_code}>{m.merchant_name}</option>
                ))}
              </StyledSelect>
              {errors.merchant_code && (
                <span className="text-xs" style={{ color: 'var(--error)', fontFamily: 'var(--font-body)' }}>{errors.merchant_code}</span>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-base font-medium" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
                Dòng sản phẩm <span style={{ color: 'var(--error)' }}>*</span>
              </label>
              <StyledSelect value={form.product_line} onChange={(e) => patchForm({ product_line: e.target.value })}>
                <option value="">— Chọn dòng sản phẩm —</option>
                {MOCK_PRODUCT_LINES.filter((p) => p.status === 'Active').map((p) => (
                  <option key={p.product_line_code} value={p.product_line_code}>{p.product_line_name}</option>
                ))}
              </StyledSelect>
              {errors.product_line && (
                <span className="text-xs" style={{ color: 'var(--error)', fontFamily: 'var(--font-body)' }}>{errors.product_line}</span>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <UnderlineInput
              label="Ngày hiệu lực"
              type="date"
              value={form.effective_date}
              onChange={(e) => patchForm({ effective_date: e.target.value })}
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-base font-medium" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>Mô tả</label>
              <textarea
                maxLength={500}
                rows={4}
                placeholder="Mô tả công thức (tuỳ chọn)"
                value={form.description}
                onChange={(e) => patchForm({ description: e.target.value })}
                className="px-3 py-2 text-sm rounded-t-lg rounded-b-none border-0 border-b outline-none resize-none"
                style={{
                  background: 'var(--surface-container-highest)',
                  color: 'var(--on-surface)',
                  borderBottomColor: 'var(--outline-variant)',
                  fontFamily: 'var(--font-body)',
                  lineHeight: 1.6,
                }}
              />
            </div>
          </div>
        </div>
      </FormSection>

      {/* Section 2 — NVL phối trộn */}
      <FormSection title="NVL phối trộn">
        {errors.formula_lines && (
          <p className="text-xs mb-3" style={{ color: 'var(--error)', fontFamily: 'var(--font-body)' }}>
            {errors.formula_lines}
          </p>
        )}
        <FormulaLineSubform
          rows={lines}
          onChange={setLines}
          materialOptions={materialOptions}
          uomOptions={uomOptions}
          readOnly={false}
        />
      </FormSection>

      {/* Sticky footer */}
      <div
        className="fixed bottom-0 left-0 right-0 flex items-center justify-end gap-3 px-8 py-4 z-10"
        style={{
          background: 'var(--surface-container-lowest)',
          boxShadow: 'var(--shadow-cloud)',
          paddingLeft: 'calc(240px + 32px)',
        }}
      >
        <Button variant="secondary" onClick={handleCancel}>Huỷ</Button>
        <Button variant="primary" onClick={handleSave}>Lưu (Nháp)</Button>
      </div>

      <ConfirmDialog
        open={showCancelDialog}
        variant="simple"
        title="Huỷ tạo công thức?"
        description="Các thay đổi chưa lưu sẽ bị mất."
        confirmLabel="Huỷ bỏ"
        cancelLabel="Tiếp tục chỉnh sửa"
        onConfirm={() => navigate(ROUTES.formulas)}
        onClose={() => setShowCancelDialog(false)}
      />
    </div>
  );
}
