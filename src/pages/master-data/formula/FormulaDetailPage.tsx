import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Pencil, AlertOctagon } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageHeader } from '@/components/shared/PageHeader';
import { FormSection } from '@/components/shared/FormSection';
import { GlowStatusBadge } from '@/components/shared/GlowStatusBadge';
import { CategoryBadge } from '@/components/shared/CategoryBadge';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { StateDisplay } from '@/components/shared/StateDisplay';
import { Button } from '@/components/ui/Button';
import { useFormula } from '@/hooks/useFormulas';
import { formulaStatusVariant } from '@/types/batch3';
import { ROUTES } from '@/lib/routes';
import { useToast } from '@/components/shared/ToastStack';
import { MOCK_FORMULA_LIST } from '@/mocks/formulas';

function LabelValue({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium uppercase tracking-wide" style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}>
        {label}
      </span>
      <div className="text-sm" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)', lineHeight: 1.6 }}>
        {children}
      </div>
    </div>
  );
}

function fmtDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return iso;
  }
}

export function FormulaDetailPage() {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const { push } = useToast();

  const { data: formula, isLoading, isError } = useFormula(code);
  const [showDeprecateDialog, setShowDeprecateDialog] = useState(false);

  if (isLoading) return <StateDisplay kind="loading" />;
  if (isError || !formula) return <StateDisplay kind="error" title="Không tìm thấy công thức" />;

  const statusLabel = formula.status === 'Active' ? 'Hoạt động' : formula.status === 'Draft' ? 'Nháp' : 'Ngừng dùng';

  // Get sku_count from the list item
  const listItem = MOCK_FORMULA_LIST.find((r) => r.formula_code === formula.formula_code);
  const skuCount = listItem?.sku_count ?? 0;

  const handleActivate = () => {
    push({ title: `Đã kích hoạt công thức ${formula.formula_code}.`, variant: 'success' });
  };

  const handleDeprecate = () => {
    setShowDeprecateDialog(false);
    push({ title: `Đã ngừng dùng công thức ${formula.formula_code}.`, variant: 'success' });
  };

  const totalDosage = (formula.formula_lines ?? []).reduce((s, l) => s + l.dosage, 0);

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumb
        items={[
          { label: 'Trang chủ', href: '/' },
          { label: 'Công thức', href: ROUTES.formulas },
          { label: formula.formula_name },
        ]}
      />

      <PageHeader
        title={formula.formula_name}
        status={<GlowStatusBadge variant={formulaStatusVariant(formula.status)} label={statusLabel} />}
        actions={
          <div className="flex items-center gap-2">
            {formula.status === 'Draft' && (
              <>
                <Button variant="primary" onClick={handleActivate}>Kích hoạt</Button>
                <Button variant="secondary" onClick={() => navigate(`/formulas/${formula.formula_code}/edit`)}>
                  <Pencil className="w-4 h-4 mr-1" />
                  Sửa
                </Button>
              </>
            )}
            {formula.status === 'Active' && (
              <Button
                variant="ghost"
                onClick={() => setShowDeprecateDialog(true)}
                style={{ color: 'var(--error)', border: '1px solid var(--error)' }}
              >
                <AlertOctagon className="w-4 h-4 mr-1" />
                Ngừng dùng
              </Button>
            )}
          </div>
        }
      />

      {/* Section 1 — Thông tin chung */}
      <FormSection title="Thông tin chung">
        <div className="grid grid-cols-2 gap-x-12 gap-y-5">
          <LabelValue label="Mã công thức">{formula.formula_code}</LabelValue>
          <LabelValue label="Trạng thái">
            <GlowStatusBadge variant={formulaStatusVariant(formula.status)} label={statusLabel} />
          </LabelValue>

          <LabelValue label="Tên công thức">{formula.formula_name}</LabelValue>
          <LabelValue label="Ngày hiệu lực">{fmtDate(formula.effective_date)}</LabelValue>

          <LabelValue label="Thương nhân">{formula.merchant_name ?? formula.merchant_code}</LabelValue>
          <LabelValue label="Mô tả">
            {formula.description
              ? <em style={{ color: 'var(--on-surface-muted)' }}>{formula.description}</em>
              : <span style={{ color: 'var(--on-surface-muted)' }}>—</span>}
          </LabelValue>

          <LabelValue label="Dòng sản phẩm">{formula.product_line_name ?? formula.product_line}</LabelValue>
          <LabelValue label="Ngày tạo">{fmtDate(formula.created_at)}</LabelValue>
        </div>
      </FormSection>

      {/* Section 2 — NVL phối trộn */}
      <FormSection title="NVL phối trộn (Formula_Line)">
        <p className="text-xs mb-4" style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}>
          NVL N1 (NL chính) + N2 (Phụ gia) trong công thức. Dosage = kg/lít NVL per 1 tấn thành phẩm.
        </p>
        {(formula.formula_lines?.length ?? 0) > 0 ? (
          <>
            <div className="overflow-x-auto rounded-xl" style={{ background: 'var(--surface-container-low)' }}>
              <table className="w-full text-sm" style={{ borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'var(--surface-container)' }}>
                    {['Mã NVL', 'Tên NVL', 'Nhóm', 'Dosage', 'Đơn vị'].map((h, i) => (
                      <th
                        key={h}
                        className={`px-4 py-3 font-medium text-xs uppercase tracking-wide ${i >= 3 ? 'text-right' : 'text-left'}`}
                        style={{ color: 'var(--on-surface-variant)', fontFamily: 'var(--font-body)' }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {formula.formula_lines!.map((line) => {
                    const cv = line.category === 'NL_Chinh' ? 'nl_chinh' as const : 'phu_gia' as const;
                    return (
                      <tr key={line.material_code} style={{ borderTop: '1px solid var(--outline-variant)' }}>
                        <td className="px-4 py-2">
                          <span className="font-mono text-xs" style={{ fontFamily: 'monospace', color: 'var(--on-surface)' }}>{line.material_code}</span>
                        </td>
                        <td className="px-4 py-2" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>{line.material_name}</td>
                        <td className="px-4 py-2"><CategoryBadge variant={cv} /></td>
                        <td className="px-4 py-2 text-right">
                          <span className="font-medium" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
                            {line.dosage.toLocaleString('vi-VN', { minimumFractionDigits: 1 })}
                          </span>
                        </td>
                        <td className="px-4 py-2 text-right" style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}>
                          {line.unit_display ?? line.unit}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-xs mt-3" style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}>
              Tổng dosage: <strong>{totalDosage.toLocaleString('vi-VN', { minimumFractionDigits: 1 })}</strong> — Giá trị tham khảo, không validate tổng Phase 1.
            </p>
          </>
        ) : (
          <StateDisplay kind="empty" title="Chưa có NVL phối trộn" description="Công thức này chưa có dòng NVL nào." />
        )}
      </FormSection>

      {/* Deprecate dialog */}
      {skuCount > 0 ? (
        <ConfirmDialog
          open={showDeprecateDialog}
          variant="cascade-warning"
          title="Xác nhận ngừng dùng công thức"
          description={`Ngừng dùng CT ${formula.formula_code} — ${formula.formula_name}?`}
          cascadeMessage={
            <ul className="list-disc list-inside space-y-1 text-sm" style={{ color: 'var(--on-surface)' }}>
              <li>{skuCount} SKU tham chiếu công thức này sẽ nhận thông báo cần review</li>
              <li>BOM liên quan sẽ được thông báo cần kiểm tra</li>
              <li className="mt-2 list-none text-xs" style={{ color: 'var(--on-surface-muted)' }}>
                Các SKU và BOM không bị thay đổi tự động.
              </li>
            </ul>
          }
          confirmLabel="Ngừng dùng"
          onConfirm={handleDeprecate}
          onClose={() => setShowDeprecateDialog(false)}
        />
      ) : (
        <ConfirmDialog
          open={showDeprecateDialog}
          variant="simple"
          title="Ngừng dùng công thức"
          description={`Ngừng dùng CT ${formula.formula_code}? Thao tác không hoàn tác.`}
          confirmLabel="Ngừng dùng"
          onConfirm={handleDeprecate}
          onClose={() => setShowDeprecateDialog(false)}
        />
      )}
    </div>
  );
}
