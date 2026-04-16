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
import { MOCK_WEEK_LIST, MOCK_MONTH_LIST, MOCK_MONTH_APRIL } from '@/mocks/production-plans';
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
        minWidth: minWidth ?? 200,
        ...rest.style,
      }}
    />
  );
}

interface ValidationErrors {
  week_year?: string;
  lines?: string;
}

const currentYear = new Date().getFullYear();

const activeMonthOptions = MOCK_MONTH_LIST.filter(
  (m) => m.status === 'Active' || m.status === 'Draft'
);

const skuOptions = MOCK_SKU_LIST
  .filter((s) => s.status === 'Active')
  .map((s) => ({
    sku_code: s.sku_code,
    sku_display: s.sku_display,
    product_name: s.product_name,
    merchant_name: s.merchant_name,
  }));

export function ProductionPlanWeekCreatePage() {
  const navigate = useNavigate();
  const { push } = useToast();

  const [weekNumber, setWeekNumber] = useState(1);
  const [year, setYear] = useState(currentYear);
  const [monthPlanCode, setMonthPlanCode] = useState('');
  const [note, setNote] = useState('');
  const [lines, setLines] = useState<PlanLineRow[]>([]);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  const planCode = `PLAN-${year}-W${String(weekNumber).padStart(2, '0')}`;

  // BC-11: check if there's already an Active plan for this week
  const hasActiveConflict = MOCK_WEEK_LIST.some(
    (w) => w.year === year && w.week_number === weekNumber && w.status === 'Active'
  );

  // Get month reference quantities for the linked month
  const linkedMonthLines =
    monthPlanCode === 'PLAN-2026-04' ? MOCK_MONTH_APRIL.lines : null;

  // Enrich lines with month reference quantities
  const enrichedLines: PlanLineRow[] = lines.map((row) => {
    if (!linkedMonthLines) return row;
    const monthLine = linkedMonthLines.find((l) => l.sku_code === row.sku_code);
    return { ...row, month_quantity: monthLine?.quantity ?? null };
  });

  // Sync enriched lines back when month changes
  const handleMonthChange = (code: string) => {
    setMonthPlanCode(code);
    // Re-derive month_quantity for existing lines
    const refLines = code === 'PLAN-2026-04' ? MOCK_MONTH_APRIL.lines : null;
    setLines((prev) =>
      prev.map((row) => {
        const monthLine = refLines?.find((l) => l.sku_code === row.sku_code);
        return { ...row, month_quantity: monthLine?.quantity ?? null };
      })
    );
  };

  const validate = (): ValidationErrors => {
    const e: ValidationErrors = {};
    if (weekNumber < 1 || weekNumber > 53) {
      e.week_year = 'Số tuần không hợp lệ (1-53).';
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
    navigate(`/plans/weeks/${planCode}`);
  };

  const handleCancel = () => {
    const dirty = lines.length > 0 || note;
    if (dirty) setShowCancelDialog(true);
    else navigate(ROUTES.plansWeeks);
  };

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <div className="flex flex-col gap-6 pb-24">
      <Breadcrumb
        items={[
          { label: 'Trang chủ', href: '/' },
          { label: 'KH Tuần', href: ROUTES.plansWeeks },
          { label: 'Tạo KH Tuần' },
        ]}
      />

      <PageHeader title="Tạo KH sản xuất tuần" />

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
      <FormSection title="Thông tin KH Tuần">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px 32px' }}>
          <div className="flex flex-col gap-1.5">
            <label className="text-base font-medium" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
              Tuần <span style={{ color: 'var(--error)' }}>*</span>
            </label>
            <input
              type="number"
              min={1}
              max={53}
              value={weekNumber}
              onChange={(e) => setWeekNumber(Math.min(53, Math.max(1, parseInt(e.target.value) || 1)))}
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
              }}
            />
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

          <div className="col-span-2 flex flex-col gap-2">
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 14px',
                borderRadius: 8,
                background: 'var(--primary-container)',
                color: 'var(--on-primary-container)',
                fontSize: 13,
                fontFamily: 'var(--font-body)',
              }}
            >
              Mã KH: <strong>{planCode}</strong>
            </div>
            {hasActiveConflict && (
              <p style={{ fontSize: 12, color: 'var(--warning)', fontFamily: 'var(--font-body)' }}>
                Đã có KH Active cho tuần này. KH mới sẽ ở trạng thái Nháp.
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-base font-medium" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
              KH Tháng
            </label>
            <StyledSelect value={monthPlanCode} onChange={(e) => handleMonthChange(e.target.value)}>
              <option value="">— Không liên kết tháng —</option>
              {activeMonthOptions.map((m) => (
                <option key={m.month_plan_code} value={m.month_plan_code}>
                  {m.month_plan_code} — Tháng {m.month}/{m.year}
                </option>
              ))}
            </StyledSelect>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-base font-medium" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
              Ghi chú
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={500}
              placeholder="Ghi chú tuỳ chọn..."
              rows={2}
              style={{
                padding: '8px 12px',
                fontSize: 14,
                borderRadius: '8px 8px 0 0',
                border: 'none',
                borderBottom: '1px solid var(--outline-variant)',
                outline: 'none',
                background: 'var(--surface-container-highest)',
                color: 'var(--on-surface)',
                fontFamily: 'var(--font-body)',
                resize: 'vertical',
              }}
            />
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
          rows={enrichedLines}
          onChange={(newRows) => setLines(newRows)}
          skuOptions={skuOptions}
          showMonthRef={Boolean(monthPlanCode)}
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
        title="Huỷ tạo KH Tuần?"
        description="Các thay đổi chưa lưu sẽ bị mất."
        confirmLabel="Huỷ bỏ"
        cancelLabel="Tiếp tục"
        onConfirm={() => navigate(ROUTES.plansWeeks)}
        onClose={() => setShowCancelDialog(false)}
      />
    </div>
  );
}
