import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageHeader } from '@/components/shared/PageHeader';
import { FormSection } from '@/components/shared/FormSection';
import { GlowStatusBadge } from '@/components/shared/GlowStatusBadge';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { StateDisplay } from '@/components/shared/StateDisplay';
import { VarianceBadge } from '@/components/shared/VarianceBadge';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/shared/ToastStack';
import { MOCK_MONTH_APRIL, MOCK_MONTH_MAY, MOCK_MONTH_MARCH, MOCK_MONTH_FEB } from '@/mocks/production-plans';
import { ROUTES } from '@/lib/routes';
import type { ProductionPlanMonthDto, ProductionPlanMonthLineDto } from '@/types/batch4';

const STATUS_LABELS: Record<string, string> = {
  Draft: 'Nháp',
  Active: 'Hoạt động',
  Closed: 'Đã đóng',
};
const STATUS_BADGE: Record<string, 'draft' | 'active' | 'closed'> = {
  Draft: 'draft',
  Active: 'active',
  Closed: 'closed',
};
const WEEK_STATUS_BADGE: Record<string, 'draft' | 'active' | 'completed' | 'cancelled'> = {
  Draft: 'draft',
  Active: 'active',
  Completed: 'completed',
  Cancelled: 'cancelled',
};
const WEEK_STATUS_LABELS: Record<string, string> = {
  Draft: 'Nháp',
  Active: 'Hoạt động',
  Completed: 'Hoàn thành',
  Cancelled: 'Đã huỷ',
};

const MONTH_PLAN_MAP: Record<string, ProductionPlanMonthDto> = {
  'PLAN-2026-02': MOCK_MONTH_FEB,
  'PLAN-2026-03': MOCK_MONTH_MARCH,
  'PLAN-2026-04': MOCK_MONTH_APRIL,
  'PLAN-2026-05': MOCK_MONTH_MAY,
};

function resolveMonthPlan(code: string): ProductionPlanMonthDto | null {
  return MONTH_PLAN_MAP[code] ?? null;
}

export function ProductionPlanMonthDetailPage() {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const { push } = useToast();

  const plan = resolveMonthPlan(code ?? '');

  const [status, setStatus] = useState<'Draft' | 'Active' | 'Closed'>(plan?.status ?? 'Draft');
  const [lines, setLines] = useState<ProductionPlanMonthLineDto[]>(plan?.lines ?? []);
  const [isEditMode, setIsEditMode] = useState(false);
  const [showActivateDialog, setShowActivateDialog] = useState(false);
  const [showCloseDialog, setShowCloseDialog] = useState(false);

  if (!plan) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <Breadcrumb
          items={[
            { label: 'Trang chủ', href: '/' },
            { label: 'KH Tháng', href: ROUTES.plansMonths },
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
            Không tìm thấy KH Tháng
          </p>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--on-surface-muted)', margin: 0 }}>
            Mã <span style={{ fontFamily: 'monospace', color: 'var(--on-surface)' }}>{code}</span> không tồn tại hoặc chưa có dữ liệu.
          </p>
          <Button variant="secondary" onClick={() => navigate(ROUTES.plansMonths)} style={{ marginTop: 8 }}>
            ← Quay lại danh sách
          </Button>
        </div>
      </div>
    );
  }

  const totalQty = lines.reduce((s, l) => s + l.quantity, 0);
  const weekTotalQty = plan.linked_weeks.reduce((s, w) => s + w.total_quantity, 0);

  const handleActivate = () => {
    setStatus('Active');
    setIsEditMode(false);
    push({ title: `Đã kích hoạt ${plan.month_plan_code}.`, variant: 'success' });
    setShowActivateDialog(false);
  };

  const handleClose = () => {
    setStatus('Closed');
    push({ title: `Đã đóng ${plan.month_plan_code}.`, variant: 'success' });
    setShowCloseDialog(false);
  };

  const handleQuantityChange = (sku_code: string, value: number) => {
    setLines((prev) => prev.map((l) => l.sku_code === sku_code ? { ...l, quantity: value } : l));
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

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumb
        items={[
          { label: 'Trang chủ', href: '/' },
          { label: 'KH Tháng', href: ROUTES.plansMonths },
          { label: plan.month_plan_code },
        ]}
      />

      <PageHeader
        title={`KH Tháng ${plan.month}/${plan.year}`}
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
              </>
            )}
            {status === 'Active' && (
              <>
                <Button variant="destructive-outline" onClick={() => setShowCloseDialog(true)}>Đóng KH</Button>
                <Button variant="primary" onClick={() => navigate(`/material-demand?month_plan=${plan.month_plan_code}`)}>
                  Tính NVL
                </Button>
              </>
            )}
          </div>
        }
      />

      {/* Section 1 — Thông tin */}
      <FormSection title="Thông tin">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 32px' }}>
          <div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={labelStyle}>Mã KH</span>
                <span style={{ ...valueStyle, fontFamily: 'monospace' }}>{plan.month_plan_code}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={labelStyle}>Tháng</span>
                <span style={valueStyle}>{plan.month}/{plan.year}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={labelStyle}>Tổng SKU</span>
                <span style={valueStyle}>{lines.length}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={labelStyle}>Tổng sản lượng</span>
                <span style={valueStyle}>
                  {totalQty.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} tấn
                </span>
              </div>
            </div>
          </div>
          <div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={labelStyle}>Trạng thái</span>
                <GlowStatusBadge variant={STATUS_BADGE[status] ?? 'draft'} label={STATUS_LABELS[status] ?? status} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={labelStyle}>Người tạo</span>
                <span style={valueStyle}>{plan.created_by ?? '—'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={labelStyle}>Ngày tạo</span>
                <span style={valueStyle}>
                  {plan.created_at ? new Date(plan.created_at).toLocaleDateString('vi-VN') : '—'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </FormSection>

      {/* Section 2 — SKU lines */}
      <FormSection title="Danh sách SKU sản xuất">
        <p style={{ fontSize: 13, color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)', marginBottom: 12 }}>
          Đơn vị: tấn / 1000 lít. Tổng:{' '}
          <strong style={{ color: 'var(--on-surface)' }}>
            {totalQty.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} tấn
          </strong>.
        </p>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-body)', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--outline-variant)' }}>
              <th style={{ padding: '8px 12px', textAlign: 'left', color: 'var(--on-surface-variant)', fontWeight: 500 }}>SKU</th>
              <th style={{ padding: '8px 12px', textAlign: 'left', color: 'var(--on-surface-variant)', fontWeight: 500 }}>Tên SP</th>
              <th style={{ padding: '8px 12px', textAlign: 'left', color: 'var(--on-surface-variant)', fontWeight: 500 }}>Thương nhân</th>
              <th style={{ padding: '8px 12px', textAlign: 'right', color: 'var(--on-surface-variant)', fontWeight: 500 }}>Sản lượng (tấn)</th>
              <th style={{ padding: '8px 12px', textAlign: 'right', color: 'var(--on-surface-variant)', fontWeight: 500 }}>% tổng</th>
              {isEditMode && <th style={{ width: 60 }} />}
            </tr>
          </thead>
          <tbody>
            {lines.map((line, idx) => (
              <tr
                key={line.sku_code}
                style={{
                  borderBottom: '1px solid var(--outline-variant)',
                  background: idx % 2 === 0 ? undefined : undefined, // no zebra
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-container-high)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = '')}
              >
                <td style={{ padding: '8px 12px', fontFamily: 'monospace' }}>{line.sku_display ?? line.sku_code}</td>
                <td style={{ padding: '8px 12px' }}>{line.product_name ?? '—'}</td>
                <td style={{ padding: '8px 12px', color: 'var(--on-surface-muted)' }}>{line.merchant_name ?? '—'}</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 600 }}>
                  {isEditMode ? (
                    <input
                      type="number"
                      min={0.001}
                      step={0.1}
                      value={line.quantity}
                      onChange={(e) => handleQuantityChange(line.sku_code, parseFloat(e.target.value) || 0)}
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
                  {totalQty > 0 ? ((line.quantity / totalQty) * 100).toFixed(1) : '0.0'}%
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
            ))}
          </tbody>
          <tfoot>
            <tr style={{ background: 'var(--surface-container-low)', fontWeight: 600 }}>
              <td style={{ padding: '8px 12px' }}>Tổng</td>
              <td colSpan={2} />
              <td style={{ padding: '8px 12px', textAlign: 'right' }}>
                {totalQty.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
              </td>
              <td style={{ padding: '8px 12px', textAlign: 'right' }}>100%</td>
              {isEditMode && <td />}
            </tr>
            {isEditMode && (
              <tr>
                <td colSpan={6} style={{ padding: '8px 12px' }}>
                  <Button variant="secondary">+ Thêm SKU</Button>
                </td>
              </tr>
            )}
          </tfoot>
        </table>
      </FormSection>

      {/* Section 3 — Linked weeks */}
      <FormSection title="KH Tuần liên kết">
        <p style={{ fontSize: 13, color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)', marginBottom: 12 }}>
          Các KH Tuần thuộc tháng này.
        </p>

        {plan.linked_weeks.length === 0 ? (
          <StateDisplay
            kind="empty"
            title="Chưa có KH Tuần nào"
            description="Chưa có KH Tuần nào liên kết tháng này."
          />
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-body)', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--outline-variant)' }}>
                <th style={{ padding: '8px 12px', textAlign: 'left', color: 'var(--on-surface-variant)', fontWeight: 500 }}>Tuần</th>
                <th style={{ padding: '8px 12px', textAlign: 'left', color: 'var(--on-surface-variant)', fontWeight: 500 }}>Trạng thái</th>
                <th style={{ padding: '8px 12px', textAlign: 'right', color: 'var(--on-surface-variant)', fontWeight: 500 }}>Sản lượng (tấn)</th>
                <th style={{ padding: '8px 12px', textAlign: 'center', color: 'var(--on-surface-variant)', fontWeight: 500 }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {plan.linked_weeks.map((w) => (
                <tr
                  key={w.plan_code}
                  style={{ borderBottom: '1px solid var(--outline-variant)' }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-container-high)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = '')}
                >
                  <td style={{ padding: '8px 12px', fontFamily: 'monospace' }}>W{w.week_number}</td>
                  <td style={{ padding: '8px 12px' }}>
                    <GlowStatusBadge
                      variant={WEEK_STATUS_BADGE[w.status] ?? 'draft'}
                      label={WEEK_STATUS_LABELS[w.status] ?? w.status}
                    />
                  </td>
                  <td style={{ padding: '8px 12px', textAlign: 'right' }}>
                    {w.total_quantity.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
                  </td>
                  <td style={{ padding: '8px 12px', textAlign: 'center' }}>
                    <Link
                      to={`/plans/weeks/${w.plan_code}`}
                      style={{ color: 'var(--primary)', fontFamily: 'var(--font-body)', fontSize: 13 }}
                    >
                      Xem →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr style={{ background: 'var(--surface-container-low)', fontWeight: 600 }}>
                <td style={{ padding: '8px 12px' }}>Tổng {plan.linked_weeks.length} tuần</td>
                <td />
                <td style={{ padding: '8px 12px', textAlign: 'right', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8 }}>
                  <span>{weekTotalQty.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} tấn</span>
                  {weekTotalQty !== totalQty && (
                    <VarianceBadge value={totalQty > 0 ? ((weekTotalQty - totalQty) / totalQty) * 100 : null} />
                  )}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        )}
      </FormSection>

      {/* Dialogs */}
      <ConfirmDialog
        open={showActivateDialog}
        variant="simple"
        title="Kích hoạt KH Tháng?"
        description="Kích hoạt sẽ khoá sửa KH Tháng này."
        confirmLabel="Kích hoạt"
        cancelLabel="Huỷ"
        onConfirm={handleActivate}
        onClose={() => setShowActivateDialog(false)}
      />

      <ConfirmDialog
        open={showCloseDialog}
        variant="simple"
        title={`Đóng KH Tháng ${plan.month}/${plan.year}?`}
        description="Thao tác không thể hoàn tác."
        confirmLabel="Đóng KH"
        cancelLabel="Huỷ"
        onConfirm={handleClose}
        onClose={() => setShowCloseDialog(false)}
      />
    </div>
  );
}
