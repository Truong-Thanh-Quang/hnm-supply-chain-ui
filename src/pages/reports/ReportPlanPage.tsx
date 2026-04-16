import { useState } from 'react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { useToast } from '@/components/shared/ToastStack';
import { MOCK_WEEK_LIST } from '@/mocks/production-plans';
import { MOCK_MONTH_APRIL } from '@/mocks/production-plans';

type GroupBy = 'merchant' | 'sku' | 'week';

interface MerchantAgg {
  merchant_name: string;
  week_plan_count: number;
  total_sku_lines: number;
  total_quantity: number;
}

interface SkuAgg {
  sku_code: string;
  product_name: string;
  merchant_name: string;
  total_quantity: number;
  week_count: number;
}

interface WeekAgg {
  plan_code: string;
  week_code: string;
  status: string;
  total_sku_lines: number;
  total_quantity: number;
  variance_vs_month: number | null;
}

function buildMerchantAgg(): MerchantAgg[] {
  const map = new Map<string, MerchantAgg>();
  for (const line of MOCK_MONTH_APRIL.lines) {
    const key = line.merchant_name ?? line.sku_code;
    if (!map.has(key)) {
      map.set(key, {
        merchant_name: line.merchant_name ?? '—',
        week_plan_count: 0,
        total_sku_lines: 0,
        total_quantity: 0,
      });
    }
    const r = map.get(key)!;
    r.total_sku_lines++;
    r.total_quantity += line.quantity;
  }
  for (const r of map.values()) {
    r.week_plan_count = MOCK_WEEK_LIST.filter((w) => w.month_plan_code === 'PLAN-2026-04').length;
  }
  return Array.from(map.values());
}

function buildSkuAgg(): SkuAgg[] {
  return MOCK_MONTH_APRIL.lines.map((line) => ({
    sku_code: line.sku_code,
    product_name: line.product_name ?? '—',
    merchant_name: line.merchant_name ?? '—',
    total_quantity: line.quantity,
    week_count: MOCK_WEEK_LIST.filter((w) => w.month_plan_code === 'PLAN-2026-04').length,
  }));
}

function buildWeekAgg(): WeekAgg[] {
  return MOCK_WEEK_LIST.map((w) => ({
    plan_code: w.plan_code,
    week_code: w.week_code,
    status: w.status,
    total_sku_lines: w.total_sku_lines,
    total_quantity: w.total_quantity,
    variance_vs_month: w.variance_vs_month,
  }));
}

const STATUS_LABELS: Record<string, string> = {
  Active: 'Đang chạy',
  Draft: 'Nháp',
  Completed: 'Hoàn thành',
  Cancelled: 'Đã huỷ',
};

export function ReportPlanPage() {
  const { push } = useToast();
  const [groupBy, setGroupBy] = useState<GroupBy>('week');
  const [dateFrom, setDateFrom] = useState('2026-04-01');
  const [dateTo, setDateTo] = useState('2026-04-30');

  const merchantRows = buildMerchantAgg();
  const skuRows = buildSkuAgg();
  const weekRows = buildWeekAgg();

  const totalQty =
    groupBy === 'merchant'
      ? merchantRows.reduce((s, r) => s + r.total_quantity, 0)
      : groupBy === 'sku'
      ? skuRows.reduce((s, r) => s + r.total_quantity, 0)
      : weekRows.reduce((s, r) => s + r.total_quantity, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Breadcrumb
        items={[
          { label: 'Trang chủ', href: '/' },
          { label: 'Báo cáo', href: '#' },
          { label: 'Báo cáo KHSX' },
        ]}
      />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'var(--text-headline-md-size)',
            fontWeight: 700,
            color: 'var(--on-surface)',
            margin: 0,
          }}
        >
          Báo cáo Kế hoạch Sản xuất
        </h1>
        <button
          onClick={() => {
            console.log('Export Excel');
            push({ title: 'Đang xuất...', variant: 'success', description: 'File Excel sẽ được tải về.' });
          }}
          style={{
            background: 'var(--secondary-container)',
            color: 'var(--on-secondary-container)',
            border: 'none',
            borderRadius: 8,
            padding: '8px 16px',
            fontFamily: 'var(--font-body)',
            fontSize: 14,
            fontWeight: 500,
            cursor: 'pointer',
          }}
        >
          Xuất Excel
        </button>
      </div>

      {/* Filters */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          flexWrap: 'wrap',
          background: 'var(--surface-container-lowest)',
          borderRadius: 12,
          padding: '14px 20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <label
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: 14,
              fontWeight: 500,
              color: 'var(--on-surface)',
            }}
          >
            Từ ngày
          </label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: 14,
              border: 'none',
              borderBottom: '1px solid var(--outline-variant)',
              borderRadius: '4px 4px 0 0',
              padding: '6px 8px',
              background: 'var(--surface-container-highest)',
              color: 'var(--on-surface)',
              outline: 'none',
            }}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <label
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: 14,
              fontWeight: 500,
              color: 'var(--on-surface)',
            }}
          >
            Đến ngày
          </label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: 14,
              border: 'none',
              borderBottom: '1px solid var(--outline-variant)',
              borderRadius: '4px 4px 0 0',
              padding: '6px 8px',
              background: 'var(--surface-container-highest)',
              color: 'var(--on-surface)',
              outline: 'none',
            }}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <label
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: 14,
              fontWeight: 500,
              color: 'var(--on-surface)',
            }}
          >
            Group by
          </label>
          <select
            value={groupBy}
            onChange={(e) => setGroupBy(e.target.value as GroupBy)}
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: 14,
              border: 'none',
              borderBottom: '1px solid var(--outline-variant)',
              borderRadius: '4px 4px 0 0',
              padding: '6px 8px',
              background: 'var(--surface-container-highest)',
              color: 'var(--on-surface)',
              outline: 'none',
              cursor: 'pointer',
            }}
          >
            <option value="merchant">Thương nhân</option>
            <option value="sku">SKU</option>
            <option value="week">Tuần</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div
        style={{
          background: 'var(--surface-container-lowest)',
          borderRadius: 12,
          overflow: 'hidden',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--surface-container-low)' }}>
              {groupBy === 'merchant' &&
                ['Thương nhân', 'Số KH Tuần', 'Tổng SKU lines', 'Tổng sản lượng (tấn)'].map(
                  (h, i) => <ColHeader key={h} label={h} right={i > 0} />,
                )}
              {groupBy === 'sku' &&
                ['SKU', 'Tên SP', 'Thương nhân', 'Tổng sản lượng (tấn)', 'Số tuần XH'].map(
                  (h, i) => <ColHeader key={h} label={h} right={i >= 3} />,
                )}
              {groupBy === 'week' &&
                ['Tuần', 'Trạng thái', 'Số SKU', 'Tổng sản lượng (tấn)', 'Variance vs Tháng'].map(
                  (h, i) => <ColHeader key={h} label={h} right={i >= 2} />,
                )}
            </tr>
          </thead>
          <tbody>
            {groupBy === 'merchant' &&
              merchantRows.map((r) => (
                <tr
                  key={r.merchant_name}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.background = 'var(--surface-container-high)';
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.background = 'transparent';
                  }}
                >
                  <Td>{r.merchant_name}</Td>
                  <Td right>{r.week_plan_count}</Td>
                  <Td right>{r.total_sku_lines}</Td>
                  <Td right>{r.total_quantity.toFixed(1)}</Td>
                </tr>
              ))}

            {groupBy === 'sku' &&
              skuRows.map((r) => (
                <tr
                  key={r.sku_code}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.background = 'var(--surface-container-high)';
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.background = 'transparent';
                  }}
                >
                  <td
                    style={{
                      padding: '8px 16px',
                      fontFamily: 'monospace',
                      fontSize: 12,
                      color: 'var(--primary)',
                    }}
                  >
                    {r.sku_code}
                  </td>
                  <Td>{r.product_name}</Td>
                  <Td>{r.merchant_name}</Td>
                  <Td right>{r.total_quantity.toFixed(1)}</Td>
                  <Td right>{r.week_count}</Td>
                </tr>
              ))}

            {groupBy === 'week' &&
              weekRows.map((r) => (
                <tr
                  key={r.plan_code}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.background = 'var(--surface-container-high)';
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.background = 'transparent';
                  }}
                >
                  <td
                    style={{
                      padding: '8px 16px',
                      fontFamily: 'monospace',
                      fontSize: 13,
                      color: 'var(--primary)',
                    }}
                  >
                    {r.week_code}
                  </td>
                  <td style={{ padding: '8px 16px' }}>
                    <span
                      style={{
                        fontFamily: 'var(--font-body)',
                        fontSize: 12,
                        color:
                          r.status === 'Active'
                            ? 'var(--success)'
                            : r.status === 'Completed'
                            ? 'var(--primary)'
                            : 'var(--on-surface-muted)',
                        fontWeight: 500,
                      }}
                    >
                      {STATUS_LABELS[r.status] ?? r.status}
                    </span>
                  </td>
                  <Td right>{r.total_sku_lines}</Td>
                  <Td right>{r.total_quantity.toFixed(1)}</Td>
                  <td
                    style={{
                      padding: '8px 16px',
                      textAlign: 'right',
                      fontFamily: 'var(--font-body)',
                      fontSize: 13,
                      color:
                        r.variance_vs_month === null
                          ? 'var(--on-surface-muted)'
                          : Math.abs(r.variance_vs_month) > 15
                          ? 'var(--error)'
                          : Math.abs(r.variance_vs_month) > 5
                          ? 'var(--warning)'
                          : 'var(--success)',
                      fontWeight:
                        r.variance_vs_month !== null && Math.abs(r.variance_vs_month) > 5
                          ? 600
                          : 400,
                    }}
                  >
                    {r.variance_vs_month === null
                      ? 'N/A'
                      : `${r.variance_vs_month > 0 ? '+' : ''}${r.variance_vs_month.toFixed(1)}%`}
                  </td>
                </tr>
              ))}
          </tbody>
          <tfoot>
            <tr style={{ background: 'var(--surface-container-low)' }}>
              <td
                style={{
                  padding: '10px 16px',
                  fontFamily: 'var(--font-body)',
                  fontSize: 13,
                  fontWeight: 600,
                  color: 'var(--on-surface)',
                }}
              >
                Tổng cộng
              </td>
              {groupBy === 'merchant' && (
                <>
                  <Td right bold>
                    —
                  </Td>
                  <Td right bold>
                    {merchantRows.reduce((s, r) => s + r.total_sku_lines, 0)}
                  </Td>
                </>
              )}
              {groupBy === 'sku' && (
                <>
                  <Td right bold>
                    —
                  </Td>
                  <Td right bold>
                    —
                  </Td>
                </>
              )}
              {groupBy === 'week' && (
                <>
                  <Td right bold>
                    —
                  </Td>
                  <Td right bold>
                    {weekRows.reduce((s, r) => s + r.total_sku_lines, 0)}
                  </Td>
                </>
              )}
              <td
                style={{
                  padding: '10px 16px',
                  textAlign: 'right',
                  fontFamily: 'var(--font-body)',
                  fontSize: 13,
                  fontWeight: 600,
                  color: 'var(--on-surface)',
                }}
              >
                {totalQty.toFixed(1)} tấn
              </td>
              {groupBy === 'week' && <td />}
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

function ColHeader({ label, right }: { label: string; right?: boolean }) {
  return (
    <th
      style={{
        padding: '10px 16px',
        textAlign: right ? 'right' : 'left',
        fontFamily: 'var(--font-body)',
        fontSize: 13,
        fontWeight: 500,
        color: 'var(--on-surface-variant)',
      }}
    >
      {label}
    </th>
  );
}

function Td({
  children,
  right,
  bold,
}: {
  children: React.ReactNode;
  right?: boolean;
  bold?: boolean;
}) {
  return (
    <td
      style={{
        padding: '8px 16px',
        textAlign: right ? 'right' : 'left',
        fontFamily: 'var(--font-body)',
        fontSize: 13,
        color: 'var(--on-surface)',
        fontWeight: bold ? 600 : 400,
      }}
    >
      {children}
    </td>
  );
}
