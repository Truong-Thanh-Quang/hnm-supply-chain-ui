import { Plus, X } from 'lucide-react';
import { CheckCircle2, Users } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { formatNumber } from '@/lib/utils';

// ─── Types ─────────────────────────────────────────────────────────────
export interface SupplierRow {
  id: string;
  supplier_code: string;
  supplier_name: string;
  unit_price: number | null;
  lead_time_note: string;
  is_primary: boolean;
}

export interface SupplierOption {
  supplier_code: string;
  supplier_name: string;
}

export interface SupplierSubformProps {
  rows: SupplierRow[];
  onChange: (rows: SupplierRow[]) => void;
  supplierOptions: SupplierOption[];
  readOnly?: boolean;
  /** 'card' shows the Users icon empty state (for create page); 'table' shows inline empty row */
  emptyVariant?: 'card' | 'table';
}

// ─── Component ─────────────────────────────────────────────────────────
export function SupplierSubform({
  rows,
  onChange,
  supplierOptions,
  readOnly = false,
  emptyVariant = 'table',
}: SupplierSubformProps) {

  // Only show suppliers not already added (for the dropdown)
  const availableOptions = (currentRowId: string) =>
    supplierOptions.filter(
      (opt) => !rows.some((r) => r.supplier_code === opt.supplier_code && r.id !== currentRowId)
    );

  const addRow = () => {
    const newRow: SupplierRow = {
      id: crypto.randomUUID(),
      supplier_code: '',
      supplier_name: '',
      unit_price: null,
      lead_time_note: '',
      is_primary: rows.length === 0, // first row auto-primary
    };
    onChange([...rows, newRow]);
  };

  const removeRow = (id: string) => {
    const removed = rows.find((r) => r.id === id);
    let remaining = rows.filter((r) => r.id !== id);
    // If the removed row was primary, auto-assign primary to first remaining
    if (removed?.is_primary && remaining.length > 0) {
      remaining = remaining.map((r, i) => ({ ...r, is_primary: i === 0 }));
    }
    onChange(remaining);
  };

  const updateRow = (id: string, field: keyof SupplierRow, value: unknown) => {
    const next = rows.map((r) => {
      if (r.id !== id) return r;
      const updated = { ...r, [field]: value };
      // Auto-resolve supplier_name from option
      if (field === 'supplier_code') {
        const opt = supplierOptions.find((o) => o.supplier_code === value);
        updated.supplier_name = opt?.supplier_name ?? '';
      }
      return updated;
    });
    onChange(next);
  };

  const togglePrimary = (id: string) => {
    onChange(rows.map((r) => ({ ...r, is_primary: r.id === id })));
  };

  // ─── Read mode ─────────────────────────────────────────────────────
  if (readOnly) {
    return (
      <div
        className="rounded-xl overflow-hidden"
        style={{ boxShadow: 'var(--shadow-cloud-sm)' }}
      >
        <table className="w-full border-collapse">
          <thead>
            <tr style={{ background: 'var(--surface-container-low)' }}>
              {['Mã NCC', 'Tên', 'Giá (VND)', 'Lead time', 'NCC chính'].map((h) => (
                <th
                  key={h}
                  className="px-4 py-2 text-sm font-medium text-left"
                  style={{ color: 'var(--on-surface-variant)', fontFamily: 'var(--font-body)' }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody style={{ background: 'var(--surface-container-lowest)' }}>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-sm" style={{ color: 'var(--on-surface-muted)' }}>
                  Chưa có nhà cung cấp.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr
                  key={r.id}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--surface-container-high)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                >
                  <td className="px-4 py-2 text-sm" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
                    {r.supplier_code}
                  </td>
                  <td className="px-4 py-2 text-sm" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
                    {r.supplier_name}
                  </td>
                  <td className="px-4 py-2 text-sm text-right" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
                    {r.unit_price !== null
                      ? formatNumber(r.unit_price)
                      : <span style={{ color: 'var(--on-surface-subtle)' }}>—</span>}
                  </td>
                  <td className="px-4 py-2 text-sm" style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}>
                    {r.lead_time_note || <span style={{ color: 'var(--on-surface-subtle)' }}>—</span>}
                  </td>
                  <td className="px-4 py-2 text-center">
                    {r.is_primary
                      ? <CheckCircle2 className="inline-block w-5 h-5" style={{ color: 'var(--success)' }} aria-label="NCC chính" />
                      : <span style={{ color: 'var(--on-surface-subtle)' }}>—</span>}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    );
  }

  // ─── Edit mode — empty card variant (create page) ──────────────────
  if (rows.length === 0 && emptyVariant === 'card') {
    return (
      <div className="flex flex-col items-center py-10 gap-2">
        <Users className="w-10 h-10" style={{ color: 'var(--on-surface-subtle)' }} aria-hidden />
        <p className="text-sm font-medium mt-3" style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}>
          Chưa gán nhà cung cấp
        </p>
        <p className="text-xs" style={{ color: 'var(--on-surface-subtle)', fontFamily: 'var(--font-body)' }}>
          NVL sẽ được tạo không có NCC. Có thể gán sau.
        </p>
        <Button variant="secondary" size="sm" onClick={addRow} className="mt-4">
          <Plus className="w-4 h-4" /> Thêm dòng NCC
        </Button>
      </div>
    );
  }

  // ─── Edit mode — table ──────────────────────────────────────────────
  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-xl overflow-hidden" style={{ boxShadow: 'var(--shadow-cloud-sm)' }}>
        <table className="w-full border-collapse">
          <thead>
            <tr style={{ background: 'var(--surface-container-low)' }}>
              {['Mã NCC', 'Tên', 'Giá (VND)', 'Lead time', 'NCC chính', ''].map((h) => (
                <th
                  key={h}
                  className="px-4 py-2 text-sm font-medium text-left"
                  style={{ color: 'var(--on-surface-variant)', fontFamily: 'var(--font-body)' }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody style={{ background: 'var(--surface-container-lowest)' }}>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-sm" style={{ color: 'var(--on-surface-muted)' }}>
                  Chưa có nhà cung cấp. Nhấn "+ Thêm dòng NCC".
                </td>
              </tr>
            ) : (
              rows.map((r) => {
                const opts = availableOptions(r.id);
                return (
                  <tr
                    key={r.id}
                    style={{ background: 'var(--surface-container-lowest)' }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--surface-container-high)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--surface-container-lowest)'; }}
                  >
                    {/* Mã NCC — select */}
                    <td className="px-3 py-2" style={{ minWidth: 160 }}>
                      <select
                        value={r.supplier_code}
                        onChange={(e) => updateRow(r.id, 'supplier_code', e.target.value)}
                        className="h-8 px-2 text-sm w-full outline-none rounded-t-md"
                        style={{
                          background: 'var(--surface-container-highest)',
                          color: 'var(--on-surface)',
                          border: 'none',
                          borderBottom: '1px solid var(--outline-variant)',
                          fontFamily: 'var(--font-body)',
                        }}
                        onFocus={(e) => {
                          e.currentTarget.style.borderBottomColor = 'var(--primary)';
                          e.currentTarget.style.borderBottomWidth = '2px';
                        }}
                        onBlur={(e) => {
                          e.currentTarget.style.borderBottomColor = 'var(--outline-variant)';
                          e.currentTarget.style.borderBottomWidth = '1px';
                        }}
                      >
                        <option value="">Chọn NCC...</option>
                        {opts.map((o) => (
                          <option key={o.supplier_code} value={o.supplier_code}>
                            {o.supplier_code}
                          </option>
                        ))}
                        {/* Keep selected value even if excluded */}
                        {r.supplier_code && !opts.find((o) => o.supplier_code === r.supplier_code) && (
                          <option value={r.supplier_code}>{r.supplier_code}</option>
                        )}
                      </select>
                    </td>
                    {/* Tên — readonly, auto-resolved */}
                    <td className="px-3 py-2 text-sm" style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}>
                      {r.supplier_name || <span style={{ color: 'var(--on-surface-subtle)' }}>—</span>}
                    </td>
                    {/* Giá */}
                    <td className="px-3 py-2" style={{ width: 120 }}>
                      <input
                        type="number"
                        min={0}
                        value={r.unit_price ?? ''}
                        onChange={(e) =>
                          updateRow(r.id, 'unit_price', e.target.value === '' ? null : Number(e.target.value))
                        }
                        placeholder="0"
                        className="h-8 w-full px-2 text-sm text-right outline-none rounded-t-md"
                        style={{
                          background: 'var(--surface-container-highest)',
                          color: 'var(--on-surface)',
                          border: 'none',
                          borderBottom: '1px solid var(--outline-variant)',
                          fontFamily: 'var(--font-body)',
                        }}
                        onFocus={(e) => {
                          e.currentTarget.style.borderBottomColor = 'var(--primary)';
                          e.currentTarget.style.borderBottomWidth = '2px';
                        }}
                        onBlur={(e) => {
                          e.currentTarget.style.borderBottomColor = 'var(--outline-variant)';
                          e.currentTarget.style.borderBottomWidth = '1px';
                        }}
                      />
                    </td>
                    {/* Lead time */}
                    <td className="px-3 py-2" style={{ width: 140 }}>
                      <input
                        type="text"
                        value={r.lead_time_note}
                        onChange={(e) => updateRow(r.id, 'lead_time_note', e.target.value)}
                        placeholder="VD: 7-10 ngày"
                        maxLength={200}
                        className="h-8 w-full px-2 text-sm outline-none rounded-t-md"
                        style={{
                          background: 'var(--surface-container-highest)',
                          color: 'var(--on-surface)',
                          border: 'none',
                          borderBottom: '1px solid var(--outline-variant)',
                          fontFamily: 'var(--font-body)',
                        }}
                        onFocus={(e) => {
                          e.currentTarget.style.borderBottomColor = 'var(--primary)';
                          e.currentTarget.style.borderBottomWidth = '2px';
                        }}
                        onBlur={(e) => {
                          e.currentTarget.style.borderBottomColor = 'var(--outline-variant)';
                          e.currentTarget.style.borderBottomWidth = '1px';
                        }}
                      />
                    </td>
                    {/* NCC chính — checkbox */}
                    <td className="px-4 py-2 text-center">
                      <input
                        type="checkbox"
                        checked={r.is_primary}
                        onChange={() => togglePrimary(r.id)}
                        style={{ accentColor: 'var(--primary)', width: 16, height: 16, cursor: 'pointer' }}
                        aria-label="NCC chính"
                      />
                    </td>
                    {/* Thao tác */}
                    <td className="px-3 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => removeRow(r.id)}
                        aria-label="Gỡ nhà cung cấp"
                        className="inline-flex items-center justify-center w-7 h-7 rounded"
                        style={{ color: 'var(--error)' }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--error-container)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Button variant="secondary" size="sm" onClick={addRow} className="self-start">
        <Plus className="w-4 h-4" /> Thêm dòng NCC
      </Button>
    </div>
  );
}
