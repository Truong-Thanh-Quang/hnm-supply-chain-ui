import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageHeader } from '@/components/shared/PageHeader';
import { FormSection } from '@/components/shared/FormSection';
import { GlowStatusBadge } from '@/components/shared/GlowStatusBadge';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { VarianceBadge } from '@/components/shared/VarianceBadge';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/shared/ToastStack';
import {
  MOCK_WEEK_W15,
  MOCK_WEEK_W14,
  MOCK_WEEK_W16,
  MOCK_WEEK_W17,
  MOCK_WEEK_W18,
  MOCK_WEEK_W13,
} from '@/mocks/production-plans';
import { ROUTES } from '@/lib/routes';
import type { ProductionPlanWeekDto, ProductionPlanWeekLineDto } from '@/types/batch4';

const STATUS_LABELS: Record<string, string> = {
  Draft: 'Nháp',
  Active: 'Hoạt động',
  Completed: 'Hoàn thành',
  Cancelled: 'Đã huỷ',
};
const STATUS_BADGE: Record<string, 'draft' | 'active' | 'completed' | 'cancelled'> = {
  Draft: 'draft',
  Active: 'active',
  Completed: 'completed',
  Cancelled: 'cancelled',
};

const WEEK_PLAN_MAP: Record<string, ProductionPlanWeekDto> = {
  'PLAN-2026-W13': MOCK_WEEK_W13,
  'PLAN-2026-W14': MOCK_WEEK_W14,
  'PLAN-2026-W15': MOCK_WEEK_W15,
  'PLAN-2026-W16': MOCK_WEEK_W16,
  'PLAN-2026-W17': MOCK_WEEK_W17,
  'PLAN-2026-W18': MOCK_WEEK_W18,
};

function resolveWeekPlan(code: string): ProductionPlanWeekDto | null {
  return WEEK_PLAN_MAP[code] ?? null;
}

// Compute per-line variance: ((qty_week × 4 - qty_month) / qty_month) × 100
function computeLineVariance(line: ProductionPlanWeekLineDto): number | null {
  if (line.month_quantity == null || line.month_quantity === 0) return null;
  return ((line.quantity * 4 - line.month_quantity) / line.month_quantity) * 100;
}

export function ProductionPlanWeekDetailPage() {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const { push } = useToast();

  const plan = resolveWeekPlan(code ?? '');

  const [status, setStatus] = useState<'Draft' | 'Active' | 'Completed' | 'Cancelled'>(plan?.status ?? 'Draft');
  const [lines, setLines] = useState<ProductionPlanWeekLineDto[]>(plan?.lines ?? []);
  const [isEditMode, setIsEditMode] = useState(false);
  const [showActivateDialog, setShowActivateDialog] = useState(false);
  const [showCompleteDialog, setShowCompleteDialog] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  if (!plan) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <Breadcrumb
          items={[
            { label: 'Trang chủ', href: '/' },
            { label: 'KH Tuần', href: ROUTES.plansWeeks },
            { label: code ?? '—' },
          ]}
        />
        <div
          style={{
            background: 'var(--surface-container-lowest)',
            borderRadius: 12,
            padding: '48px 32px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div style={{ fontSize: 40, lineHeight: 1 }}>📋</div>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 600, color: 'var(--on-surface)', margin: 0 }}>
            Không tìm thấy KH Tuần
          </p>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--on-surface-muted)', margin: 0 }}>
            Mã <span style={{ fontFamily: 'monospace', color: 'var(--on-surface)' }}>{code}</span> không tồn tại hoặc chưa có dữ liệu.
          </p>
          <Button variant="secondary" onClick={() => navigate(ROUTES.plansWeeks)} style={{ marginTop: 8 }}>
            ← Quay lại danh sách
          </Button>
        </div>
      </div>
    );
  }

  const totalWeekQty = lines.reduce((s, l) => s + l.quantity, 0);
  const totalMonthQty = lines.reduce((s, l) => s + (l.month_quantity ?? 0), 0);
  const totalVariance = totalMonthQty > 0
    ? ((totalWeekQty * 4 - totalMonthQty) / totalMonthQty) * 100
    : null;

  const handleActivate = () => {
    setStatus('Active');
    setIsEditMode(false);
    push({ title: `Đã kích hoạt ${plan.plan_code}.`, variant: 'success' });
    setShowActivateDialog(false);
  };

  const handleComplete = () => {
    setStatus('Completed');
    push({ title: `Đã hoàn thành ${plan.plan_code}.`, variant: 'success' });
    setShowCompleteDialog(false);
  };

  const handleCancel = () => {
    setStatus('Cancelled');
    push({ title: `Đã huỷ ${plan.plan_code}.`, variant: 'success' });
    setShowCancelDialog(false);
  };

  const handleQtyChange = (sku_code: string, value: number) => {
    setLines((prev) =>
      prev.map((l) => l.sku_code === sku_code ? { ...l, quantity: value } : l)
    );
  };

  const handleRemoveLine = (sku_code: string) => {
    setLines((prev) => prev.filter((l) => l.sku_code !== sku_code));
  };

  const labelStyle: React.CSSProperties = {
    color: 'var(--on-surface-variant)',
    fontSize: 13,
    fontFamily: 'var(--font-body)',
  };
  const valueStyle: React.CSSProperties = {
    color: 'var(--on-surface)',
    fontSize: 14,
    fontFamily: 'var(--font-body)',
    fontWeight: 500,
  };

  const isImmutable = status === 'Completed' || status === 'Cancelled';

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumb
        items={[
          { label: 'Trang chủ', href: '/' },
          { label: 'KH Tuần', href: ROUTES.plansWeeks },
          { label: plan.plan_code },
        ]}
      />

      <PageHeader
        title={`KH Tuần W${plan.week_number}/${plan.year}`}
        status={
          <GlowStatusBadge
            variant={STATUS_BADGE[status] ?? 'draft'}
            label={STATUS_LABELS[status] ?? status}
          />
        }
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            {status === 'Draft' && (
              <>
                <Button variant="primary" onClick={() => setShowActivateDialog(true)}>Kích hoạt</Button>
                <Button variant="secondary" onClick={() => setIsEditMode((v) => !v)}>
                  {isEditMode ? 'Kết thúc sửa' : 'Sửa'}
                </Button>
                <Button variant="destructive" onClick={() => setShowCancelDialog(true)}>Huỷ KH</Button>
              </>
            )}
            {status === 'Active' && (
              <>
                <Button variant="primary" onClick={() => navigate(`/material-demand?plan=${plan.plan_code}`)}>
                  Tính NVL
                </Button>
                <Button variant="secondary" onClick={() => setShowCompleteDialog(true)}>Hoàn thành</Button>
                <Button variant="destructive" onClick={() => setShowCancelDialog(true)}>Huỷ KH</Button>
              </>
            )}
          </div>
        }
      />

      {/* Section 1 — Thông tin */}
      <FormSection title="Thông tin">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 32px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={labelStyle}>Mã KH</span>
              <span style={{ ...valueStyle, fontFamily: 'monospace' }}>{plan.plan_code}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={labelStyle}>Tuần</span>
              <span style={valueStyle}>W{plan.week_number} (07/04 – 13/04/{plan.year})</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={labelStyle}>KH Tháng</span>
              {plan.month_plan_code ? (
                <Link
                  to={`/plans/months/${plan.month_plan_code}`}
                  style={{ color: 'var(--primary)', fontFamily: 'var(--font-body)', fontSize: 14, fontWeight: 500 }}
                >
                  {plan.month_plan_code}
                </Link>
              ) : (
                <span style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)', fontSize: 14 }}>—</span>
              )}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={labelStyle}>Variance vs Tháng</span>
              <VarianceBadge value={plan.variance_vs_month} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={labelStyle}>Trạng thái</span>
              <GlowStatusBadge variant={STATUS_BADGE[status] ?? 'draft'} label={STATUS_LABELS[status] ?? status} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={labelStyle}>Tổng SKU</span>
              <span style={valueStyle}>{lines.length}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={labelStyle}>Tổng sản lượng</span>
              <span style={valueStyle}>
                {totalWeekQty.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} tấn
              </span>
            </div>
            {plan.note && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
                <span style={labelStyle}>Ghi chú</span>
                <span style={{ ...valueStyle, textAlign: 'right', maxWidth: 260 }}>{plan.note}</span>
              </div>
            )}
            {plan.activated_by && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={labelStyle}>Người duyệt</span>
                <span style={{ ...valueStyle, fontSize: 13 }}>
                  {plan.activated_by}{' '}
                  {plan.activated_at && `(${new Date(plan.activated_at).toLocaleDateString('vi-VN')})`}
                </span>
              </div>
            )}
          </div>
        </div>
      </FormSection>

      {/* Section 2 — SKU lines */}
      <FormSection title="Chi tiết SKU sản xuất">
        <p style={{ fontSize: 13, color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)', marginBottom: 12 }}>
          Đơn vị: tấn / 1000 lít
        </p>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-body)', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--outline-variant)' }}>
              <th style={{ padding: '8px 12px', textAlign: 'left', color: 'var(--on-surface-variant)', fontWeight: 500 }}>SKU</th>
              <th style={{ padding: '8px 12px', textAlign: 'left', color: 'var(--on-surface-variant)', fontWeight: 500 }}>Tên SP</th>
              <th style={{ padding: '8px 12px', textAlign: 'left', color: 'var(--on-surface-variant)', fontWeight: 500 }}>Thương nhân</th>
              <th style={{ padding: '8px 12px', textAlign: 'right', color: 'var(--on-surface-variant)', fontWeight: 500 }}>SL Tuần (tấn)</th>
              <th style={{ padding: '8px 12px', textAlign: 'right', color: 'var(--on-surface-variant)', fontWeight: 500 }}>SL Tháng (tấn)</th>
              <th style={{ padding: '8px 12px', textAlign: 'right', color: 'var(--on-surface-variant)', fontWeight: 500 }}>Variance</th>
              {isEditMode && <th style={{ width: 60 }} />}
            </tr>
          </thead>
          <tbody>
            {lines.map((line) => {
              const variance = computeLineVariance(line);
              return (
                <tr
                  key={line.sku_code}
                  style={{ borderBottom: '1px solid var(--outline-variant)' }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-container-high)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = '')}
                >
                  <td style={{ padding: '8px 12px', fontFamily: 'monospace' }}>{line.sku_display ?? line.sku_code}</td>
                  <td style={{ padding: '8px 12px' }}>{line.product_name ?? '—'}</td>
                  <td style={{ padding: '8px 12px', color: 'var(--on-surface-muted)' }}>{line.merchant_name ?? '—'}</td>
                  <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 600 }}>
                    {isEditMode && !isImmutable ? (
                      <input
                        type="number"
                        min={0.001}
                        step={0.1}
                        value={line.quantity}
                        onChange={(e) => handleQtyChange(line.sku_code, parseFloat(e.target.value) || 0)}
                        style={{
                          width: 80,
                          height: 32,
                          padding: '0 8px',
                          fontSize: 13,
                          borderRadius: '4px 4px 0 0',
                          border: 'none',
                          borderBottom: '2px solid var(--primary)',
                          outline: 'none',
                          background: 'var(--surface-container-highest)',
                          color: 'var(--on-surface)',
                          fontFamily: 'var(--font-body)',
                          textAlign: 'right',
                        }}
                      />
                    ) : (
                      line.quantity.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
                    )}
                  </td>
                  <td style={{ padding: '8px 12px', textAlign: 'right', color: 'var(--on-surface-muted)' }}>
                    {line.month_quantity != null
                      ? line.month_quantity.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
                      : '—'}
                  </td>
                  <td style={{ padding: '8px 12px', textAlign: 'right' }}>
                    <VarianceBadge value={variance} />
                  </td>
                  {isEditMode && (
                    <td style={{ padding: '8px 8px', textAlign: 'center' }}>
                      <button
                        type="button"
                        onClick={() => handleRemoveLine(line.sku_code)}
                        style={{
                          background: 'none', border: 'none', cursor: 'pointer',
                          color: 'var(--error)', fontSize: 12, fontFamily: 'var(--font-body)',
                          padding: '4px 8px', borderRadius: 4,
                        }}
                      >
                        Gỡ
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr style={{ background: 'var(--surface-container-low)', fontWeight: 600 }}>
              <td style={{ padding: '8px 12px' }}>Tổng</td>
              <td colSpan={2} />
              <td style={{ padding: '8px 12px', textAlign: 'right' }}>
                {totalWeekQty.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
              </td>
              <td style={{ padding: '8px 12px', textAlign: 'right', color: 'var(--on-surface-muted)' }}>
                {totalMonthQty > 0 ? (totalMonthQty / 4).toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : '—'}
              </td>
              <td style={{ padding: '8px 12px', textAlign: 'right' }}>
                <VarianceBadge value={totalVariance} />
              </td>
              {isEditMode && <td />}
            </tr>
            {isEditMode && !isImmutable && (
              <tr>
                <td colSpan={7} style={{ padding: '8px 12px' }}>
                  <Button variant="secondary">+ Thêm SKU</Button>
                </td>
              </tr>
            )}
          </tfoot>
        </table>
      </FormSection>

      {/* Dialogs */}
      <ConfirmDialog
        open={showActivateDialog}
        variant="simple"
        title={`Kích hoạt KH Tuần W${plan.week_number}?`}
        description="Kích hoạt sẽ khoá sửa KH Tuần này."
        confirmLabel="Kích hoạt"
        cancelLabel="Huỷ"
        onConfirm={handleActivate}
        onClose={() => setShowActivateDialog(false)}
      />

      <ConfirmDialog
        open={showCompleteDialog}
        variant="simple"
        title={`Hoàn thành KH Tuần W${plan.week_number}?`}
        description="Không thể sửa sau khi hoàn thành."
        confirmLabel="Hoàn thành"
        cancelLabel="Huỷ"
        onConfirm={handleComplete}
        onClose={() => setShowCompleteDialog(false)}
      />

      <ConfirmDialog
        open={showCancelDialog}
        variant="cascade-warning"
        title={`Huỷ KH Tuần W${plan.week_number}?`}
        description="Dữ liệu giữ lại phục vụ audit."
        cascadeMessage={<span>Không thể hoàn tác sau khi huỷ.</span>}
        confirmLabel="Xác nhận huỷ"
        cancelLabel="Giữ lại"
        onConfirm={handleCancel}
        onClose={() => setShowCancelDialog(false)}
      />
    </div>
  );
}
