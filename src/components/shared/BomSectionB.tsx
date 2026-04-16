import { Plus, X, Package } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { StateDisplay } from '@/components/shared/StateDisplay';
import type { BomLineDto } from '@/types/batch3';

// ─── Types ─────────────────────────────────────────────────────────────
export interface BomSectionBRow extends BomLineDto {
  /** client-only id for React key management */
  _id: string;
}

export interface MaterialN3Option {
  material_code: string;
  material_name: string;
}

export interface UomOption {
  uom_code: string;
  uom_name: string;
}

export interface BomSectionBProps {
  lines: BomSectionBRow[];
  onChange?: (lines: BomSectionBRow[]) => void;
  materialOptions: MaterialN3Option[];
  uomOptions: UomOption[];
  /** When false: all cells read-only */
  editMode?: boolean;
}

// ─── Component ─────────────────────────────────────────────────────────
export function BomSectionB({ lines, onChange, materialOptions, uomOptions, editMode = false }: BomSectionBProps) {

  const availableOptions = (currentId: string) =>
    materialOptions.filter(
      (opt) => !lines.some((l) => l.material_code === opt.material_code && l._id !== currentId)
    );

  const addRow = () => {
    if (!onChange) return;
    const newRow: BomSectionBRow = {
      _id: crypto.randomUUID(),
      bom_code: '',
      material_code: '',
      material_name: '',
      category: 'Bao_Bi',
      quantity: 0,
      unit: '',
      unit_display: '',
      loss_rate: 0,
      source: 'Manual',
    };
    onChange([...lines, newRow]);
  };

  const removeRow = (id: string) => {
    onChange?.(lines.filter((l) => l._id !== id));
  };

  const updateRow = (id: string, patch: Partial<BomSectionBRow>) => {
    onChange?.(lines.map((l) => (l._id === id ? { ...l, ...patch } : l)));
  };

  const handleMaterialSelect = (id: string, material_code: string) => {
    const opt = materialOptions.find((m) => m.material_code === material_code);
    if (opt) {
      updateRow(id, { material_code: opt.material_code, material_name: opt.material_name });
    } else {
      updateRow(id, { material_code: '', material_name: '' });
    }
  };

  if (lines.length === 0) {
    if (!editMode) {
      return (
        <StateDisplay
          kind="empty"
          title="Chưa có bao bì"
          description="Thêm bao bì (N3) vào BOM để hoàn thiện định mức."
          icon={<Package style={{ width: 20, height: 20, color: 'var(--on-surface-muted)' }} />}
        />
      );
    }
    return (
      <div className="flex flex-col gap-3">
        <StateDisplay
          kind="empty"
          title="Chưa thêm bao bì"
          description="Có thể thêm sau trong chi tiết BOM."
          icon={<Package style={{ width: 20, height: 20, color: 'var(--on-surface-muted)' }} />}
          action={
            <Button variant="secondary" size="sm" onClick={addRow}>
              <Plus className="w-4 h-4 mr-1" />
              Thêm bao bì
            </Button>
          }
        />
        <p className="text-xs" style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}>
          Chỉ NVL nhóm Bao bì (N3). Định mức = số lượng bao bì per 1 tấn thành phẩm.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-x-auto rounded-xl" style={{ background: 'var(--surface-container-lowest)' }}>
        <table className="w-full text-sm" style={{ borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--surface-container-low)' }}>
              <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide"
                style={{ color: 'var(--on-surface-variant)', fontFamily: 'var(--font-body)', width: editMode ? '22%' : '16%' }}>
                NVL
              </th>
              <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide"
                style={{ color: 'var(--on-surface-variant)', fontFamily: 'var(--font-body)', width: '24%' }}>
                Tên
              </th>
              <th className="text-right px-4 py-3 font-medium text-xs uppercase tracking-wide"
                style={{ color: 'var(--on-surface-variant)', fontFamily: 'var(--font-body)', width: '18%' }}>
                Định mức/tấn
              </th>
              <th className="text-right px-4 py-3 font-medium text-xs uppercase tracking-wide"
                style={{ color: 'var(--on-surface-variant)', fontFamily: 'var(--font-body)', width: '16%' }}>
                Hao hụt (%)
              </th>
              <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide"
                style={{ color: 'var(--on-surface-variant)', fontFamily: 'var(--font-body)', width: '14%' }}>
                Đơn vị
              </th>
              {editMode && (
                <th className="px-4 py-3" style={{ width: '6%' }} />
              )}
            </tr>
          </thead>
          <tbody>
            {lines.map((line) => (
              <tr key={line._id} style={{ borderTop: '1px solid var(--outline-variant)' }}>
                <td className="px-4 py-2">
                  {editMode ? (
                    <select
                      className="w-full h-8 px-2 text-sm rounded-t-md rounded-b-none border-0 border-b outline-none"
                      style={{
                        background: 'var(--surface-container-highest)',
                        color: 'var(--on-surface)',
                        borderBottomColor: 'var(--outline-variant)',
                        fontFamily: 'var(--font-body)',
                      }}
                      value={line.material_code}
                      onChange={(e) => handleMaterialSelect(line._id, e.target.value)}
                    >
                      <option value="">— Chọn bao bì —</option>
                      {availableOptions(line._id).map((opt) => (
                        <option key={opt.material_code} value={opt.material_code}>
                          {opt.material_code}
                        </option>
                      ))}
                      {line.material_code && !availableOptions(line._id).find(o => o.material_code === line.material_code) && (
                        <option value={line.material_code}>{line.material_code}</option>
                      )}
                    </select>
                  ) : (
                    <span className="font-mono text-xs" style={{ fontFamily: 'monospace', color: 'var(--on-surface)' }}>
                      {line.material_code}
                    </span>
                  )}
                </td>
                <td className="px-4 py-2">
                  <span className="text-sm" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
                    {line.material_name || '—'}
                  </span>
                </td>
                <td className="px-4 py-2 text-right">
                  {editMode ? (
                    <input
                      type="number"
                      min="0.001"
                      step="1"
                      value={line.quantity || ''}
                      onChange={(e) => updateRow(line._id, { quantity: Number(e.target.value) })}
                      className="w-full h-8 px-2 text-sm text-right rounded-t-md rounded-b-none border-0 border-b outline-none"
                      style={{
                        background: 'var(--surface-container-highest)',
                        color: 'var(--on-surface)',
                        borderBottomColor: 'var(--outline-variant)',
                        fontFamily: 'var(--font-body)',
                        maxWidth: 100,
                        marginLeft: 'auto',
                      }}
                    />
                  ) : (
                    <span className="text-sm font-medium" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
                      {line.quantity.toLocaleString('vi-VN')}
                    </span>
                  )}
                </td>
                <td className="px-4 py-2 text-right">
                  {editMode ? (
                    <input
                      type="number"
                      min="0"
                      max="1"
                      step="0.001"
                      value={line.loss_rate}
                      onChange={(e) => updateRow(line._id, { loss_rate: Number(e.target.value) })}
                      className="w-full h-8 px-2 text-sm text-right rounded-t-md rounded-b-none border-0 border-b outline-none"
                      style={{
                        background: 'var(--surface-container-highest)',
                        color: 'var(--on-surface)',
                        borderBottomColor: 'var(--outline-variant)',
                        fontFamily: 'var(--font-body)',
                        maxWidth: 90,
                        marginLeft: 'auto',
                      }}
                    />
                  ) : (
                    <span className="text-sm" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
                      {(line.loss_rate * 100).toFixed(1)}%
                    </span>
                  )}
                </td>
                <td className="px-4 py-2">
                  {editMode ? (
                    <select
                      className="w-full h-8 px-2 text-sm rounded-t-md rounded-b-none border-0 border-b outline-none"
                      style={{
                        background: 'var(--surface-container-highest)',
                        color: 'var(--on-surface)',
                        borderBottomColor: 'var(--outline-variant)',
                        fontFamily: 'var(--font-body)',
                      }}
                      value={line.unit}
                      onChange={(e) => {
                        const opt = uomOptions.find((u) => u.uom_code === e.target.value);
                        updateRow(line._id, { unit: e.target.value, unit_display: opt?.uom_name ?? '' });
                      }}
                    >
                      <option value="">— Đơn vị —</option>
                      {uomOptions.map((u) => (
                        <option key={u.uom_code} value={u.uom_code}>{u.uom_name}</option>
                      ))}
                    </select>
                  ) : (
                    <span className="text-sm" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
                      {line.unit_display ?? line.unit}
                    </span>
                  )}
                </td>
                {editMode && (
                  <td className="px-4 py-2 text-center">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeRow(line._id)}
                      className="h-8 w-8 p-0"
                      style={{ color: 'var(--error)' }}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editMode && (
        <div className="flex items-center justify-between">
          <Button variant="secondary" size="sm" onClick={addRow}>
            <Plus className="w-4 h-4 mr-1" />
            Thêm bao bì
          </Button>
          <p className="text-xs" style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}>
            Chỉ NVL nhóm Bao bì (N3). Định mức = số lượng bao bì per 1 tấn thành phẩm.
          </p>
        </div>
      )}
    </div>
  );
}
