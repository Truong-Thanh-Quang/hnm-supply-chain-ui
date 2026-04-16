import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { XCircle } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageHeader } from '@/components/shared/PageHeader';
import { FormSection } from '@/components/shared/FormSection';
import { UnderlineInput } from '@/components/shared/UnderlineInput';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { StateDisplay } from '@/components/shared/StateDisplay';
import { BomSectionA } from '@/components/shared/BomSectionA';
import { BomSectionB, type BomSectionBRow } from '@/components/shared/BomSectionB';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/shared/ToastStack';
import { MOCK_SKU_LIST } from '@/mocks/skus';
import { MOCK_FORMULA_LINES } from '@/mocks/formulas';
import { MOCK_MATERIAL_LIST } from '@/mocks/materials';
import { MOCK_UOMS } from '@/mocks/uoms';
import { MOCK_BOM_LIST } from '@/mocks/boms';
import { ROUTES } from '@/lib/routes';
import type { BomLineDto } from '@/types/batch3';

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

interface ValidationErrors {
  sku_code?: string;
  effective_date?: string;
  section_b?: string;
}

// Only SKUs Active without existing BOM
const eligibleSkus = MOCK_SKU_LIST.filter(
  (s) => s.status === 'Active' && !s.has_bom
);

export function BomCreatePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { push } = useToast();

  const preselectedSku = searchParams.get('sku') ?? '';

  const [skuCode, setSkuCode] = useState(preselectedSku);
  const [effectiveDate, setEffectiveDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [sectionALines, setSectionALines] = useState<BomLineDto[]>([]);
  const [sectionBLines, setSectionBLines] = useState<BomSectionBRow[]>([]);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  // Resolve SKU info
  const selectedSku = MOCK_SKU_LIST.find((s) => s.sku_code === skuCode) ?? null;
  const formulaCode = selectedSku?.formula_code ?? '';

  // Auto-populate Section A when SKU selected
  useEffect(() => {
    if (!formulaCode) {
      setSectionALines([]);
      return;
    }
    const fLines = MOCK_FORMULA_LINES[formulaCode] ?? [];
    const bomLines: BomLineDto[] = fLines.map((fl) => ({
      bom_code: '',
      material_code: fl.material_code,
      material_name: fl.material_name,
      category: fl.category as 'NL_Chinh' | 'Phu_Gia',
      quantity: fl.dosage,
      unit: fl.unit,
      unit_display: fl.unit_display,
      loss_rate: 0,
      source: 'Formula_Inherited' as const,
    }));
    setSectionALines(bomLines);
  }, [formulaCode]);

  const alreadyHasBom = Boolean(skuCode && MOCK_BOM_LIST.some((b) => b.sku_code === skuCode));

  const handleLossRateChange = (material_code: string, loss_rate: number) => {
    setSectionALines((prev) =>
      prev.map((l) => (l.material_code === material_code ? { ...l, loss_rate } : l))
    );
  };

  const validate = (): ValidationErrors => {
    const e: ValidationErrors = {};
    if (!skuCode) e.sku_code = 'Vui lòng chọn SKU';
    if (alreadyHasBom) e.sku_code = 'SKU này đã có BOM. Mỗi SKU chỉ có đúng 1 BOM.';
    if (!effectiveDate) e.effective_date = 'Ngày hiệu lực là bắt buộc';
    if (sectionBLines.some((l) => !l.material_code || !l.quantity || !l.unit)) {
      e.section_b = 'Mỗi dòng bao bì cần đủ NVL, Định mức và Đơn vị';
    }
    return e;
  };

  const handleSave = () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    const newBomCode = `BOM-${String(MOCK_BOM_LIST.length + 1).padStart(3, '0')}`;
    push({ title: `Đã tạo BOM ${newBomCode} thành công.`, variant: 'success' });
    navigate(`/boms/${newBomCode}`);
  };

  const handleCancel = () => {
    const dirty = skuCode || sectionBLines.length > 0;
    if (dirty) setShowCancelDialog(true);
    else navigate(ROUTES.boms);
  };

  const materialN3Options = MOCK_MATERIAL_LIST
    .filter((m) => m.category === 'Bao_Bi' && m.status === 'Active')
    .map((m) => ({ material_code: m.material_code, material_name: m.material_name }));

  const uomOptions = MOCK_UOMS
    .filter((u) => u.status === 'Active')
    .map((u) => ({ uom_code: u.uom_code, uom_name: u.uom_name }));

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <div className="flex flex-col gap-6 pb-24">
      <Breadcrumb
        items={[
          { label: 'Trang chủ', href: '/' },
          { label: 'Định mức vật tư', href: ROUTES.boms },
          { label: 'Tạo BOM' },
        ]}
      />

      <PageHeader title="Tạo BOM" />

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

      {/* Section 1 — Chọn SKU */}
      <FormSection title="Chọn SKU">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-base font-medium" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
              SKU <span style={{ color: 'var(--error)' }}>*</span>
            </label>
            <StyledSelect value={skuCode} onChange={(e) => setSkuCode(e.target.value)}>
              <option value="">— Chọn SKU (Active, chưa có BOM) —</option>
              {eligibleSkus.map((s) => (
                <option key={s.sku_code} value={s.sku_code}>
                  {s.sku_display} — {s.product_name} ({s.merchant_name})
                </option>
              ))}
            </StyledSelect>
            {errors.sku_code && (
              <span className="text-xs" style={{ color: 'var(--error)', fontFamily: 'var(--font-body)' }}>{errors.sku_code}</span>
            )}
          </div>

          {alreadyHasBom && (
            <div
              className="flex items-center gap-2 px-4 py-3 rounded-lg text-sm"
              style={{ background: 'var(--error-container)', color: 'var(--error)', fontFamily: 'var(--font-body)' }}
            >
              <XCircle className="w-4 h-4 flex-shrink-0" />
              SKU này đã có BOM. Mỗi SKU chỉ có đúng 1 BOM.
            </div>
          )}

          {selectedSku && !alreadyHasBom && (
            <div
              className="flex items-center gap-6 px-4 py-3 rounded-lg text-sm flex-wrap"
              style={{ background: 'var(--primary-container)', color: 'var(--on-primary-container)', fontFamily: 'var(--font-body)' }}
            >
              <span><strong>Thương nhân:</strong> {selectedSku.merchant_name}</span>
              <span><strong>Dòng SP:</strong> {selectedSku.product_line_name}</span>
              <span><strong>Thể tích:</strong> {selectedSku.volume_label}</span>
              <span><strong>Công thức:</strong> {selectedSku.formula_code}</span>
            </div>
          )}

          <UnderlineInput
            label="Ngày hiệu lực"
            required
            type="date"
            value={effectiveDate}
            onChange={(e) => setEffectiveDate(e.target.value)}
            error={errors.effective_date}
          />
        </div>
      </FormSection>

      {/* Section 2 — Section A (auto-populated) */}
      <FormSection
        title="NVL phối trộn (tự động từ CT)"
        actions={
          <span
            className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
            style={{ background: 'var(--primary-container)', color: 'var(--on-primary-container)', fontFamily: 'var(--font-body)' }}
          >
            Kế thừa
          </span>
        }
      >
        {!selectedSku ? (
          <StateDisplay
            kind="empty"
            title="Chọn SKU để tự điền NVL phối trộn"
            description="Hệ thống sẽ tự động điền NVL từ Công thức liên kết."
          />
        ) : sectionALines.length > 0 ? (
          <>
            <BomSectionA
              lines={sectionALines}
              editMode={true}
              onLossRateChange={handleLossRateChange}
            />
            <p className="text-xs mt-3" style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}>
              Kế thừa từ CT {formulaCode}. Chỉ hao hụt cho sửa.
            </p>
          </>
        ) : (
          <StateDisplay kind="empty" title="Công thức không có NVL" description="Công thức liên kết chưa có dòng NVL." />
        )}
      </FormSection>

      {/* Section 3 — Section B (manual) */}
      <FormSection
        title="Bao bì (thủ công)"
        actions={
          <span
            className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
            style={{ background: 'var(--surface-container)', color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}
          >
            Tuỳ chọn
          </span>
        }
      >
        {errors.section_b && (
          <p className="text-xs mb-3" style={{ color: 'var(--error)', fontFamily: 'var(--font-body)' }}>{errors.section_b}</p>
        )}
        <BomSectionB
          lines={sectionBLines}
          onChange={setSectionBLines}
          materialOptions={materialN3Options}
          uomOptions={uomOptions}
          editMode={true}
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
        title="Huỷ tạo BOM?"
        description="Các thay đổi chưa lưu sẽ bị mất."
        confirmLabel="Huỷ bỏ"
        cancelLabel="Tiếp tục chỉnh sửa"
        onConfirm={() => navigate(ROUTES.boms)}
        onClose={() => setShowCancelDialog(false)}
      />
    </div>
  );
}
