import { MOCK_FORMULA_LIST } from '@/mocks/formulas';
import { MOCK_SKU_LIST } from '@/mocks/skus';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { useToast } from '@/components/shared/ToastStack';

interface MerchantRow {
  merchant_code: string;
  merchant_name: string;
  formula_active: number;
  formula_draft: number;
  sku_active: number;
  sku_no_bom: number;
}

function buildMerchantRows(): MerchantRow[] {
  const map = new Map<string, MerchantRow>();

  for (const f of MOCK_FORMULA_LIST) {
    if (!map.has(f.merchant_code)) {
      map.set(f.merchant_code, {
        merchant_code: f.merchant_code,
        merchant_name: f.merchant_name,
        formula_active: 0,
        formula_draft: 0,
        sku_active: 0,
        sku_no_bom: 0,
      });
    }
    const row = map.get(f.merchant_code)!;
    if (f.status === 'Active') row.formula_active++;
    else if (f.status === 'Draft') row.formula_draft++;
  }

  for (const s of MOCK_SKU_LIST) {
    if (!map.has(s.merchant_code)) {
      map.set(s.merchant_code, {
        merchant_code: s.merchant_code,
        merchant_name: s.merchant_name,
        formula_active: 0,
        formula_draft: 0,
        sku_active: 0,
        sku_no_bom: 0,
      });
    }
    const row = map.get(s.merchant_code)!;
    if (s.status === 'Active') {
      row.sku_active++;
      if (!s.has_bom) row.sku_no_bom++;
    }
  }

  return Array.from(map.values()).sort((a, b) => a.merchant_code.localeCompare(b.merchant_code));
}

const rows = buildMerchantRows();

const totalFormulas = MOCK_FORMULA_LIST.length;
const activeFormulas = MOCK_FORMULA_LIST.filter((f) => f.status === 'Active').length;
const draftFormulas = MOCK_FORMULA_LIST.filter((f) => f.status === 'Draft').length;
const deprecatedFormulas = MOCK_FORMULA_LIST.filter((f) => f.status === 'Deprecated').length;

const totalSkus = MOCK_SKU_LIST.length;
const activeSkus = MOCK_SKU_LIST.filter((s) => s.status === 'Active').length;
const draftSkus = MOCK_SKU_LIST.filter((s) => s.status === 'Draft').length;
const discontinuedSkus = MOCK_SKU_LIST.filter((s) => s.status === 'Discontinued').length;

const skusWithBom = MOCK_SKU_LIST.filter((s) => s.status === 'Active' && s.has_bom).length;
const bomPct = activeSkus > 0 ? Math.round((skusWithBom / activeSkus) * 100) : 0;

const totals = rows.reduce(
  (acc, r) => ({
    formula_active: acc.formula_active + r.formula_active,
    formula_draft: acc.formula_draft + r.formula_draft,
    sku_active: acc.sku_active + r.sku_active,
    sku_no_bom: acc.sku_no_bom + r.sku_no_bom,
  }),
  { formula_active: 0, formula_draft: 0, sku_active: 0, sku_no_bom: 0 },
);

export function ReportFormulaPage() {
  const { push } = useToast();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Breadcrumb
        items={[
          { label: 'Trang chủ', href: '/' },
          { label: 'Báo cáo', href: '#' },
          { label: 'Tổng quan Công thức' },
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
          Tổng quan Công thức & SKU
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

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
        <SummaryCard
          title="Tổng Công thức"
          value={totalFormulas}
          breakdowns={[
            { label: 'Active', value: activeFormulas, color: 'var(--success)' },
            { label: 'Draft', value: draftFormulas, color: 'var(--warning)' },
            { label: 'Deprecated', value: deprecatedFormulas, color: 'var(--error)' },
          ]}
        />
        <SummaryCard
          title="Tổng SKU"
          value={totalSkus}
          breakdowns={[
            { label: 'Active', value: activeSkus, color: 'var(--success)' },
            { label: 'Draft', value: draftSkus, color: 'var(--warning)' },
            { label: 'Discontinued', value: discontinuedSkus, color: 'var(--error)' },
          ]}
        />
        <SummaryCard
          title="Tỷ lệ BOM hoàn thiện"
          value={`${bomPct}%`}
          breakdowns={[
            { label: 'SKU có BOM', value: skusWithBom, color: 'var(--success)' },
            { label: 'SKU chưa BOM', value: activeSkus - skusWithBom, color: 'var(--error)' },
          ]}
        />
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
              {[
                'Thương nhân',
                'Số CT Active',
                'Số CT Draft',
                'Số SKU Active',
                'Số SKU chưa BOM',
              ].map((h, i) => (
                <th
                  key={h}
                  style={{
                    padding: '10px 16px',
                    textAlign: i === 0 ? 'left' : 'right',
                    fontFamily: 'var(--font-body)',
                    fontSize: 13,
                    fontWeight: 500,
                    color: 'var(--on-surface-variant)',
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.merchant_code}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background =
                    'var(--surface-container-high)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = 'transparent';
                }}
              >
                <td
                  style={{
                    padding: '8px 16px',
                    fontFamily: 'var(--font-body)',
                    fontSize: 13,
                    color: 'var(--on-surface)',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'monospace',
                      fontSize: 11,
                      background: 'var(--surface-container-low)',
                      padding: '2px 6px',
                      borderRadius: 4,
                      marginRight: 8,
                      color: 'var(--on-surface-variant)',
                    }}
                  >
                    {row.merchant_code}
                  </span>
                  {row.merchant_name}
                </td>
                {[row.formula_active, row.formula_draft, row.sku_active, row.sku_no_bom].map(
                  (v, i) => (
                    <td
                      key={i}
                      style={{
                        padding: '8px 16px',
                        fontFamily: 'var(--font-body)',
                        fontSize: 13,
                        color:
                          i === 3 && v > 0 ? 'var(--error)' : 'var(--on-surface)',
                        fontWeight: i === 3 && v > 0 ? 600 : 400,
                        textAlign: 'right',
                      }}
                    >
                      {v}
                    </td>
                  ),
                )}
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
              {[
                totals.formula_active,
                totals.formula_draft,
                totals.sku_active,
                totals.sku_no_bom,
              ].map((v, i) => (
                <td
                  key={i}
                  style={{
                    padding: '10px 16px',
                    fontFamily: 'var(--font-body)',
                    fontSize: 13,
                    fontWeight: 600,
                    color:
                      i === 3 && v > 0 ? 'var(--error)' : 'var(--on-surface)',
                    textAlign: 'right',
                  }}
                >
                  {v}
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

function SummaryCard({
  title,
  value,
  breakdowns,
}: {
  title: string;
  value: number | string;
  breakdowns: { label: string; value: number; color: string }[];
}) {
  return (
    <div
      style={{
        background: 'var(--surface-container-lowest)',
        borderRadius: 12,
        padding: 20,
      }}
    >
      <div
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: 12,
          fontWeight: 500,
          color: 'var(--on-surface-muted)',
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
          marginBottom: 8,
        }}
      >
        {title}
      </div>
      <div
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 36,
          fontWeight: 700,
          color: 'var(--on-surface)',
          lineHeight: 1,
          marginBottom: 12,
        }}
      >
        {value}
      </div>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        {breakdowns.map((b) => (
          <div key={b.label} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: 12,
                color: 'var(--on-surface-muted)',
              }}
            >
              {b.label}
            </span>
            <span
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: 12,
                fontWeight: 600,
                color: b.color,
              }}
            >
              {b.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
