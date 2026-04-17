// ImportWizard — 3-step CSV import wizard for production week plans

import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, CheckCircle, AlertCircle, Check } from 'lucide-react';
import { FormSection } from '@/components/shared/FormSection';
import { Button } from '@/components/ui/Button';
import { MOCK_SKU_LIST } from '@/mocks/skus';
import { ROUTES } from '@/lib/routes';

interface CsvRow {
  _line: number;
  week_code: string;
  sku_code: string;
  quantity: number | null;
  error?: string;
}

type StepId = 1 | 2 | 3;

function parseCSV(text: string): CsvRow[] {
  const lines = text.trim().split('\n');
  const dataLines = lines[0]?.toLowerCase().includes('week_code') ? lines.slice(1) : lines;

  const skuCodes = new Set(MOCK_SKU_LIST.map((s) => s.sku_code));
  const weekSkuSeen = new Map<string, Set<string>>();

  return dataLines.map((line, idx) => {
    const parts = line.split(',').map((p) => p.trim().replace(/^"|"$/g, ''));
    const lineNo = idx + 2;
    const [week_code, sku_code, qtyStr] = parts;

    const quantity = qtyStr ? parseFloat(qtyStr) : null;
    let error: string | undefined;

    if (!week_code || !sku_code) {
      error = 'Thiếu week_code hoặc sku_code';
    } else if (!skuCodes.has(sku_code)) {
      error = `SKU ${sku_code} không tồn tại`;
    } else if (quantity === null || isNaN(quantity) || quantity <= 0) {
      error = 'Quantity không hợp lệ (phải > 0)';
    } else {
      const key = week_code;
      if (!weekSkuSeen.has(key)) weekSkuSeen.set(key, new Set());
      const seen = weekSkuSeen.get(key)!;
      if (seen.has(sku_code)) {
        error = `Trùng SKU ${sku_code} trong tuần ${week_code}`;
      } else {
        seen.add(sku_code);
      }
    }

    return { _line: lineNo, week_code: week_code || '', sku_code: sku_code || '', quantity, error };
  });
}

// Mock CSV template content
const TEMPLATE_CSV =
  'week_code,sku_code,quantity\n2026-W18,AVTV66102BUG33,5.5\n2026-W18,HNMD00402BUG33,6.0\n2026-W19,MDBC00301DYG44,4.5\n';

function downloadTemplate() {
  const blob = new Blob([TEMPLATE_CSV], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'template_khsx_tuan.csv';
  a.click();
  URL.revokeObjectURL(url);
}

// Step indicator
function StepBar({ step }: { step: StepId }) {
  const steps: { id: StepId; label: string }[] = [
    { id: 1, label: 'Tải file' },
    { id: 2, label: 'Xem trước' },
    { id: 3, label: 'Hoàn tất' },
  ];

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 24 }}>
      {steps.map((s, i) => {
        const isActive = s.id === step;
        const isCompleted = s.id < step;
        let bg: string;
        let color: string;
        if (isCompleted) {
          bg = 'var(--status-completed-bg)';
          color = 'var(--success)';
        } else if (isActive) {
          bg = 'var(--primary-container)';
          color = 'var(--primary)';
        } else {
          bg = 'var(--surface-container-low)';
          color = 'var(--on-surface-muted)';
        }

        return (
          <div key={s.id} style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
            <div
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 16px',
                borderRadius: 8,
                background: bg,
              }}
            >
              <div
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  background: isCompleted ? 'var(--success)' : isActive ? 'var(--primary)' : 'var(--outline-variant)',
                  color: 'var(--on-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                  fontWeight: 700,
                  flexShrink: 0,
                }}
              >
                {isCompleted ? <Check style={{ width: 14, height: 14 }} /> : s.id}
              </div>
              <span style={{ fontSize: 14, fontWeight: isActive ? 600 : 400, color, fontFamily: 'var(--font-body)' }}>
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div style={{ width: 24, height: 2, background: 'var(--outline-variant)', flexShrink: 0 }} />
            )}
          </div>
        );
      })}
    </div>
  );
}

export function ImportWizard() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<StepId>(1);
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsedRows, setParsedRows] = useState<CsvRow[]>([]);
  const [importResult, setImportResult] = useState<{ weeks: number; skus: number } | null>(null);

  const handleFileSelect = (file: File) => {
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const rows = parseCSV(text);
      setParsedRows(rows);
    };
    reader.readAsText(file, 'UTF-8');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  };

  const errorRows = parsedRows.filter((r) => r.error);
  const validRows = parsedRows.filter((r) => !r.error);
  const weekCount = new Set(parsedRows.filter((r) => !r.error).map((r) => r.week_code)).size;
  const skuCount = new Set(parsedRows.filter((r) => !r.error).map((r) => r.sku_code)).size;

  const handleImport = () => {
    setImportResult({ weeks: weekCount, skus: skuCount });
    setStep(3);
  };

  const handleReset = () => {
    setStep(1);
    setFileName(null);
    setParsedRows([]);
    setImportResult(null);
  };

  return (
    <div>
      <StepBar step={step} />

      {step === 1 && (
        <FormSection title="Tải file CSV">
          <div
            style={{ padding: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
          >
            <Upload style={{ width: 48, height: 48, color: 'var(--on-surface-muted)' }} />
            <p
              style={{
                fontSize: 16,
                fontWeight: 500,
                color: 'var(--on-surface)',
                fontFamily: 'var(--font-body)',
                margin: 0,
              }}
            >
              Kéo thả file CSV hoặc click để chọn
            </p>
            <p style={{ fontSize: 12, color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)', margin: 0 }}>
              Định dạng: .csv, tối đa 5MB
            </p>
            {fileName && (
              <div
                style={{
                  background: 'var(--primary-container)',
                  color: 'var(--on-primary-container)',
                  padding: '6px 16px',
                  borderRadius: 6,
                  fontSize: 13,
                  fontFamily: 'var(--font-body)',
                }}
              >
                Đã chọn: <strong>{fileName}</strong>
              </div>
            )}
            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
              <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
                Chọn file
              </Button>
              <button
                type="button"
                onClick={downloadTemplate}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--primary)',
                  fontSize: 13,
                  fontFamily: 'var(--font-body)',
                  textDecoration: 'underline',
                  padding: 0,
                }}
              >
                Tải template CSV mẫu
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelect(file);
              }}
            />

            <div
              style={{
                background: 'var(--surface-container-low)',
                borderRadius: 8,
                padding: 12,
                marginTop: 8,
                width: '100%',
                maxWidth: 480,
              }}
            >
              <p
                style={{
                  fontSize: 13,
                  fontWeight: 500,
                  color: 'var(--on-surface)',
                  fontFamily: 'var(--font-body)',
                  margin: '0 0 8px 0',
                }}
              >
                Cấu trúc file CSV:
              </p>
              <code
                style={{
                  fontSize: 12,
                  color: 'var(--on-surface-variant)',
                  fontFamily: 'monospace',
                  display: 'block',
                  lineHeight: 1.8,
                }}
              >
                week_code | sku_code | quantity
                <br />
                2026-W18 | AVTV66102BUG33 | 5.5
              </code>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 8 }}>
            <Button variant="secondary" onClick={() => navigate(ROUTES.plansWeeks)}>Huỷ</Button>
            <Button variant="primary" onClick={() => setStep(2)} disabled={!fileName}>
              Tiếp theo →
            </Button>
          </div>
        </FormSection>
      )}

      {step === 2 && (
        <FormSection title="Xem trước dữ liệu">
          {/* Summary banner */}
          <div
            style={{
              background: 'var(--primary-container)',
              borderRadius: 8,
              padding: '10px 16px',
              marginBottom: 16,
              fontSize: 13,
              color: 'var(--on-primary-container)',
              fontFamily: 'var(--font-body)',
            }}
          >
            Tìm thấy <strong>{parsedRows.length} dòng</strong> · <strong>{weekCount} tuần</strong> · <strong>{skuCount} SKU</strong>
          </div>

          {/* Error banner */}
          {errorRows.length > 0 && (
            <div
              style={{
                background: 'var(--error-container)',
                borderLeft: '3px solid var(--error)',
                borderRadius: 8,
                padding: '10px 16px',
                marginBottom: 16,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 6,
                  color: 'var(--error)',
                  fontFamily: 'var(--font-body)',
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                <AlertCircle style={{ width: 16, height: 16 }} />
                Có {errorRows.length} lỗi cần sửa trước khi import:
              </div>
              <ul style={{ margin: 0, paddingLeft: 20, fontSize: 12, color: 'var(--on-error-container)', fontFamily: 'var(--font-body)' }}>
                {errorRows.map((r) => (
                  <li key={r._line}>Dòng {r._line}: {r.error}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Preview table */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-body)', fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--outline-variant)' }}>
                  <th style={{ padding: '8px 12px', textAlign: 'left', color: 'var(--on-surface-variant)', fontWeight: 500, width: 40 }}>#</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', color: 'var(--on-surface-variant)', fontWeight: 500 }}>Tuần</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', color: 'var(--on-surface-variant)', fontWeight: 500 }}>SKU</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', color: 'var(--on-surface-variant)', fontWeight: 500 }}>Tên SP</th>
                  <th style={{ padding: '8px 12px', textAlign: 'right', color: 'var(--on-surface-variant)', fontWeight: 500 }}>SL (tấn)</th>
                  <th style={{ padding: '8px 12px', textAlign: 'center', color: 'var(--on-surface-variant)', fontWeight: 500 }}>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {parsedRows.map((row, idx) => {
                  const skuInfo = MOCK_SKU_LIST.find((s) => s.sku_code === row.sku_code);
                  return (
                    <tr
                      key={idx}
                      style={{
                        borderBottom: '1px solid var(--outline-variant)',
                        background: row.error ? 'rgba(186,26,26,0.06)' : undefined,
                      }}
                    >
                      <td style={{ padding: '8px 12px', color: 'var(--on-surface-muted)' }}>{row._line}</td>
                      <td style={{ padding: '8px 12px', fontFamily: 'monospace' }}>{row.week_code || '—'}</td>
                      <td style={{ padding: '8px 12px', fontFamily: 'monospace' }}>{row.sku_code || '—'}</td>
                      <td style={{ padding: '8px 12px', color: 'var(--on-surface-muted)', fontSize: 12 }}>
                        {skuInfo?.product_name ?? '—'}
                      </td>
                      <td style={{ padding: '8px 12px', textAlign: 'right' }}>
                        {row.quantity != null ? row.quantity.toLocaleString('vi-VN', { minimumFractionDigits: 1 }) : '—'}
                      </td>
                      <td style={{ padding: '8px 12px', textAlign: 'center' }}>
                        {row.error ? (
                          <span style={{ color: 'var(--error)', fontSize: 12, fontWeight: 600 }} title={row.error}>
                            ✗ Lỗi
                          </span>
                        ) : (
                          <span style={{ color: 'var(--success)', fontSize: 12, fontWeight: 600 }}>✓ OK</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 16 }}>
            <Button variant="secondary" onClick={() => setStep(1)}>← Quay lại</Button>
            <Button variant="primary" onClick={handleImport} disabled={errorRows.length > 0 || validRows.length === 0}>
              Import {validRows.length} dòng
            </Button>
          </div>
        </FormSection>
      )}

      {step === 3 && importResult && (
        <FormSection title="">
          <div
            style={{
              padding: 40,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 12,
              textAlign: 'center',
            }}
          >
            <CheckCircle style={{ width: 48, height: 48, color: 'var(--success)' }} />
            <p
              style={{
                fontSize: 24,
                fontWeight: 600,
                color: 'var(--on-surface)',
                fontFamily: 'var(--font-display)',
                margin: 0,
              }}
            >
              Import thành công!
            </p>
            <p style={{ fontSize: 14, color: 'var(--on-surface)', fontFamily: 'var(--font-body)', margin: 0 }}>
              Đã tạo <strong>{importResult.weeks} KH Tuần Draft</strong> với <strong>{importResult.skus} SKU</strong>.
            </p>
            <p style={{ fontSize: 13, color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)', margin: 0 }}>
              Các KH Tuần ở trạng thái Nháp. Mở từng KH để review và kích hoạt.
            </p>
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <Button variant="primary" onClick={() => navigate(ROUTES.plansWeeks)}>
                Xem danh sách KH Tuần
              </Button>
              <Button variant="secondary" onClick={handleReset}>
                Import thêm
              </Button>
            </div>
          </div>
        </FormSection>
      )}
    </div>
  );
}
