import { Plus, X, FlaskConical } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { CategoryBadge } from '@/components/shared/CategoryBadge';
import { StateDisplay } from '@/components/shared/StateDisplay';

// ─── Types ─────────────────────────────────────────────────────────────
export interface FormulaLineRow {
  id: string;
  material_code: string;
  material_name: string;
  category: 'NL_Chinh' | 'Phu_Gia' | '';
  dosage: number | null;
  unit: string;
  unit_display: string;
}

export interface MaterialOption {
  material_code: string;
  material_name: string;
  category: 'NL_Chinh' | 'Phu_Gia';
}

export interface UomOption {
  uom_code: string;
  uom_name: string;
}

export interface FormulaLineSubformProps {
  rows: FormulaLineRow[];
  onChange: (rows: FormulaLineRow[]) => void;
  materialOptions: MaterialOption[];
  uomOptions: UomOption[];
  readOnly?: boolean;
}

// ─── Component ─────────────────────────────────────────────────────────
export function FormulaLineSubform({
  rows,
  onChange,
  materialOptions,
  uomOptions,
  readOnly = false,
}: FormulaLineSubformProps) {

  const availableOptions = (currentRowId: string) =>
    materialOptions.filter(
      (opt) => !rows.some((r) => r.material_code === opt.material_code && r.id !== currentRowId)
    );

  const addRow = () => {
    const newRow: FormulaLineRow = {
      id: crypto.randomUUID(),
      material_code: '',
      material_name: '',
      category: '',
      dosage: null,
      unit: '',
      unit_display: '',
    };
    onChange([...rows, newRow]);
  };

  const removeRow = (id: string) => {
    onChange(rows.filter((r) => r.id !== id));
  };

  const updateRow = (id: string, patch: Partial<FormulaLineRow>) => {
    onChange(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const handleMaterialSelect = (id: string, material_code: string) => {
    const opt = materialOptions.find((m) => m.material_code === material_code);
    if (opt) {
      updateRow(id, {
        material_code: opt.material_code,
        material_name: opt.material_name,
        category: opt.category,
      });
    } else {
      updateRow(id, { material_code: '', material_name: '', category: '' });
    }
  };

  if (rows.length === 0 && !readOnly) {
    return (
      <div className="rounded-xl overflow-hidden" style={{ background: 'var(--surface-container-low)' }}>
        <div className="py-8">
          <StateDisplay
            kind="empty"
            title="Chưa thêm NVL phối trộn"
            description="Mỗi công thức cần ít nhất 1 NVL."
            icon={<FlaskConical style={{ width: 20, height: 20, color: 'var(--on-surface-muted)' }} />}
            action={
              <Button variant="secondary" size="sm" onClick={addRow}>
                <Plus className="w-4 h-4 mr-1" />
                Thêm NVL
              </Button>
            }
          />
        </div>
      </div>
    );
  }

  const catVariant = (cat: string) => {
    if (cat === 'NL_Chinh') return 'nl_chinh' as const;
    if (cat === 'Phu_Gia') return 'phu_gia' as const;
    return null;
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-x-auto rounded-xl" style={{ background: 'var(--surface-container-lowest)' }}>
        <table className="w-full text-sm" style={{ borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--surface-container-low)' }}>
              <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide"
                style={{ color: 'var(--on-surface-variant)', fontFamily: 'var(--font-body)', width: '28%' }}>
                NVL
              </th>
              <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide"
                style={{ color: 'var(--on-surface-variant)', fontFamily: 'var(--font-body)', width: '20%' }}>
                Tên
              </th>
              <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide"
                style={{ color: 'var(--on-surface-variant)', fontFamily: 'var(--font-body)', width: '10%' }}>
                Nhóm
              </th>
              <th className="text-right px-4 py-3 font-medium text-xs uppercase tracking-wide"
                style={{ color: 'var(--on-surface-variant)', fontFamily: 'var(--font-body)', width: '20%' }}>
                Dosage (per tấn TP)
              </th>
              <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide"
                style={{ color: 'var(--on-surface-variant)', fontFamily: 'var(--font-body)', width: '15%' }}>
                Đơn vị
              </th>
              {!readOnly && (
                <th className="px-4 py-3" style={{ width: '7%' }} />
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const cv = catVariant(row.category);
              return (
                <tr key={row.id} style={{ borderTop: '1px solid var(--outline-variant)' }}>
                  <td className="px-4 py-2">
                    {readOnly ? (
                      <span style={{ fontFamily: 'var(--font-body)', color: 'var(--on-surface)' }}>{row.material_code}</span>
                    ) : (
                      <select
                        className="w-full h-9 px-2 text-sm rounded-t-md rounded-b-none border-0 border-b outline-none"
                        style={{
                          background: 'var(--surface-container-highest)',
                          color: 'var(--on-surface)',
                          borderBottomColor: 'var(--outline-variant)',
                          fontFamily: 'var(--font-body)',
                        }}
                        value={row.material_code}
                        onChange={(e) => handleMaterialSelect(row.id, e.target.value)}
                      >
                        <option value="">— Chọn NVL —</option>
                        {availableOptions(row.id).map((opt) => (
                          <option key={opt.material_code} value={opt.material_code}>
                            {opt.material_code} — {opt.material_name}
                          </option>
                        ))}
                        {row.material_code && !availableOptions(row.id).find(o => o.material_code === row.material_code) && (
                          <option value={row.material_code}>
                            {row.material_code} — {row.material_name}
                          </option>
                        )}
                      </select>
                    )}
                  </td>
                  <td className="px-4 py-2">
                    <span className="text-sm" style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}>
                      {row.material_name || '—'}
                    </span>
                  </td>
                  <td className="px-4 py-2">
                    {cv ? <CategoryBadge variant={cv} /> : <span style={{ color: 'var(--on-surface-muted)' }}>—</span>}
                  </td>
                  <td className="px-4 py-2 text-right">
                    {readOnly ? (
                      <span className="text-sm font-medium" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
                        {row.dosage != null ? row.dosage.toLocaleString('vi-VN', { minimumFractionDigits: 1 }) : '—'}
                      </span>
                    ) : (
                      <input
                        type="number"
                        min="0.001"
                        step="0.1"
                        value={row.dosage ?? ''}
                        onChange={(e) => updateRow(row.id, { dosage: e.target.value ? Number(e.target.value) : null })}
                        placeholder="0.0"
                        className="w-full h-9 px-2 text-sm text-right rounded-t-md rounded-b-none border-0 border-b outline-none"
                        style={{
                          background: 'var(--surface-container-highest)',
                          color: 'var(--on-surface)',
                          borderBottomColor: 'var(--outline-variant)',
                          fontFamily: 'var(--font-body)',
                        }}
                      />
                    )}
                  </td>
                  <td className="px-4 py-2">
                    {readOnly ? (
                      <span className="text-sm" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>{row.unit_display || row.unit}</span>
                    ) : (
                      <select
                        className="w-full h-9 px-2 text-sm rounded-t-md rounded-b-none border-0 border-b outline-none"
                        style={{
                          background: 'var(--surface-container-highest)',
                          color: 'var(--on-surface)',
                          borderBottomColor: 'var(--outline-variant)',
                          fontFamily: 'var(--font-body)',
                        }}
                        value={row.unit}
                        onChange={(e) => {
                          const opt = uomOptions.find((u) => u.uom_code === e.target.value);
                          updateRow(row.id, { unit: e.target.value, unit_display: opt?.uom_name ?? '' });
                        }}
                      >
                        <option value="">— Đơn vị —</option>
                        {uomOptions.map((u) => (
                          <option key={u.uom_code} value={u.uom_code}>{u.uom_name}</option>
                        ))}
                      </select>
                    )}
                  </td>
                  {!readOnly && (
                    <td className="px-4 py-2 text-center">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeRow(row.id)}
                        className="h-8 w-8 p-0"
                        style={{ color: 'var(--error)' }}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {!readOnly && (
        <div className="flex items-center justify-between">
          <Button variant="secondary" size="sm" onClick={addRow}>
            <Plus className="w-4 h-4 mr-1" />
            Thêm NVL
          </Button>
          {rows.length > 0 && (
            <span className="text-xs" style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}>
              Tổng dosage:{' '}
              <strong>
                {rows
                  .reduce((s, r) => s + (r.dosage ?? 0), 0)
                  .toLocaleString('vi-VN', { minimumFractionDigits: 1 })}
              </strong>
              {' '}— Giá trị tham khảo, không validate tổng Phase 1.
            </span>
          )}
        </div>
      )}

      <div className="text-xs space-y-0.5" style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}>
        <p>• Chỉ chấp nhận NVL nhóm NL chính (N1) hoặc Phụ gia (N2). Bao bì (N3) được thêm ở BOM.</p>
        <p>• Dosage = lượng NVL (kg/lít) cần cho 1 tấn thành phẩm.</p>
        <p>• Mỗi NVL chỉ xuất hiện 1 lần trong công thức.</p>
      </div>
    </div>
  );
}
