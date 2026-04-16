import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { XCircle } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageHeader } from '@/components/shared/PageHeader';
import { FormSection } from '@/components/shared/FormSection';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { PlanLineSubform, type PlanLineRow } from '@/components/shared/PlanLineSubform';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/shared/ToastStack';
import { MOCK_MONTH_LIST } from '@/mocks/production-plans';
import { MOCK_SKU_LIST } from '@/mocks/skus';
import { ROUTES } from '@/lib/routes';

function StyledSelect(props: React.SelectHTMLAttributes<HTMLSelectElement> & { minWidth?: number }) {
  const { minWidth, ...rest } = props;
  return (
    <select
      {...rest}
      style={{
        height: 40,
        padding: '0 12px',
        fontSize: 14,
        borderRadius: '8px 8px 0 0',
        border: 'none',
        borderBottom: '1px solid var(--outline-variant)',
        outline: 'none',
        background: 'var(--surface-container-highest)',
        color: 'var(--on-surface)',
        fontFamily: 'var(--font-body)',
        minWidth: minWidth ?? 140,
        ...rest.style,
      }}
    />
  );
}

interface ValidationErrors {
  month_year?: string;
  lines?: string;
}

const currentYear = new Date().getFullYear();
const currentMonth = new Date().getMonth() + 1;

const skuOptions = MOCK_SKU_LIST
  .filter((s) => s.status === 'Active')
  .map((s) => ({
    sku_code: s.sku_code,
    sku_display: s.sku_display,
    product_name: s.product_name,
    merchant_name: s.merchant_name,
  }));

export function ProductionPlanMonthCreatePage() {
  const navigate = useNavigate();
  const { push } = useToast();

  const [year, setYear] = useState(currentYear);
  const [month, setMonth] = useState(currentMonth);
  const [lines, setLines] = useState<PlanLineRow[]>([]);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  const planCode = `PLAN-${year}-${String(month).padStart(2, '0')}`;
  const isDuplicate = MOCK_MONTH_LIST.some((p) => p.month_plan_code === planCode);

  const validate = (): ValidationErrors => {
    const e: ValidationErrors = {};
    if (isDuplicate) {
      e.month_year = `KH Tháng ${planCode} đã tồn tại.`;
    }
    if (lines.length === 0) {
      e.lines = 'Cần ít nhất 1 SKU sản xuất.';
    } else if (lines.some((l) => !l.sku_code || l.quantity === '' || Number(l.quantity) <= 0)) {
      e.lines = 'Mỗi dòng cần chọn SKU và nhập sản lượng > 0.';
    }
    return e;
  };

  const handleSave = () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    push({ title: `Đã tạo ${planCode} thành công.`, variant: 'success' });
    navigate(`/plans/months/${planCode}`);
  };

  const handleCancel = () => {
    const dirty = lines.length > 0;
    if (dirty) setShowCancelDialog(true);
    else navigate(ROUTES.plansMonths);
  };

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <div className="flex flex-col gap-6 pb-24">
      <Breadcrumb
        items={[
          { label: 'Trang chủ', href: '/' },
          { label: 'KH Tháng', href: ROUTES.plansMonths },
          { label: 'Tạo KH Tháng' },
        ]}
      />

      <PageHeader title="Tạo KH sản xuất tháng" />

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

      {/* Section 1 — Thông tin */}
      <FormSection title="Thông tin KH Tháng">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px 32px' }}>
          <div className="flex flex-col gap-1.5">
            <label className="text-base font-medium" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
              Tháng <span style={{ color: 'var(--error)' }}>*</span>
            </label>
            <StyledSelect value={month} onChange={(e) => setMonth(Number(e.target.value))}>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>Tháng {m}</option>
              ))}
            </StyledSelect>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-base font-medium" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
              Năm <span style={{ color: 'var(--error)' }}>*</span>
            </label>
            <StyledSelect value={year} onChange={(e) => setYear(Number(e.target.value))}>
              {[2024, 2025, 2026, 2027].map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </StyledSelect>
          </div>

          <div className="col-span-2">
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 14px',
                borderRadius: 8,
                background: isDuplicate ? 'var(--error-container)' : 'var(--primary-container)',
                color: isDuplicate ? 'var(--error)' : 'var(--on-primary-container)',
                fontSize: 13,
                fontFamily: 'var(--font-body)',
              }}
            >
              {isDuplicate ? <XCircle style={{ width: 16, height: 16 }} /> : null}
              Mã KH: <strong>{planCode}</strong>
              {isDuplicate && ' — đã tồn tại'}
            </div>
          </div>
        </div>
      </FormSection>

      {/* Section 2 — SKU lines */}
      <FormSection
        title="Danh sách SKU sản xuất"
        actions={
          <span
            className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
            style={{ background: 'var(--error-container)', color: 'var(--error)', fontFamily: 'var(--font-body)' }}
          >
            Ít nhất 1 SKU
          </span>
        }
      >
        {errors.lines && (
          <p className="text-xs mb-3" style={{ color: 'var(--error)', fontFamily: 'var(--font-body)' }}>{errors.lines}</p>
        )}
        <PlanLineSubform
          rows={lines}
          onChange={setLines}
          skuOptions={skuOptions}
          showMonthRef={false}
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
        title="Huỷ tạo KH Tháng?"
        description="Các thay đổi chưa lưu sẽ bị mất."
        confirmLabel="Huỷ bỏ"
        cancelLabel="Tiếp tục"
        onConfirm={() => navigate(ROUTES.plansMonths)}
        onClose={() => setShowCancelDialog(false)}
      />
    </div>
  );
}
