import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageHeader } from '@/components/shared/PageHeader';
import { FormSection } from '@/components/shared/FormSection';
import { GlowStatusBadge } from '@/components/shared/GlowStatusBadge';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { StateDisplay } from '@/components/shared/StateDisplay';
import { Button } from '@/components/ui/Button';
import { BomSectionA } from '@/components/shared/BomSectionA';
import { BomSectionB, type BomSectionBRow } from '@/components/shared/BomSectionB';
import { useBom } from '@/hooks/useBoms';
import { bomStatusVariant } from '@/types/batch3';
import type { BomLineDto } from '@/types/batch3';
import { ROUTES } from '@/lib/routes';
import { useToast } from '@/components/shared/ToastStack';
import { MOCK_MATERIAL_LIST } from '@/mocks/materials';
import { MOCK_UOMS } from '@/mocks/uoms';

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

function toBRow(line: BomLineDto): BomSectionBRow {
  return { ...line, _id: line.material_code };
}

export function BomDetailPage() {
  const { code } = useParams<{ code: string }>();
  const { push } = useToast();

  const { data: bom, isLoading, isError } = useBom(code);
  const [editMode, setEditMode] = useState(false);
  const [sectionALines, setSectionALines] = useState<BomLineDto[]>([]);
  const [sectionBLines, setSectionBLines] = useState<BomSectionBRow[]>([]);
  const [showToggleDraftDialog, setShowToggleDraftDialog] = useState(false);
  const [showActivateDialog, setShowActivateDialog] = useState(false);

  // Initialize lines from data
  const aLines = sectionALines.length > 0 ? sectionALines : bom?.section_a ?? [];
  const bLines = sectionBLines.length > 0 ? sectionBLines : (bom?.section_b ?? []).map(toBRow);

  if (isLoading) return <StateDisplay kind="loading" />;
  if (isError || !bom) return <StateDisplay kind="error" title="Không tìm thấy BOM" />;

  const statusLabel = bom.status === 'Active' ? 'Hoạt động' : 'Nháp';

  // Resolve formula code from sku (crude approach — works for BOM-001)
  const formulaCode = bom.sku_code.slice(-3); // last 3 chars = formula code by SKU convention

  const materialN3Options = MOCK_MATERIAL_LIST
    .filter((m) => m.category === 'Bao_Bi' && m.status === 'Active')
    .map((m) => ({ material_code: m.material_code, material_name: m.material_name }));

  const uomOptions = MOCK_UOMS
    .filter((u) => u.status === 'Active')
    .map((u) => ({ uom_code: u.uom_code, uom_name: u.uom_name }));

  const handleLossRateChange = (material_code: string, loss_rate: number) => {
    const base = aLines;
    setSectionALines(base.map((l) => l.material_code === material_code ? { ...l, loss_rate } : l));
  };

  const handleToggleDraft = () => {
    setShowToggleDraftDialog(false);
    push({ title: `Đã chuyển BOM ${bom.bom_code} về trạng thái Nháp.`, variant: 'info' });
  };

  const handleActivate = () => {
    setShowActivateDialog(false);
    setEditMode(false);
    push({ title: `Đã kích hoạt BOM ${bom.bom_code}.`, variant: 'success' });
  };

  const handleSaveEdit = () => {
    setEditMode(false);
    push({ title: 'Đã lưu thay đổi BOM.', variant: 'success' });
  };

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumb
        items={[
          { label: 'Trang chủ', href: '/' },
          { label: 'Định mức vật tư', href: ROUTES.boms },
          { label: bom.bom_code },
        ]}
      />

      <PageHeader
        title={bom.bom_code}
        status={<GlowStatusBadge variant={bomStatusVariant(bom.status)} label={statusLabel} />}
        actions={
          <div className="flex items-center gap-2">
            {bom.status === 'Active' && (
              <Button variant="secondary" onClick={() => setShowToggleDraftDialog(true)}>
                Chuyển Nháp
              </Button>
            )}
            {bom.status === 'Draft' && (
              <>
                <Button variant="primary" onClick={() => setShowActivateDialog(true)}>Kích hoạt</Button>
                {!editMode ? (
                  <Button variant="secondary" onClick={() => setEditMode(true)}>Sửa</Button>
                ) : (
                  <Button variant="primary" onClick={handleSaveEdit}>Lưu thay đổi</Button>
                )}
              </>
            )}
          </div>
        }
      />

      {/* Section 1 — Thông tin */}
      <FormSection title="Thông tin">
        <div className="grid grid-cols-2 gap-x-12 gap-y-5">
          <div className="flex flex-col gap-5">
            <LabelValue label="Mã BOM">{bom.bom_code}</LabelValue>
            <LabelValue label="SKU">
              <Link
                to={`/skus/${bom.sku_code}`}
                className="hover:underline font-mono"
                style={{ color: 'var(--primary)', fontFamily: 'monospace' }}
              >
                {bom.sku_display ?? bom.sku_code}
              </Link>
            </LabelValue>
            <LabelValue label="Tên sản phẩm">{bom.product_name ?? '—'}</LabelValue>
          </div>
          <div className="flex flex-col gap-5">
            <LabelValue label="Trạng thái">
              <GlowStatusBadge variant={bomStatusVariant(bom.status)} label={statusLabel} />
            </LabelValue>
            <LabelValue label="Ngày hiệu lực">
              {new Date(bom.effective_date).toLocaleDateString('vi-VN')}
            </LabelValue>
            <LabelValue label="Công thức nguồn">
              <Link
                to={`/formulas/${formulaCode}`}
                className="hover:underline"
                style={{ color: 'var(--primary)', fontFamily: 'var(--font-body)' }}
              >
                {formulaCode}
              </Link>
            </LabelValue>
            <LabelValue label="Ngày tạo">
              {bom.created_at ? new Date(bom.created_at).toLocaleDateString('vi-VN') : '—'}
            </LabelValue>
          </div>
        </div>
      </FormSection>

      {/* Section 2 — Section A */}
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
        <p className="text-xs mb-4" style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}>
          Auto-fill từ Formula {formulaCode}. Read-only trừ tỷ lệ hao hụt.
        </p>
        <BomSectionA
          lines={aLines}
          editMode={editMode && bom.status === 'Draft'}
          onLossRateChange={handleLossRateChange}
        />
        <p className="text-xs mt-3 italic" style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}>
          Để thay đổi NVL hoặc định mức, cần tạo Công thức mới + BOM mới.
        </p>
      </FormSection>

      {/* Section 3 — Section B */}
      <FormSection
        title="Bao bì"
        actions={
          <div className="flex items-center gap-2">
            <span
              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
              style={{ background: 'var(--warning-container)', color: 'var(--on-warning-container)', fontFamily: 'var(--font-body)' }}
            >
              Thủ công
            </span>
            {editMode && bom.status === 'Draft' && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  const newRow: BomSectionBRow = {
                    _id: crypto.randomUUID(),
                    bom_code: bom.bom_code,
                    material_code: '',
                    material_name: '',
                    category: 'Bao_Bi',
                    quantity: 0,
                    unit: '',
                    unit_display: '',
                    loss_rate: 0,
                    source: 'Manual',
                  };
                  setSectionBLines([...bLines, newRow]);
                }}
              >
                <Plus className="w-4 h-4 mr-1" />
                Thêm bao bì
              </Button>
            )}
          </div>
        }
      >
        <BomSectionB
          lines={bLines}
          onChange={setSectionBLines}
          materialOptions={materialN3Options}
          uomOptions={uomOptions}
          editMode={editMode && bom.status === 'Draft'}
        />
      </FormSection>

      {/* Dialogs */}
      <ConfirmDialog
        open={showToggleDraftDialog}
        variant="simple"
        title="Chuyển BOM về Nháp"
        description="Chuyển BOM về trạng thái Nháp? Sẽ cho phép sửa nội dung."
        confirmLabel="Chuyển Nháp"
        onConfirm={handleToggleDraft}
        onClose={() => setShowToggleDraftDialog(false)}
      />

      <ConfirmDialog
        open={showActivateDialog}
        variant="simple"
        title="Kích hoạt BOM"
        description="Kích hoạt BOM? Sẽ khoá sửa nội dung BOM."
        confirmLabel="Kích hoạt"
        onConfirm={handleActivate}
        onClose={() => setShowActivateDialog(false)}
      />
    </div>
  );
}
