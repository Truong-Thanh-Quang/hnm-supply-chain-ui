import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageHeader } from '@/components/shared/PageHeader';
import { FormSection } from '@/components/shared/FormSection';
import { GlowStatusBadge } from '@/components/shared/GlowStatusBadge';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { StateDisplay } from '@/components/shared/StateDisplay';
import { Button } from '@/components/ui/Button';
import { useSku } from '@/hooks/useSkus';
import { skuStatusVariant } from '@/types/batch3';
import { ROUTES } from '@/lib/routes';
import { useToast } from '@/components/shared/ToastStack';
import { MOCK_BOM_LIST } from '@/mocks/boms';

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

function InheritedTag() {
  return (
    <span
      className="inline-flex items-center px-1.5 py-0.5 rounded text-xs ml-2"
      style={{ background: 'var(--surface-container-low)', color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}
    >
      Kế thừa từ CT
    </span>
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

export function SkuDetailPage() {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const { push } = useToast();

  const { data: sku, isLoading, isError } = useSku(code);
  const [showDiscontinueDialog, setShowDiscontinueDialog] = useState(false);

  if (isLoading) return <StateDisplay kind="loading" />;
  if (isError || !sku) return <StateDisplay kind="error" title="Không tìm thấy SKU" />;

  const statusLabel = sku.status === 'Active' ? 'Hoạt động' : sku.status === 'Draft' ? 'Nháp' : 'Ngừng SX';

  // Find linked BOM
  const linkedBom = MOCK_BOM_LIST.find((b) => b.sku_code === sku.sku_code);

  const handleActivate = () => {
    push({ title: `Đã kích hoạt SKU ${sku.sku_code}.`, variant: 'success' });
  };

  const handleDiscontinue = () => {
    setShowDiscontinueDialog(false);
    push({ title: `Đã ngừng SX SKU ${sku.sku_code}.`, variant: 'success' });
  };

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumb
        items={[
          { label: 'Trang chủ', href: '/' },
          { label: 'SKU', href: ROUTES.skus },
          { label: sku.sku_display },
        ]}
      />

      <PageHeader
        title={sku.product_name}
        status={<GlowStatusBadge variant={skuStatusVariant(sku.status)} label={statusLabel} />}
        actions={
          <div className="flex items-center gap-2">
            {sku.status === 'Draft' && (
              <>
                <Button variant="primary" onClick={handleActivate}>Kích hoạt</Button>
                <Button variant="secondary" onClick={() => navigate(`/skus/${sku.sku_code}/edit`)}>Sửa</Button>
              </>
            )}
            {sku.status === 'Active' && (
              <Button
                variant="ghost"
                onClick={() => setShowDiscontinueDialog(true)}
                style={{ color: 'var(--error)', border: '1px solid var(--error)' }}
              >
                Ngừng SX
              </Button>
            )}
          </div>
        }
      />

      {/* Section 1 — Thông tin SKU */}
      <FormSection title="Thông tin SKU">
        <div className="grid grid-cols-2 gap-x-12 gap-y-5">
          <div className="flex flex-col gap-5">
            <LabelValue label="Mã SKU">
              <span className="font-mono" style={{ fontFamily: 'monospace' }}>{sku.sku_code}</span>
            </LabelValue>
            <LabelValue label="Hiển thị">
              <span className="font-mono" style={{ fontFamily: 'monospace' }}>{sku.sku_display}</span>
            </LabelValue>
            <LabelValue label="Tên sản phẩm">{sku.product_name}</LabelValue>
            <LabelValue label="Mã sản phẩm">{sku.product_code}</LabelValue>
            <LabelValue label="Công thức">
              <Link
                to={`/formulas/${sku.formula_code}`}
                className="hover:underline"
                style={{ color: 'var(--primary)', fontFamily: 'var(--font-body)' }}
              >
                {sku.formula_code} — {sku.formula_name ?? ''}
              </Link>
            </LabelValue>
          </div>

          <div className="flex flex-col gap-5">
            <LabelValue label="Thương nhân">
              {sku.merchant_name ?? sku.merchant_code}
              <InheritedTag />
            </LabelValue>
            <LabelValue label="Dòng sản phẩm">
              {sku.product_line_name ?? sku.product_line}
              <InheritedTag />
            </LabelValue>
            <LabelValue label="Thể tích">
              {sku.volume_label ?? sku.volume} ({sku.volume})
            </LabelValue>
            <LabelValue label="Mã vạch">
              {sku.barcode
                ? <>{sku.barcode} <span className="text-xs" style={{ color: 'var(--on-surface-muted)' }}>({sku.barcode_type})</span></>
                : <span style={{ color: 'var(--on-surface-muted)' }}>—</span>}
            </LabelValue>
            <LabelValue label="Override">
              {sku.is_override
                ? <>Có — <em style={{ color: 'var(--on-surface-muted)' }}>{sku.override_reason}</em></>
                : 'Không'}
            </LabelValue>
            <LabelValue label="Ngày tạo">{fmtDate(sku.created_at)}</LabelValue>
          </div>
        </div>
      </FormSection>

      {/* Section 2 — BOM */}
      <FormSection title="Định mức vật tư (BOM)">
        {sku.has_bom && linkedBom ? (
          <>
            <div
              className="flex items-center gap-4 px-4 py-3 rounded-lg mb-4 text-sm"
              style={{ background: 'var(--surface-container-low)', color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}
            >
              <span className="font-medium">{linkedBom.bom_code}</span>
              <span style={{ color: 'var(--on-surface-muted)' }}>·</span>
              <GlowStatusBadge
                variant={linkedBom.status === 'Active' ? 'active' : 'draft'}
                label={linkedBom.status === 'Active' ? 'Hoạt động' : 'Nháp'}
              />
              <span style={{ color: 'var(--on-surface-muted)' }}>·</span>
              <span style={{ color: 'var(--on-surface-muted)' }}>
                Hiệu lực: {new Date(linkedBom.effective_date).toLocaleDateString('vi-VN')}
              </span>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate(`/boms/${linkedBom.bom_code}`)}
                className="ml-auto"
              >
                Xem chi tiết BOM →
              </Button>
            </div>
            <p className="text-xs" style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}>
              BOM gồm {linkedBom.line_count_a} dòng NVL phối trộn + {linkedBom.line_count_b} dòng bao bì.
            </p>
          </>
        ) : (
          <StateDisplay
            kind="empty"
            title="SKU chưa có BOM"
            description="Tạo BOM để hoàn thiện định mức vật tư cho sản phẩm này."
            icon={<Package style={{ width: 20, height: 20, color: 'var(--on-surface-muted)' }} />}
            action={
              <Button variant="primary" onClick={() => navigate(`/boms/new?sku=${sku.sku_code}`)}>
                + Tạo BOM
              </Button>
            }
          />
        )}
      </FormSection>

      {/* Discontinue dialog */}
      {sku.has_bom ? (
        <ConfirmDialog
          open={showDiscontinueDialog}
          variant="cascade-warning"
          title={`Ngừng SX SKU ${sku.sku_code}?`}
          description={`Ngừng sản xuất "${sku.product_name}"?`}
          cascadeMessage={
            <p className="text-sm" style={{ color: 'var(--on-surface)' }}>
              {linkedBom?.bom_code ?? 'BOM'} liên kết sẽ bị vô hiệu. Không thể dùng trong kế hoạch SX mới.
            </p>
          }
          confirmLabel="Ngừng SX"
          onConfirm={handleDiscontinue}
          onClose={() => setShowDiscontinueDialog(false)}
        />
      ) : (
        <ConfirmDialog
          open={showDiscontinueDialog}
          variant="simple"
          title={`Ngừng SX SKU ${sku.sku_code}?`}
          description={`Ngừng sản xuất "${sku.product_name}"? Thao tác không hoàn tác.`}
          confirmLabel="Ngừng SX"
          onConfirm={handleDiscontinue}
          onClose={() => setShowDiscontinueDialog(false)}
        />
      )}
    </div>
  );
}
