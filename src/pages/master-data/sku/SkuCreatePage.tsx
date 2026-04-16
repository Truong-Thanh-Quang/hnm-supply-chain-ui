import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { XCircle } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageHeader } from '@/components/shared/PageHeader';
import { FormSection } from '@/components/shared/FormSection';
import { UnderlineInput } from '@/components/shared/UnderlineInput';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { SkuCodePreview } from '@/components/shared/SkuCodePreview';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/shared/ToastStack';
import { MOCK_FORMULA_LIST } from '@/mocks/formulas';
import { MOCK_VOLUMES } from '@/mocks/volumes';
import { MOCK_SKU_LIST } from '@/mocks/skus';
import { ROUTES } from '@/lib/routes';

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
  merchant_code: string;
  merchant_name: string;
  product_line: string;
  product_line_name: string;
  product_code: string;
  product_name: string;
  volume: string;
  volume_label: string;
  barcode: string;
  barcode_type: string;
  is_override: boolean;
  override_code: string;
  override_reason: string;
}

const INITIAL_FORM: FormState = {
  formula_code: '',
  merchant_code: '',
  merchant_name: '',
  product_line: '',
  product_line_name: '',
  product_code: '',
  product_name: '',
  volume: '',
  volume_label: '',
  barcode: '',
  barcode_type: 'EAN13',
  is_override: false,
  override_code: '',
  override_reason: '',
};

interface ValidationErrors {
  formula_code?: string;
  product_code?: string;
  product_name?: string;
  volume?: string;
  override_reason?: string;
  sku_code?: string;
}

const activeFormulas = MOCK_FORMULA_LIST.filter((f) => f.status === 'Active');

export function SkuCreatePage() {
  const navigate = useNavigate();
  const { push } = useToast();

  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  const patchForm = (patch: Partial<FormState>) => setForm((prev) => ({ ...prev, ...patch }));

  const handleFormulaChange = (formula_code: string) => {
    const f = MOCK_FORMULA_LIST.find((fl) => fl.formula_code === formula_code);
    patchForm({
      formula_code,
      merchant_code: f?.merchant_code ?? '',
      merchant_name: f?.merchant_name ?? '',
      product_line: f?.product_line ?? '',
      product_line_name: f?.product_line_name ?? '',
    });
  };

  const autoSkuCode = form.formula_code && form.product_code && form.volume && form.product_line
    ? `${form.merchant_code}${form.product_code}${form.volume}${form.product_line}${form.formula_code}`
    : '';

  const finalSkuCode = form.is_override ? form.override_code : autoSkuCode;
  const isDuplicate = Boolean(finalSkuCode && MOCK_SKU_LIST.some((s) => s.sku_code === finalSkuCode));

  const validate = (): ValidationErrors => {
    const e: ValidationErrors = {};
    if (!form.formula_code) e.formula_code = 'Vui lòng chọn công thức';
    if (!form.product_code.trim()) e.product_code = 'Mã sản phẩm là bắt buộc';
    if (!form.product_name.trim()) e.product_name = 'Tên sản phẩm là bắt buộc';
    if (!form.volume) e.volume = 'Vui lòng chọn thể tích';
    if (form.is_override && !form.override_reason.trim()) e.override_reason = 'Lý do override là bắt buộc';
    if (isDuplicate) e.sku_code = 'Mã SKU đã tồn tại!';
    return e;
  };

  const handleSave = () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    push({ title: `Đã tạo SKU ${finalSkuCode} thành công.`, variant: 'success' });
    navigate(`/skus/${finalSkuCode}`);
  };

  const handleCancel = () => {
    const dirty = form.formula_code || form.product_code || form.product_name;
    if (dirty) setShowCancelDialog(true);
    else navigate(ROUTES.skus);
  };

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <div className="flex flex-col gap-6 pb-24">
      <Breadcrumb
        items={[
          { label: 'Trang chủ', href: '/' },
          { label: 'SKU', href: ROUTES.skus },
          { label: 'Tạo SKU' },
        ]}
      />

      <PageHeader title="Tạo SKU" />

      {hasErrors && (
        <div
          className="flex items-start gap-3 rounded-xl px-4 py-3"
          style={{ background: 'var(--error-container)', borderLeft: '4px solid var(--error)' }}
        >
          <XCircle style={{ width: 20, height: 20, color: 'var(--error)', flexShrink: 0, marginTop: 2 }} />
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--error)', fontFamily: 'var(--font-body)' }}>
              Vui lòng kiểm tra lại thông tin
            </p>
            <ul className="mt-1 text-xs space-y-0.5" style={{ color: 'var(--on-error-container)', fontFamily: 'var(--font-body)' }}>
              {Object.values(errors).map((msg, i) => <li key={i}>• {msg}</li>)}
            </ul>
          </div>
        </div>
      )}

      <FormSection title="Thông tin SKU">
        <div className="grid grid-cols-2 gap-x-8 gap-y-6">
          {/* Left column */}
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-1.5">
              <label className="text-base font-medium" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
                Công thức <span style={{ color: 'var(--error)' }}>*</span>
              </label>
              <StyledSelect value={form.formula_code} onChange={(e) => handleFormulaChange(e.target.value)}>
                <option value="">— Chọn công thức (Active) —</option>
                {activeFormulas.map((f) => (
                  <option key={f.formula_code} value={f.formula_code}>
                    {f.formula_code} — {f.formula_name} ({f.merchant_name})
                  </option>
                ))}
              </StyledSelect>
              {errors.formula_code && (
                <span className="text-xs" style={{ color: 'var(--error)', fontFamily: 'var(--font-body)' }}>{errors.formula_code}</span>
              )}
            </div>

            {/* Inherited fields */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium flex items-center gap-2" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
                Thương nhân
                <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: 'var(--surface-container-low)', color: 'var(--on-surface-muted)' }}>
                  Kế thừa từ CT
                </span>
              </label>
              <div
                className="h-10 px-3 flex items-center text-sm rounded-t-lg rounded-b-none border-0 border-b"
                style={{
                  background: 'var(--surface-container)',
                  color: form.merchant_name ? 'var(--on-surface)' : 'var(--on-surface-muted)',
                  borderBottomColor: 'var(--outline-variant)',
                  fontFamily: 'var(--font-body)',
                }}
              >
                {form.merchant_name || 'Tự động sau khi chọn công thức'}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium flex items-center gap-2" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
                Dòng sản phẩm
                <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: 'var(--surface-container-low)', color: 'var(--on-surface-muted)' }}>
                  Kế thừa từ CT
                </span>
              </label>
              <div
                className="h-10 px-3 flex items-center text-sm rounded-t-lg rounded-b-none border-0 border-b"
                style={{
                  background: 'var(--surface-container)',
                  color: form.product_line_name ? 'var(--on-surface)' : 'var(--on-surface-muted)',
                  borderBottomColor: 'var(--outline-variant)',
                  fontFamily: 'var(--font-body)',
                }}
              >
                {form.product_line_name || 'Tự động sau khi chọn công thức'}
              </div>
            </div>

            <UnderlineInput
              label="Mã sản phẩm (product_code)"
              required
              maxLength={7}
              placeholder="VD: V66102"
              value={form.product_code}
              onChange={(e) => patchForm({ product_code: e.target.value.toUpperCase() })}
              error={errors.product_code}
              hint="6-7 ký tự. Segment 2 trong mã SKU."
            />

            <UnderlineInput
              label="Tên sản phẩm"
              required
              maxLength={200}
              placeholder="VD: Sữa tiệt trùng AVT hương dâu"
              value={form.product_name}
              onChange={(e) => patchForm({ product_name: e.target.value })}
              error={errors.product_name}
            />
          </div>

          {/* Right column */}
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-1.5">
              <label className="text-base font-medium" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
                Thể tích <span style={{ color: 'var(--error)' }}>*</span>
              </label>
              <StyledSelect
                value={form.volume}
                onChange={(e) => {
                  const v = MOCK_VOLUMES.find((vol) => vol.volume_code === e.target.value);
                  patchForm({ volume: e.target.value, volume_label: v?.volume_label ?? '' });
                }}
              >
                <option value="">— Chọn thể tích —</option>
                {MOCK_VOLUMES.filter((v) => v.status === 'Active').map((v) => (
                  <option key={v.volume_code} value={v.volume_code}>
                    {v.volume_label} ({v.volume_code})
                  </option>
                ))}
              </StyledSelect>
              {errors.volume && (
                <span className="text-xs" style={{ color: 'var(--error)', fontFamily: 'var(--font-body)' }}>{errors.volume}</span>
              )}
            </div>

            <UnderlineInput
              label="Mã vạch"
              maxLength={50}
              placeholder="VD: 8936042060029"
              value={form.barcode}
              onChange={(e) => patchForm({ barcode: e.target.value })}
            />

            {form.barcode && (
              <div className="flex flex-col gap-1.5">
                <label className="text-base font-medium" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>Loại mã vạch</label>
                <StyledSelect value={form.barcode_type} onChange={(e) => patchForm({ barcode_type: e.target.value })}>
                  <option value="EAN13">EAN13</option>
                  <option value="CODE128">CODE128</option>
                  <option value="QR">QR</option>
                  <option value="Other">Other</option>
                </StyledSelect>
              </div>
            )}

            <label className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
              <input
                type="checkbox"
                checked={form.is_override}
                onChange={(e) => patchForm({ is_override: e.target.checked })}
                className="w-4 h-4"
                style={{ accentColor: 'var(--primary)' }}
              />
              Override mã SKU
            </label>

            {form.is_override && (
              <div className="flex flex-col gap-4 pl-4" style={{ borderLeft: '2px solid var(--outline-variant)' }}>
                <UnderlineInput
                  label="Mã SKU override"
                  required
                  placeholder="Nhập mã SKU thủ công"
                  value={form.override_code}
                  onChange={(e) => patchForm({ override_code: e.target.value.toUpperCase() })}
                />
                <UnderlineInput
                  label="Lý do override"
                  required
                  maxLength={200}
                  placeholder="Lý do thay đổi mã SKU"
                  value={form.override_reason}
                  onChange={(e) => patchForm({ override_reason: e.target.value })}
                  error={errors.override_reason}
                />
              </div>
            )}
          </div>
        </div>

        {/* SKU Code Preview */}
        <SkuCodePreview
          merchantCode={form.merchant_code}
          productCode={form.product_code}
          volumeCode={form.volume}
          productLine={form.product_line}
          formulaCode={form.formula_code}
          isOverride={form.is_override}
          overrideCode={form.override_code}
          isDuplicate={isDuplicate}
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
        title="Huỷ tạo SKU?"
        description="Các thay đổi chưa lưu sẽ bị mất."
        confirmLabel="Huỷ bỏ"
        cancelLabel="Tiếp tục chỉnh sửa"
        onConfirm={() => navigate(ROUTES.skus)}
        onClose={() => setShowCancelDialog(false)}
      />
    </div>
  );
}
