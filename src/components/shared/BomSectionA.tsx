import type { BomLineDto } from '@/types/batch3';
import { CategoryBadge } from '@/components/shared/CategoryBadge';

// ─── Types ─────────────────────────────────────────────────────────────
export interface BomSectionAProps {
  lines: BomLineDto[];
  /** When false: all cells read-only including loss_rate. When true: loss_rate editable. */
  editMode?: boolean;
  onLossRateChange?: (material_code: string, loss_rate: number) => void;
}

// ─── Component ─────────────────────────────────────────────────────────
export function BomSectionA({ lines, editMode = false, onLossRateChange }: BomSectionAProps) {
  const catVariant = (cat?: string) => {
    if (cat === 'NL_Chinh') return 'nl_chinh' as const;
    if (cat === 'Phu_Gia') return 'phu_gia' as const;
    return null;
  };

  return (
    <div className="overflow-x-auto rounded-xl" style={{ background: 'var(--surface-container-lowest)' }}>
      <table className="w-full text-sm" style={{ borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ background: 'var(--surface-container-low)' }}>
            <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide"
              style={{ color: 'var(--on-surface-variant)', fontFamily: 'var(--font-body)', width: '14%' }}>
              Mã NVL
            </th>
            <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide"
              style={{ color: 'var(--on-surface-variant)', fontFamily: 'var(--font-body)', width: '28%' }}>
              Tên NVL
            </th>
            <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide"
              style={{ color: 'var(--on-surface-variant)', fontFamily: 'var(--font-body)', width: '12%' }}>
              Nhóm
            </th>
            <th className="text-right px-4 py-3 font-medium text-xs uppercase tracking-wide"
              style={{ color: 'var(--on-surface-variant)', fontFamily: 'var(--font-body)', width: '18%' }}>
              Định mức/tấn
            </th>
            <th className="text-right px-4 py-3 font-medium text-xs uppercase tracking-wide"
              style={{ color: 'var(--on-surface-variant)', fontFamily: 'var(--font-body)', width: '18%' }}>
              Hao hụt (%)
            </th>
            <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide"
              style={{ color: 'var(--on-surface-variant)', fontFamily: 'var(--font-body)', width: '10%' }}>
              Đơn vị
            </th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line) => {
            const cv = catVariant(line.category);
            const lossRatePct = (line.loss_rate * 100).toFixed(1);
            return (
              <tr
                key={line.material_code}
                style={{
                  borderTop: '1px solid var(--outline-variant)',
                  background: 'var(--surface-container-low)',
                  opacity: 0.85,
                }}
              >
                {/* Mã NVL — read-only */}
                <td className="px-4 py-2">
                  <span className="font-mono text-xs" style={{ color: 'var(--on-surface)', fontFamily: 'monospace' }}>
                    {line.material_code}
                  </span>
                </td>
                {/* Tên — read-only */}
                <td className="px-4 py-2">
                  <span className="text-sm" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
                    {line.material_name}
                  </span>
                </td>
                {/* Nhóm — read-only */}
                <td className="px-4 py-2">
                  {cv ? <CategoryBadge variant={cv} /> : <span style={{ color: 'var(--on-surface-muted)' }}>—</span>}
                </td>
                {/* Định mức — read-only */}
                <td className="px-4 py-2 text-right">
                  <span className="text-sm font-medium" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
                    {line.quantity.toLocaleString('vi-VN', { minimumFractionDigits: 1 })}
                  </span>
                </td>
                {/* Hao hụt — editable only in editMode */}
                <td className="px-4 py-2 text-right">
                  {editMode && onLossRateChange ? (
                    <input
                      type="number"
                      min="0"
                      max="1"
                      step="0.001"
                      value={line.loss_rate}
                      onChange={(e) => onLossRateChange(line.material_code, Number(e.target.value))}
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
                      {lossRatePct}%
                    </span>
                  )}
                </td>
                {/* Đơn vị — read-only */}
                <td className="px-4 py-2">
                  <span className="text-sm" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
                    {line.unit_display ?? line.unit}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
