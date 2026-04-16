import { ArrowRight } from 'lucide-react';

export interface SkuCodePreviewProps {
  merchantCode: string;
  productCode: string;
  volumeCode: string;
  productLine: string;
  formulaCode: string;
  isOverride?: boolean;
  overrideCode?: string;
  /** If code already exists in mock data */
  isDuplicate?: boolean;
}

function Segment({ value, label }: { value: string; label: string }) {
  const filled = Boolean(value);
  return (
    <div className="flex flex-col items-center gap-1">
      <span
        className="inline-flex items-center justify-center px-2.5 py-1 rounded font-mono text-sm font-medium min-w-10 text-center"
        style={{
          background: filled ? 'var(--primary-container)' : 'var(--surface-container)',
          color: filled ? 'var(--on-primary-container)' : 'var(--on-surface-muted)',
          border: filled ? 'none' : '1px dashed var(--outline-variant)',
        }}
      >
        {value || '—'}
      </span>
      <span className="text-[10px]" style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}>
        {label}
      </span>
    </div>
  );
}

export function SkuCodePreview({
  merchantCode,
  productCode,
  volumeCode,
  productLine,
  formulaCode,
  isOverride = false,
  overrideCode = '',
  isDuplicate = false,
}: SkuCodePreviewProps) {
  const allFilled = merchantCode && productCode && volumeCode && productLine && formulaCode;
  const autoCode = allFilled ? `${merchantCode}${productCode}${volumeCode}${productLine}${formulaCode}` : '';
  const autoDisplay = allFilled
    ? `${merchantCode} ${productCode} ${volumeCode} ${productLine} ${formulaCode}`
    : '';

  const resultCode = isOverride ? overrideCode : autoCode;
  const resultDisplay = isOverride ? overrideCode : autoDisplay;

  return (
    <div
      className="rounded-xl px-5 py-4 mt-4"
      style={{ background: 'var(--primary-fixed, #EEF2FF)', border: '1px solid var(--outline-variant)' }}
    >
      <p
        className="text-sm font-medium mb-3"
        style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}
      >
        Mã SKU tự sinh
        {isOverride && (
          <span
            className="ml-2 text-xs font-normal px-1.5 py-0.5 rounded"
            style={{ background: 'var(--warning-container)', color: 'var(--on-warning-container)' }}
          >
            Override
          </span>
        )}
      </p>

      {!isOverride && (
        <div className="flex items-end gap-2 flex-wrap mb-4">
          <Segment value={merchantCode} label="Thương nhân" />
          <Segment value={productCode} label="Mã SP" />
          <Segment value={volumeCode} label="Thể tích" />
          <Segment value={productLine} label="Dòng SP" />
          <Segment value={formulaCode} label="Công thức" />

          <div className="flex items-center pb-5 mx-1">
            <ArrowRight
              className="w-4 h-4"
              style={{ color: 'var(--on-surface-muted)' }}
            />
          </div>

          <div className="flex flex-col gap-1 pb-0">
            <span
              className="font-mono font-bold text-lg leading-none"
              style={{ color: resultCode ? 'var(--primary)' : 'var(--on-surface-muted)', fontFamily: 'monospace' }}
            >
              {resultCode || 'Chưa đủ dữ liệu'}
            </span>
            {resultDisplay && resultDisplay !== resultCode && (
              <span
                className="text-xs"
                style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}
              >
                {resultDisplay}
              </span>
            )}
          </div>
        </div>
      )}

      {isOverride && (
        <div className="mb-2">
          <span
            className="font-mono font-bold text-lg"
            style={{ color: overrideCode ? 'var(--primary)' : 'var(--on-surface-muted)' }}
          >
            {overrideCode || 'Nhập mã SKU thủ công...'}
          </span>
        </div>
      )}

      {isDuplicate && (
        <p className="text-xs mt-1" style={{ color: 'var(--error)', fontFamily: 'var(--font-body)' }}>
          Mã SKU đã tồn tại!
        </p>
      )}
    </div>
  );
}
