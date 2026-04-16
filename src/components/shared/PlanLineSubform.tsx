// PlanLineSubform — inline-edit table SKU × quantity for production plan forms

import { ClipboardList, X } from 'lucide-react';
import { StateDisplay } from '@/components/shared/StateDisplay';
import { VarianceBadge } from '@/components/shared/VarianceBadge';
import { Button } from '@/components/ui/Button';

export interface PlanLineRow {
  _id: string;
  sku_code: string;
  sku_display: string;
  product_name: string;
  quantity: number | '';
  month_quantity?: number | null;  // for week plans: reference from linked month
}

export interface SkuOption {
  sku_code: string;
  sku_display: string;
  product_name: string;
  merchant_name: string;
}

interface PlanLineSubformProps {
  rows: PlanLineRow[];
  onChange: (rows: PlanLineRow[]) => void;
  skuOptions: SkuOption[];
  showMonthRef?: boolean;  // week create: show SL Tháng + Variance columns
}

function StyledSelect(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      style={{
        width: '100%',
        height: 34,
        padding: '0 8px',
        fontSize: 13,
        borderRadius: '6px 6px 0 0',
        border: 'none',
        borderBottom: '1px solid var(--outline-variant)',
        outline: 'none',
        background: 'var(--surface-container-highest)',
        color: props.value ? 'var(--on-surface)' : 'var(--on-surface-muted)',
        fontFamily: 'var(--font-body)',
        ...props.style,
      }}
    />
  );
}

function QtyInput({
  value,
  onChange,
}: {
  value: number | '';
  onChange: (v: number | '') => void;
}) {
  return (
    <input
      type="number"
      min={0.001}
      step={0.1}
      value={value}
      placeholder="0.0"
      onChange={(e) => {
        const parsed = parseFloat(e.target.value);
        onChange(isNaN(parsed) ? '' : parsed);
      }}
      style={{
        width: '100%',
        height: 34,
        padding: '0 8px',
        fontSize: 13,
        borderRadius: '6px 6px 0 0',
        border: 'none',
        borderBottom: '1px solid var(--outline-variant)',
        outline: 'none',
        background: 'var(--surface-container-highest)',
        color: 'var(--on-surface)',
        fontFamily: 'var(--font-body)',
        textAlign: 'right',
      }}
    />
  );
}

export function PlanLineSubform({
  rows,
  onChange,
  skuOptions,
  showMonthRef = false,
}: PlanLineSubformProps) {
  const addedCodes = new Set(rows.map((r) => r.sku_code));

  const handleAddRow = () => {
    const newRow: PlanLineRow = {
      _id: crypto.randomUUID(),
      sku_code: '',
      sku_display: '',
      product_name: '',
      quantity: '',
      month_quantity: null,
    };
    onChange([...rows, newRow]);
  };

  const handleRemoveRow = (id: string) => {
    onChange(rows.filter((r) => r._id !== id));
  };

  const handleSkuChange = (id: string, sku_code: string) => {
    const opt = skuOptions.find((s) => s.sku_code === sku_code);
    onChange(
      rows.map((r) =>
        r._id === id
          ? {
              ...r,
              sku_code,
              sku_display: opt?.sku_display ?? '',
              product_name: opt?.product_name ?? '',
            }
          : r
      )
    );
  };

  const handleQtyChange = (id: string, quantity: number | '') => {
    onChange(rows.map((r) => (r._id === id ? { ...r, quantity } : r)));
  };

  // variance per row: ((quantity × 4 - month_quantity) / month_quantity) × 100
  const computeVariance = (row: PlanLineRow): number | null => {
    if (!showMonthRef || row.month_quantity == null || row.month_quantity === 0) return null;
    if (row.quantity === '' || row.quantity === 0) return null;
    return ((row.quantity * 4 - row.month_quantity) / row.month_quantity) * 100;
  };

  const totalQty = rows.reduce((sum, r) => sum + (typeof r.quantity === 'number' ? r.quantity : 0), 0);

  if (rows.length === 0) {
    return (
      <div>
        <StateDisplay
          kind="empty"
          title="Chưa thêm SKU"
          description="Thêm ít nhất 1 SKU sản xuất vào kế hoạch."
          action={
            <Button variant="secondary" onClick={handleAddRow}>
              + Thêm SKU
            </Button>
          }
          icon={<ClipboardList style={{ width: 40, height: 40, color: 'var(--on-surface-muted)' }} />}
        />
      </div>
    );
  }

  const colCount = showMonthRef ? 5 : 4;

  return (
    <div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-body)', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: `1px solid var(--outline-variant)` }}>
              <th style={{ padding: '8px 12px', textAlign: 'left', color: 'var(--on-surface-variant)', fontWeight: 500, width: '30%' }}>SKU</th>
              <th style={{ padding: '8px 12px', textAlign: 'left', color: 'var(--on-surface-variant)', fontWeight: 500 }}>Tên SP</th>
              <th style={{ padding: '8px 12px', textAlign: 'right', color: 'var(--on-surface-variant)', fontWeight: 500, width: 140 }}>SL Tuần (tấn)</th>
              {showMonthRef && (
                <>
                  <th style={{ padding: '8px 12px', textAlign: 'right', color: 'var(--on-surface-variant)', fontWeight: 500, width: 130 }}>SL Tháng (ref)</th>
                  <th style={{ padding: '8px 12px', textAlign: 'right', color: 'var(--on-surface-variant)', fontWeight: 500, width: 100 }}>Variance</th>
                </>
              )}
              <th style={{ padding: '8px 12px', width: 48 }} />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const availableOptions = skuOptions.filter(
                (s) => !addedCodes.has(s.sku_code) || s.sku_code === row.sku_code
              );
              const variance = computeVariance(row);
              return (
                <tr
                  key={row._id}
                  style={{ borderBottom: `1px solid var(--outline-variant)` }}
                >
                  <td style={{ padding: '6px 12px' }}>
                    <StyledSelect
                      value={row.sku_code}
                      onChange={(e) => handleSkuChange(row._id, e.target.value)}
                    >
                      <option value="">— Chọn SKU —</option>
                      {availableOptions.map((s) => (
                        <option key={s.sku_code} value={s.sku_code}>
                          {s.sku_display} — {s.product_name}
                        </option>
                      ))}
                    </StyledSelect>
                  </td>
                  <td style={{ padding: '6px 12px', color: 'var(--on-surface-muted)', fontSize: 12 }}>
                    {row.product_name || '—'}
                  </td>
                  <td style={{ padding: '6px 12px' }}>
                    <QtyInput value={row.quantity} onChange={(v) => handleQtyChange(row._id, v)} />
                  </td>
                  {showMonthRef && (
                    <>
                      <td style={{ padding: '6px 12px', textAlign: 'right', color: 'var(--on-surface-muted)' }}>
                        {row.month_quantity != null ? row.month_quantity.toLocaleString('vi-VN', { minimumFractionDigits: 1 }) : '—'}
                      </td>
                      <td style={{ padding: '6px 12px', textAlign: 'right' }}>
                        <VarianceBadge value={variance} />
                      </td>
                    </>
                  )}
                  <td style={{ padding: '6px 8px', textAlign: 'center' }}>
                    <button
                      type="button"
                      onClick={() => handleRemoveRow(row._id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: 'var(--error)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 4,
                        borderRadius: 4,
                      }}
                    >
                      <X style={{ width: 16, height: 16 }} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr style={{ background: 'var(--surface-container-low)' }}>
              <td colSpan={colCount + 1} style={{ padding: '8px 12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Button variant="secondary" onClick={handleAddRow}>+ Thêm SKU</Button>
                  <span style={{ color: 'var(--on-surface-muted)', fontSize: 12 }}>
                    Tổng: <strong style={{ color: 'var(--on-surface)' }}>{rows.length} SKU</strong>{' '}
                    · <strong style={{ color: 'var(--on-surface)' }}>{totalQty.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} tấn</strong>
                  </span>
                </div>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
