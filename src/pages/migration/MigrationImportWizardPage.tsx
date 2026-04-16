import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Database,
  Beaker,
  Package,
  Ruler,
  Truck,
  Layers,
  FileSpreadsheet,
  Box,
  CheckCircle,
  Upload,
  ChevronRight,
  ChevronLeft,
  AlertTriangle,
} from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { useToast } from '@/components/shared/ToastStack';
import { ROUTES } from '@/lib/routes';

type Step = 1 | 2 | 3 | 4;

interface EntityCard {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  prerequisite: string | null;
  columns: string[];
  listRoute: string;
}

const ENTITY_CARDS: EntityCard[] = [
  {
    id: 'Merchant',
    label: 'Thương nhân',
    description: '~13 bản ghi',
    icon: <Database size={24} />,
    prerequisite: null,
    columns: ['merchant_code', 'merchant_name', 'contact_email', 'status'],
    listRoute: ROUTES.merchants,
  },
  {
    id: 'ProductLine',
    label: 'Dòng sản phẩm',
    description: '~6 dòng',
    icon: <Layers size={24} />,
    prerequisite: null,
    columns: ['line_code', 'line_name', 'status'],
    listRoute: ROUTES.productLines,
  },
  {
    id: 'Volume',
    label: 'Thể tích',
    description: '~18 loại',
    icon: <Box size={24} />,
    prerequisite: null,
    columns: ['volume_code', 'volume_ml', 'label', 'status'],
    listRoute: ROUTES.volumes,
  },
  {
    id: 'UoM',
    label: 'Đơn vị tính',
    description: '~15 đơn vị',
    icon: <Ruler size={24} />,
    prerequisite: null,
    columns: ['uom_code', 'uom_name', 'status'],
    listRoute: ROUTES.uoms,
  },
  {
    id: 'Material',
    label: 'Nguyên vật liệu',
    description: '~200 NVL',
    icon: <Beaker size={24} />,
    prerequisite: null,
    columns: ['material_code', 'material_name', 'category', 'unit', 'safety_stock'],
    listRoute: ROUTES.materials,
  },
  {
    id: 'Supplier',
    label: 'Nhà cung cấp',
    description: '~20-50 NCC',
    icon: <Truck size={24} />,
    prerequisite: 'Material',
    columns: ['supplier_code', 'supplier_name', 'material_code', 'price', 'lead_time_days'],
    listRoute: ROUTES.suppliers,
  },
  {
    id: 'Formula',
    label: 'Công thức + Lines',
    description: '~50 công thức',
    icon: <FileSpreadsheet size={24} />,
    prerequisite: 'Material',
    columns: ['formula_code', 'formula_name', 'merchant_code', 'status'],
    listRoute: ROUTES.formulas,
  },
  {
    id: 'SKU',
    label: 'SKU',
    description: '~361 SKU',
    icon: <Package size={24} />,
    prerequisite: 'Formula',
    columns: ['sku_code', 'product_name', 'formula_code', 'volume_code', 'merchant_code'],
    listRoute: ROUTES.skus,
  },
  {
    id: 'BOM',
    label: 'BOM + Lines',
    description: '~361 BOM',
    icon: <Database size={24} />,
    prerequisite: 'SKU',
    columns: ['bom_code', 'sku_code', 'material_code', 'quantity', 'loss_rate'],
    listRoute: ROUTES.boms,
  },
];

interface ParsedRow {
  row: number;
  data: string[];
  error?: string;
}

function parseCSVText(text: string, columns: string[]): ParsedRow[] {
  const lines = text.trim().split('\n');
  const dataLines = lines.slice(1); // skip header
  return dataLines.map((line, i) => {
    const cells = line.split(',').map((c) => c.trim());
    const missing = columns.filter((_, idx) => !cells[idx] || cells[idx] === '');
    return {
      row: i + 2,
      data: cells,
      error: missing.length > 0 ? `Thiếu trường: ${missing.join(', ')}` : undefined,
    };
  });
}

export function MigrationImportWizardPage() {
  const navigate = useNavigate();
  const { push } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<Step>(1);
  const [selectedEntity, setSelectedEntity] = useState<EntityCard | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [parsedRows, setParsedRows] = useState<ParsedRow[]>([]);
  const [showAll, setShowAll] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const errorRows = parsedRows.filter((r) => r.error);
  const validRows = parsedRows.filter((r) => !r.error);

  function handleFileSelect(f: File) {
    if (!selectedEntity) return;
    if (f.size > 5 * 1024 * 1024) {
      push({ title: 'File quá lớn', variant: 'error', description: 'Giới hạn tối đa 5MB.' });
      return;
    }
    setFile(f);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const rows = parseCSVText(text, selectedEntity.columns);
      setParsedRows(rows);
    };
    reader.readAsText(f);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFileSelect(f);
  }

  function handleImport() {
    push({
      title: 'Import thành công',
      variant: 'success',
      description: `${validRows.length} ${selectedEntity?.label} đã được tạo.`,
    });
    setStep(4);
  }

  function resetWizard() {
    setStep(1);
    setSelectedEntity(null);
    setFile(null);
    setParsedRows([]);
    setShowAll(false);
  }

  const previewRows = showAll ? parsedRows : parsedRows.slice(0, 10);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Breadcrumb
        items={[
          { label: 'Trang chủ', href: '/' },
          { label: 'Hệ thống', href: '#' },
          { label: 'Import dữ liệu' },
        ]}
      />

      <div>
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'var(--text-headline-md-size)',
            fontWeight: 700,
            color: 'var(--on-surface)',
            margin: 0,
          }}
        >
          Import dữ liệu từ CSV
        </h1>
      </div>

      {/* Step indicator */}
      <StepBar current={step} />

      {/* Step 1 — Chọn entity */}
      {step === 1 && (
        <div
          style={{
            background: 'var(--surface-container-low)',
            borderRadius: 12,
            padding: 24,
          }}
        >
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 20,
              fontWeight: 600,
              color: 'var(--on-surface)',
              margin: '0 0 20px 0',
            }}
          >
            Chọn loại dữ liệu
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 16,
            }}
          >
            {ENTITY_CARDS.map((card) => {
              const isSelected = selectedEntity?.id === card.id;
              return (
                <button
                  key={card.id}
                  onClick={() => setSelectedEntity(card)}
                  style={{
                    background: isSelected
                      ? 'var(--primary-fixed)'
                      : 'var(--surface-container-lowest)',
                    border: isSelected
                      ? '2px solid var(--primary)'
                      : '2px solid transparent',
                    borderRadius: 12,
                    padding: 16,
                    cursor: 'pointer',
                    textAlign: 'left',
                    boxShadow: isSelected ? 'none' : 'var(--shadow-cloud-sm)',
                    transition: 'all 0.15s',
                  }}
                >
                  <div style={{ color: 'var(--primary)', marginBottom: 8 }}>{card.icon}</div>
                  <div
                    style={{
                      fontFamily: 'var(--font-body)',
                      fontSize: 14,
                      fontWeight: 600,
                      color: 'var(--on-surface)',
                      marginBottom: 4,
                    }}
                  >
                    {card.label}
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-body)',
                      fontSize: 12,
                      color: 'var(--on-surface-muted)',
                      marginBottom: card.prerequisite ? 8 : 0,
                    }}
                  >
                    {card.description}
                  </div>
                  {card.prerequisite && (
                    <span
                      style={{
                        display: 'inline-block',
                        fontSize: 11,
                        fontWeight: 600,
                        fontFamily: 'var(--font-body)',
                        background: 'var(--status-draft-bg)',
                        color: 'var(--status-draft-text)',
                        borderRadius: 4,
                        padding: '2px 6px',
                      }}
                    >
                      Cần import {card.prerequisite} trước
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div style={{ marginTop: 24, display: 'flex', justifyContent: 'flex-end' }}>
            <button
              disabled={!selectedEntity}
              onClick={() => setStep(2)}
              style={{
                background: selectedEntity
                  ? 'linear-gradient(135deg, var(--primary), var(--primary-container))'
                  : 'var(--surface-container-high)',
                color: selectedEntity ? 'var(--on-primary)' : 'var(--on-surface-muted)',
                border: 'none',
                borderRadius: 8,
                padding: '8px 20px',
                fontFamily: 'var(--font-body)',
                fontSize: 14,
                fontWeight: 500,
                cursor: selectedEntity ? 'pointer' : 'not-allowed',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              Tiếp theo <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Step 2 — Tải file */}
      {step === 2 && selectedEntity && (
        <div
          style={{
            background: 'var(--surface-container-low)',
            borderRadius: 12,
            padding: 24,
          }}
        >
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 20,
              fontWeight: 600,
              color: 'var(--on-surface)',
              margin: '0 0 20px 0',
            }}
          >
            Tải file CSV — {selectedEntity.label}
          </h2>

          {/* Upload zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current?.click()}
            style={{
              border: `2px dashed ${isDragging ? 'var(--primary)' : 'var(--outline-variant)'}`,
              borderRadius: 12,
              padding: 40,
              textAlign: 'center',
              cursor: 'pointer',
              background: isDragging ? 'var(--primary-fixed)' : 'var(--surface-container-lowest)',
              transition: 'all 0.15s',
              marginBottom: 16,
            }}
          >
            <Upload size={32} style={{ color: 'var(--primary)', margin: '0 auto 12px' }} />
            <div
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: 14,
                fontWeight: 500,
                color: 'var(--on-surface)',
                marginBottom: 4,
              }}
            >
              {file ? file.name : 'Kéo thả file hoặc nhấn để chọn'}
            </div>
            <div
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: 12,
                color: 'var(--on-surface-muted)',
              }}
            >
              Chỉ chấp nhận .csv, tối đa 5MB
            </div>
            <input
              ref={fileRef}
              type="file"
              accept=".csv"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFileSelect(f);
              }}
            />
          </div>

          {/* Template download */}
          <div style={{ marginBottom: 16 }}>
            <button
              onClick={() => console.log(`Download template: ${selectedEntity.id}.csv`)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--primary)',
                fontFamily: 'var(--font-body)',
                fontSize: 14,
                cursor: 'pointer',
                padding: 0,
                textDecoration: 'underline',
              }}
            >
              Tải template {selectedEntity.id}.csv
            </button>
          </div>

          {/* Format hint */}
          <div
            style={{
              background: 'var(--surface-container-low)',
              borderRadius: 8,
              padding: 12,
              fontFamily: 'var(--font-body)',
              fontSize: 13,
              color: 'var(--on-surface-variant)',
            }}
          >
            <span style={{ fontWeight: 600, color: 'var(--on-surface)' }}>Cột bắt buộc: </span>
            {selectedEntity.columns.join(' | ')}
          </div>

          <div style={{ marginTop: 24, display: 'flex', justifyContent: 'space-between' }}>
            <button
              onClick={() => setStep(1)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--on-surface-variant)',
                fontFamily: 'var(--font-body)',
                fontSize: 14,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <ChevronLeft size={16} /> Quay lại
            </button>
            <button
              disabled={!file || parsedRows.length === 0}
              onClick={() => setStep(3)}
              style={{
                background:
                  file && parsedRows.length > 0
                    ? 'linear-gradient(135deg, var(--primary), var(--primary-container))'
                    : 'var(--surface-container-high)',
                color:
                  file && parsedRows.length > 0
                    ? 'var(--on-primary)'
                    : 'var(--on-surface-muted)',
                border: 'none',
                borderRadius: 8,
                padding: '8px 20px',
                fontFamily: 'var(--font-body)',
                fontSize: 14,
                fontWeight: 500,
                cursor: file && parsedRows.length > 0 ? 'pointer' : 'not-allowed',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              Tiếp theo <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Step 3 — Xem trước */}
      {step === 3 && selectedEntity && (
        <div
          style={{
            background: 'var(--surface-container-low)',
            borderRadius: 12,
            padding: 24,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 20,
                fontWeight: 600,
                color: 'var(--on-surface)',
                margin: 0,
              }}
            >
              Xem trước dữ liệu
            </h2>
            <span
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: 13,
                color: 'var(--on-surface-muted)',
              }}
            >
              {parsedRows.length} dòng · {validRows.length} hợp lệ ·{' '}
              <span style={{ color: errorRows.length > 0 ? 'var(--error)' : 'var(--success)' }}>
                {errorRows.length} lỗi
              </span>
            </span>
          </div>

          {errorRows.length > 0 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 10,
                background: 'var(--status-deprecated-bg)',
                borderLeft: '3px solid var(--error)',
                borderRadius: 8,
                padding: '10px 14px',
                marginBottom: 16,
              }}
            >
              <AlertTriangle size={16} style={{ color: 'var(--error)', flexShrink: 0, marginTop: 1 }} />
              <span
                style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: 13,
                  color: 'var(--error)',
                }}
              >
                Có {errorRows.length} dòng lỗi. Vui lòng sửa file CSV và tải lại.
              </span>
            </div>
          )}

          <div style={{ overflowX: 'auto' }}>
            <table
              style={{
                width: '100%',
                background: 'var(--surface-container-lowest)',
                borderRadius: 8,
                borderCollapse: 'collapse',
              }}
            >
              <thead>
                <tr style={{ background: 'var(--surface-container-low)' }}>
                  <th
                    style={{
                      padding: '8px 12px',
                      textAlign: 'left',
                      fontFamily: 'var(--font-body)',
                      fontSize: 12,
                      fontWeight: 500,
                      color: 'var(--on-surface-variant)',
                    }}
                  >
                    #
                  </th>
                  {selectedEntity.columns.map((col) => (
                    <th
                      key={col}
                      style={{
                        padding: '8px 12px',
                        textAlign: 'left',
                        fontFamily: 'var(--font-body)',
                        fontSize: 12,
                        fontWeight: 500,
                        color: 'var(--on-surface-variant)',
                      }}
                    >
                      {col}
                    </th>
                  ))}
                  <th
                    style={{
                      padding: '8px 12px',
                      textAlign: 'left',
                      fontFamily: 'var(--font-body)',
                      fontSize: 12,
                      fontWeight: 500,
                      color: 'var(--on-surface-variant)',
                    }}
                  >
                    Trạng thái
                  </th>
                </tr>
              </thead>
              <tbody>
                {previewRows.map((row) => (
                  <tr
                    key={row.row}
                    style={{
                      background: row.error
                        ? 'rgba(186,26,26,0.06)'
                        : 'transparent',
                    }}
                    onMouseEnter={(e) => {
                      if (!row.error)
                        (e.currentTarget as HTMLElement).style.background =
                          'var(--surface-container-high)';
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.background = row.error
                        ? 'rgba(186,26,26,0.06)'
                        : 'transparent';
                    }}
                  >
                    <td
                      style={{
                        padding: '8px 12px',
                        fontFamily: 'var(--font-body)',
                        fontSize: 13,
                        color: 'var(--on-surface-muted)',
                      }}
                    >
                      {row.row}
                    </td>
                    {selectedEntity.columns.map((_, idx) => (
                      <td
                        key={idx}
                        style={{
                          padding: '8px 12px',
                          fontFamily: 'var(--font-body)',
                          fontSize: 13,
                          color: 'var(--on-surface)',
                          maxWidth: 160,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {row.data[idx] || '—'}
                      </td>
                    ))}
                    <td style={{ padding: '8px 12px' }}>
                      {row.error ? (
                        <span
                          style={{
                            fontSize: 11,
                            fontFamily: 'var(--font-body)',
                            color: 'var(--error)',
                            fontWeight: 600,
                          }}
                        >
                          {row.error}
                        </span>
                      ) : (
                        <span
                          style={{
                            fontSize: 11,
                            fontFamily: 'var(--font-body)',
                            color: 'var(--success)',
                            fontWeight: 600,
                          }}
                        >
                          Hợp lệ
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {parsedRows.length > 10 && !showAll && (
            <button
              onClick={() => setShowAll(true)}
              style={{
                marginTop: 12,
                background: 'none',
                border: 'none',
                color: 'var(--primary)',
                fontFamily: 'var(--font-body)',
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              Xem tất cả {parsedRows.length} dòng
            </button>
          )}

          <div style={{ marginTop: 24, display: 'flex', justifyContent: 'space-between' }}>
            <button
              onClick={() => setStep(2)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--on-surface-variant)',
                fontFamily: 'var(--font-body)',
                fontSize: 14,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <ChevronLeft size={16} /> Quay lại
            </button>
            <button
              disabled={errorRows.length > 0}
              onClick={handleImport}
              style={{
                background:
                  errorRows.length === 0
                    ? 'linear-gradient(135deg, var(--primary), var(--primary-container))'
                    : 'var(--surface-container-high)',
                color: errorRows.length === 0 ? 'var(--on-primary)' : 'var(--on-surface-muted)',
                border: 'none',
                borderRadius: 8,
                padding: '8px 20px',
                fontFamily: 'var(--font-body)',
                fontSize: 14,
                fontWeight: 500,
                cursor: errorRows.length === 0 ? 'pointer' : 'not-allowed',
              }}
            >
              Import {validRows.length} dòng
            </button>
          </div>
        </div>
      )}

      {/* Step 4 — Hoàn tất */}
      {step === 4 && selectedEntity && (
        <div
          style={{
            background: 'var(--surface-container-low)',
            borderRadius: 12,
            padding: 48,
            textAlign: 'center',
          }}
        >
          <CheckCircle
            size={48}
            style={{ color: 'var(--success)', margin: '0 auto 20px' }}
          />
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 24,
              fontWeight: 700,
              color: 'var(--on-surface)',
              margin: '0 0 8px 0',
            }}
          >
            Import thành công!
          </h2>
          <p
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: 14,
              color: 'var(--on-surface-variant)',
              lineHeight: 1.6,
              marginBottom: 32,
            }}
          >
            {validRows.length} {selectedEntity.label} đã được tạo.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
            <button
              onClick={() => navigate(selectedEntity.listRoute)}
              style={{
                background: 'linear-gradient(135deg, var(--primary), var(--primary-container))',
                color: 'var(--on-primary)',
                border: 'none',
                borderRadius: 8,
                padding: '8px 20px',
                fontFamily: 'var(--font-body)',
                fontSize: 14,
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              Xem danh sách
            </button>
            <button
              onClick={resetWizard}
              style={{
                background: 'var(--secondary-container)',
                color: 'var(--on-secondary-container)',
                border: 'none',
                borderRadius: 8,
                padding: '8px 20px',
                fontFamily: 'var(--font-body)',
                fontSize: 14,
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              Import thêm
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function StepBar({ current }: { current: Step }) {
  const steps = [
    { n: 1, label: 'Chọn entity' },
    { n: 2, label: 'Tải file' },
    { n: 3, label: 'Xem trước' },
    { n: 4, label: 'Hoàn tất' },
  ];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
      {steps.map((s, idx) => {
        const isCompleted = s.n < current;
        const isActive = s.n === current;
        return (
          <div key={s.n} style={{ display: 'flex', alignItems: 'center', flex: idx < steps.length - 1 ? 1 : 'none' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  background: isCompleted
                    ? 'var(--success)'
                    : isActive
                    ? 'var(--primary)'
                    : 'var(--surface-container-high)',
                  color: isCompleted || isActive ? 'white' : 'var(--on-surface-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'var(--font-body)',
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                {isCompleted ? <CheckCircle size={16} /> : s.n}
              </div>
              <span
                style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: 12,
                  fontWeight: isActive ? 600 : 400,
                  color: isActive ? 'var(--primary)' : 'var(--on-surface-muted)',
                  whiteSpace: 'nowrap',
                }}
              >
                {s.label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <div
                style={{
                  flex: 1,
                  height: 2,
                  background: isCompleted ? 'var(--success)' : 'var(--outline-variant)',
                  margin: '0 8px',
                  marginBottom: 20,
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
