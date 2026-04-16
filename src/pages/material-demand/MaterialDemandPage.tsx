import { useState, useMemo } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  AlertTriangle,
  ShieldAlert,
  Download,
  RefreshCw,
  ArrowLeft,
} from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { CategoryBadge } from '@/components/shared/CategoryBadge';
import { StateDisplay } from '@/components/shared/StateDisplay';
import { MultiSelect } from '@/components/shared/MultiSelect';
import { GroupedTable, type GroupedTableColumn, type GroupedTableGroup } from '@/components/shared/GroupedTable';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/shared/ToastStack';
import { MOCK_DEMAND_W15 } from '@/mocks/material-demand';
import type { DemandByMaterialRow, MaterialDemandResult } from '@/types/batch5a';

// ─── Helpers ─────────────────────────────────────────────────────────────────

type TabId = 'by_material' | 'by_supplier';

function fmtQty(val: number | null, unit: string): string {
  if (val === null) return '—';
  const isInteger = ['Cái', 'Cuộn', 'Thùng', 'Kiện'].includes(unit);
  return val.toLocaleString('vi-VN', {
    minimumFractionDigits: isInteger ? 0 : 1,
    maximumFractionDigits: isInteger ? 0 : 1,
  });
}

function fmtNum(val: number, unit?: string): string {
  const isInteger = unit ? ['Cái', 'Cuộn', 'Thùng', 'Kiện'].includes(unit) : false;
  return val.toLocaleString('vi-VN', {
    minimumFractionDigits: isInteger ? 0 : 1,
    maximumFractionDigits: isInteger ? 0 : 1,
  });
}

// Resolve mock data from plan code
function resolveResult(planCode: string | null, monthPlanCode: string | null): MaterialDemandResult | null {
  if (planCode === 'PLAN-2026-W15') return MOCK_DEMAND_W15;
  if (monthPlanCode === 'PLAN-2026-04') return MOCK_DEMAND_W15; // reuse W15 mock for demo
  return MOCK_DEMAND_W15; // fallback for demo
}

// ─── CategoryBadge variants ───────────────────────────────────────────────────

const CAT_VARIANT: Record<string, 'nl_chinh' | 'phu_gia' | 'bao_bi'> = {
  NL_Chinh: 'nl_chinh',
  Phu_Gia: 'phu_gia',
  Bao_Bi: 'bao_bi',
};

// ─── Tab 1 table row renderer ─────────────────────────────────────────────────

interface RowProps {
  row: DemandByMaterialRow;
  showNccCol: boolean;
}

function DemandRow({ row, showNccCol }: RowProps) {
  const needBuy = row.material_to_purchase > 0;
  const negStock = row.available_stock < 0;
  const sufficient = row.material_to_purchase === 0;

  const rowBg = sufficient ? 'rgba(0,133,69,0.05)' : undefined;

  return (
    <tr
      style={{ borderBottom: '1px solid var(--outline-variant)', background: rowBg }}
      onMouseEnter={(e) => { if (!rowBg) e.currentTarget.style.background = 'var(--surface-container-high)'; }}
      onMouseLeave={(e) => { if (!rowBg) e.currentTarget.style.background = ''; }}
    >
      <td style={{ padding: '8px 10px', fontFamily: 'monospace', fontSize: 12, whiteSpace: 'nowrap' }}>
        {row.material_code}
      </td>
      <td style={{ padding: '8px 10px', fontSize: 13, fontFamily: 'var(--font-body)' }}>
        {row.material_name}
      </td>
      <td style={{ padding: '8px 10px' }}>
        <CategoryBadge variant={CAT_VARIANT[row.category] ?? 'nl_chinh'} />
      </td>
      <td style={{ padding: '8px 10px', fontSize: 13, fontFamily: 'var(--font-body)', whiteSpace: 'nowrap' }}>
        {row.unit_display}
      </td>
      <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 600, fontSize: 13, whiteSpace: 'nowrap' }}>
        {fmtNum(row.material_demand, row.unit_display)}
      </td>
      <td
        style={{
          padding: '8px 10px',
          textAlign: 'right',
          fontSize: 13,
          color: negStock ? 'var(--error)' : 'var(--on-surface)',
          fontWeight: negStock ? 600 : undefined,
          whiteSpace: 'nowrap',
        }}
      >
        {row.current_stock_qty !== null ? (
          fmtQty(row.current_stock_qty, row.unit_display)
        ) : (
          <span style={{ color: 'var(--warning)', fontSize: 12 }}>— chưa sync</span>
        )}
      </td>
      <td style={{ padding: '8px 10px', textAlign: 'right', fontSize: 13, whiteSpace: 'nowrap' }}>
        {fmtQty(row.safety_stock, row.unit_display)}
      </td>
      <td style={{ padding: '8px 10px', textAlign: 'right', fontSize: 13, color: 'var(--on-surface-muted)', whiteSpace: 'nowrap' }}>
        {fmtQty(row.stock_in_transit, row.unit_display)}
      </td>
      <td style={{ padding: '8px 10px', textAlign: 'right', fontSize: 13, color: 'var(--on-surface-muted)', whiteSpace: 'nowrap' }}>
        {fmtQty(row.stock_at_supplier, row.unit_display)}
      </td>
      <td
        style={{
          padding: '8px 10px',
          textAlign: 'right',
          fontWeight: 700,
          fontSize: 13,
          color: needBuy ? 'var(--error)' : 'var(--success)',
          whiteSpace: 'nowrap',
        }}
      >
        {fmtNum(row.material_to_purchase, row.unit_display)}
      </td>
      {showNccCol && (
        <td style={{ padding: '8px 10px', fontSize: 12, fontFamily: 'monospace', whiteSpace: 'nowrap' }}>
          {row.ncc_chain}
        </td>
      )}
      <td style={{ padding: '8px 10px', textAlign: 'right', fontSize: 12, whiteSpace: 'nowrap' }}>
        {row.price_chain}
      </td>
      <td style={{ padding: '8px 10px', fontSize: 12, whiteSpace: 'nowrap', color: 'var(--on-surface-muted)' }}>
        {row.lead_time_chain}
      </td>
    </tr>
  );
}

// ─── Tab 1 flat table ─────────────────────────────────────────────────────────

function Tab1Table({ rows }: { rows: DemandByMaterialRow[] }) {
  const totalDemand = rows.reduce((s, r) => s + r.material_demand, 0);
  const totalPurchase = rows.reduce((s, r) => s + r.material_to_purchase, 0);

  const thStyle: React.CSSProperties = {
    padding: '8px 10px',
    textAlign: 'left' as const,
    color: 'var(--on-surface-variant)',
    fontWeight: 500,
    fontSize: 12,
    background: 'var(--surface-container-low)',
    whiteSpace: 'nowrap',
  };
  const thR: React.CSSProperties = { ...thStyle, textAlign: 'right' as const };

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-body)', minWidth: 1100 }}>
        <thead>
          <tr>
            <th style={thStyle}>NVL</th>
            <th style={thStyle}>Tên</th>
            <th style={thStyle}>Nhóm</th>
            <th style={thStyle}>Đ.Vị</th>
            <th style={thR}>Tổng nhu cầu</th>
            <th style={thR}>Tồn HNM</th>
            <th style={thR}>Tồn an toàn</th>
            <th style={thR}>Đang về</th>
            <th style={thR}>Tồn tại NCC</th>
            <th style={thR}>Cần mua</th>
            <th style={thStyle}>NCC</th>
            <th style={thR}>Giá</th>
            <th style={thStyle}>Lead-time</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <DemandRow key={row.material_code} row={row} showNccCol={true} />
          ))}
        </tbody>
        <tfoot>
          <tr style={{ background: 'var(--surface-container-low)', fontWeight: 600 }}>
            <td style={{ padding: '8px 10px', fontSize: 13 }}>Tổng</td>
            <td colSpan={3} />
            <td style={{ padding: '8px 10px', textAlign: 'right', fontSize: 13 }}>
              {fmtNum(totalDemand)}
            </td>
            <td colSpan={4} />
            <td style={{ padding: '8px 10px', textAlign: 'right', fontSize: 13, color: 'var(--error)', fontWeight: 700 }}>
              {fmtNum(totalPurchase)}
            </td>
            <td colSpan={3} />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

// ─── Tab 2 grouped table ──────────────────────────────────────────────────────

function Tab2Table({ groups }: { groups: MaterialDemandResult['tab2_groups'] }) {
  const grandTotal = groups.reduce((s, g) => s + g.subtotal_purchase, 0);

  const columns: GroupedTableColumn<DemandByMaterialRow>[] = [
    {
      key: 'material_code',
      header: 'NVL',
      render: (r) => (
        <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{r.material_code}</span>
      ),
    },
    { key: 'material_name', header: 'Tên' },
    {
      key: 'category',
      header: 'Nhóm',
      render: (r) => <CategoryBadge variant={CAT_VARIANT[r.category] ?? 'nl_chinh'} />,
    },
    { key: 'unit_display', header: 'Đ.Vị', width: 60 },
    {
      key: 'material_demand',
      header: 'Tổng nhu cầu',
      align: 'right',
      render: (r) => (
        <span style={{ fontWeight: 600 }}>{fmtNum(r.material_demand, r.unit_display)}</span>
      ),
    },
    {
      key: 'current_stock_qty',
      header: 'Tồn HNM',
      align: 'right',
      render: (r) =>
        r.current_stock_qty !== null ? (
          <span style={{ color: r.available_stock < 0 ? 'var(--error)' : undefined, fontWeight: r.available_stock < 0 ? 600 : undefined }}>
            {fmtQty(r.current_stock_qty, r.unit_display)}
          </span>
        ) : (
          <span style={{ color: 'var(--warning)', fontSize: 12 }}>— chưa sync</span>
        ),
    },
    {
      key: 'safety_stock',
      header: 'Tồn an toàn',
      align: 'right',
      render: (r) => <span>{fmtQty(r.safety_stock, r.unit_display)}</span>,
    },
    {
      key: 'stock_in_transit',
      header: 'Đang về',
      align: 'right',
      render: (r) => <span style={{ color: 'var(--on-surface-muted)' }}>{fmtQty(r.stock_in_transit, r.unit_display)}</span>,
    },
    {
      key: 'material_to_purchase',
      header: 'Cần mua',
      align: 'right',
      render: (r) => (
        <span style={{ fontWeight: 700, color: r.material_to_purchase > 0 ? 'var(--error)' : 'var(--success)' }}>
          {fmtNum(r.material_to_purchase, r.unit_display)}
        </span>
      ),
    },
    {
      key: 'packaging_spec',
      header: 'Quy cách',
      render: (r) => <span style={{ fontSize: 12, color: 'var(--on-surface-muted)' }}>{r.packaging_spec ?? '—'}</span>,
    },
    {
      key: 'price_chain',
      header: 'Giá',
      align: 'right',
      render: (r) => <span style={{ fontSize: 12 }}>{r.price_chain}</span>,
    },
    {
      key: 'lead_time_chain',
      header: 'Lead-time',
      render: (r) => <span style={{ fontSize: 12, color: 'var(--on-surface-muted)' }}>{r.lead_time_chain}</span>,
    },
  ];

  const tableGroups: GroupedTableGroup<DemandByMaterialRow>[] = groups.map((g) => ({
    groupKey: g.ncc_chain,
    groupHeader: (
      <>
        <span>{g.ncc_chain} — {g.ncc_display}</span>
        <span style={{ fontFamily: 'var(--font-body)' }}>
          Tổng cần mua:{' '}
          <strong>{fmtNum(g.subtotal_purchase)}</strong>
        </span>
      </>
    ),
    rows: g.materials,
    groupFooter: (
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: 'var(--font-body)', fontSize: 13 }}>
        <span style={{ fontWeight: 600, color: 'var(--on-surface-variant)' }}>Subtotal</span>
        <span style={{ fontWeight: 700, color: 'var(--error)' }}>{fmtNum(g.subtotal_purchase)}</span>
      </div>
    ),
  }));

  const grandTotalNode = (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: 'var(--font-body)', fontSize: 14 }}>
      <span style={{ fontWeight: 700, color: 'var(--on-surface)' }}>Tổng tất cả NCC</span>
      <span style={{ fontWeight: 700, color: 'var(--error)', fontSize: 15 }}>{fmtNum(grandTotal)}</span>
    </div>
  );

  return (
    <div style={{ overflowX: 'auto' }}>
      <GroupedTable
        columns={columns}
        groups={tableGroups}
        rowKey={(row, groupKey) => `${groupKey}-${row.material_code}`}
        rowStyle={(row) =>
          row.material_to_purchase === 0 ? { background: 'rgba(0,133,69,0.05)' } : undefined
        }
        grandTotal={grandTotalNode}
      />
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function MaterialDemandPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { push } = useToast();

  const planCode = searchParams.get('plan');
  const monthPlanCode = searchParams.get('month_plan');
  const result = resolveResult(planCode, monthPlanCode);
  const sourcePlanCode = planCode ?? monthPlanCode ?? 'PLAN-2026-W15';

  const [activeTab, setActiveTab] = useState<TabId>('by_material');
  const [filterMerchants, setFilterMerchants] = useState<string[]>([]);
  const [filterSkus, setFilterSkus] = useState<string[]>([]);
  const [filterNccs, setFilterNccs] = useState<string[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // ── derive filter option lists ──────────────────────────────────────────────

  const merchantOptions = useMemo(() => {
    if (!result) return [];
    // In real app these come from SKU → merchant mapping; mock uses plan's merchant list
    const merchants = ['AVT', 'Hanoimilk', 'Meadow', 'Nutifood', 'Bellat', 'FD Milk'];
    return merchants.map((m) => ({ value: m, label: m }));
  }, [result]);

  const skuOptions = useMemo(() => {
    const allSkus = [
      { value: 'AVTV66102BUG33', label: 'AVT V66102 B U G33' },
      { value: 'HNMD00402BUG33', label: 'HNM D004 02 B U G33' },
      { value: 'MDBC00301DYG44', label: 'MDB C003 01 D Y G44' },
      { value: 'NTTC00101BUN11', label: 'NTT C001 01 B U N11' },
      { value: 'BLTB00101BUB01', label: 'BLT B001 01 B U B01' },
      { value: 'FDMD00101BUG33', label: 'FDM D001 01 B U G33' },
    ];
    if (filterMerchants.length === 0) return allSkus;
    // Filter by merchant prefix
    const prefixes = filterMerchants.map((m) => m.slice(0, 3).toUpperCase());
    return allSkus.filter((s) => prefixes.some((p) => s.value.startsWith(p)));
  }, [filterMerchants]);

  const nccOptions = useMemo(() => {
    if (!result) return [];
    const chains = new Set(result.tab1_rows.map((r) => r.ncc_chain));
    return Array.from(chains).sort().map((c) => ({ value: c, label: c }));
  }, [result]);

  // ── filtered rows ───────────────────────────────────────────────────────────

  const filteredTab1 = useMemo(() => {
    if (!result) return [];
    let rows = result.tab1_rows;
    if (filterNccs.length > 0) {
      rows = rows.filter((r) => filterNccs.some((n) => r.ncc_chain.includes(n)));
    }
    // SKU/merchant filters would require row-level SKU mapping — for mock, apply NCC filter only
    return rows;
  }, [result, filterNccs, filterMerchants, filterSkus]);

  const filteredTab2Groups = useMemo(() => {
    if (!result) return [];
    if (filterNccs.length === 0) return result.tab2_groups;
    return result.tab2_groups
      .filter((g) => filterNccs.some((n) => g.ncc_chain.includes(n)))
      .map((g) => ({
        ...g,
        subtotal_purchase: g.materials
          .filter((m) => filterNccs.some((n) => m.ncc_chain.includes(n)))
          .reduce((s, m) => s + m.material_to_purchase, 0),
        materials: g.materials.filter((m) => filterNccs.some((n) => m.ncc_chain.includes(n))),
      }));
  }, [result, filterNccs]);

  const hasAnyFilter = filterMerchants.length > 0 || filterSkus.length > 0 || filterNccs.length > 0;

  const handleExport = () => {
    console.log('Export Excel', { tab: activeTab, filters: { filterMerchants, filterSkus, filterNccs } });
    const ts = new Date().toISOString().slice(0, 16).replace('T', '_').replace(':', '');
    push({
      title: `Đã tải file MaterialDemand_${sourcePlanCode}_${activeTab}_${ts}.xlsx`,
      variant: 'success',
    });
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    push({ title: 'Đang tính lại...', variant: 'info' });
    setTimeout(() => {
      setIsRefreshing(false);
      push({ title: 'Đã tính lại xong.', variant: 'success' });
    }, 1000);
  };

  // ── back navigation ─────────────────────────────────────────────────────────

  const backUrl = planCode
    ? `/plans/weeks/${planCode}`
    : monthPlanCode
    ? `/plans/months/${monthPlanCode}`
    : '/plans/weeks';

  // ── empty state: no plan ────────────────────────────────────────────────────

  if (!result) {
    return (
      <div className="flex flex-col gap-6">
        <Breadcrumb items={[{ label: 'Trang chủ', href: '/' }, { label: 'Tính NVL' }]} />
        <StateDisplay
          kind="empty"
          title="Không tìm thấy kế hoạch"
          description="Mở kế hoạch sản xuất Active và nhấn [Tính NVL] để xem nhu cầu."
        />
      </div>
    );
  }

  const tab1IsEmpty = filteredTab1.length === 0;
  const tab2IsEmpty = filteredTab2Groups.length === 0;

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumb
        items={[
          { label: 'Trang chủ', href: '/' },
          { label: 'Tính NVL', href: '/material-demand' },
          { label: sourcePlanCode },
        ]}
      />

      {/* Page header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <h1
            style={{
              fontSize: 28,
              fontWeight: 700,
              fontFamily: 'var(--font-display)',
              color: 'var(--on-surface)',
              margin: 0,
              lineHeight: 1.2,
            }}
          >
            Nhu cầu NVL
          </h1>
          <p style={{ fontSize: 13, color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)', margin: '4px 0 0 0' }}>
            {result.plan_label} · {result.total_sku_count} SKU · {result.total_material_count} NVL
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button variant="secondary" onClick={handleExport}>
            <Download style={{ width: 14, height: 14, marginRight: 6 }} />
            Xuất Excel
          </Button>
          <Button variant="secondary" onClick={handleRefresh} disabled={isRefreshing}>
            <RefreshCw style={{ width: 14, height: 14, marginRight: 6, animation: isRefreshing ? 'spin 1s linear infinite' : undefined }} />
            Làm mới
          </Button>
          <Button variant="secondary" onClick={() => navigate(backUrl)}>
            <ArrowLeft style={{ width: 14, height: 14, marginRight: 6 }} />
            Quay lại KH
          </Button>
        </div>
      </div>

      {/* Warning banners */}
      {result.skipped_skus.length > 0 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
            background: 'var(--status-draft-bg)',
            borderLeft: '3px solid var(--warning)',
            borderRadius: 8,
            padding: '10px 14px',
          }}
        >
          <AlertTriangle style={{ width: 20, height: 20, color: 'var(--warning)', flexShrink: 0, marginTop: 1 }} />
          <div style={{ fontFamily: 'var(--font-body)', fontSize: 13 }}>
            <span style={{ fontWeight: 600, color: 'var(--on-surface)' }}>
              {result.skipped_skus.length} SKU không có BOM Active, đã bỏ qua:
            </span>{' '}
            {result.skipped_skus.map((s, i) => (
              <span key={s.sku_code}>
                {i > 0 && ', '}
                <Link to={`/skus/${s.sku_code}`} style={{ color: 'var(--primary)' }}>
                  {s.sku_display}
                </Link>
              </span>
            ))}
          </div>
        </div>
      )}

      {result.missing_ncc_materials.length > 0 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
            background: 'var(--error-container)',
            borderLeft: '3px solid var(--error)',
            borderRadius: 8,
            padding: '10px 14px',
          }}
        >
          <ShieldAlert style={{ width: 20, height: 20, color: 'var(--error)', flexShrink: 0, marginTop: 1 }} />
          <div style={{ fontFamily: 'var(--font-body)', fontSize: 13 }}>
            <div style={{ fontWeight: 600, color: 'var(--error)', marginBottom: 4 }}>
              {result.missing_ncc_materials.length} NVL cần mua nhưng chưa có NCC (đã loại khỏi bảng):
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2px 12px' }}>
              {result.missing_ncc_materials.map((m) => (
                <Link
                  key={m.material_code}
                  to={`/materials/${m.material_code}`}
                  style={{ color: 'var(--error)', textDecoration: 'underline' }}
                >
                  {m.material_code} — {m.material_name} ({fmtNum(m.material_demand, m.unit_display)} {m.unit_display})
                </Link>
              ))}
            </div>
            <p style={{ fontSize: 12, color: 'var(--on-surface-muted)', margin: '4px 0 0 0' }}>
              Cần gán NCC trước khi đặt mua.
            </p>
          </div>
        </div>
      )}

      {/* Filter toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          flexWrap: 'wrap',
          background: 'var(--surface-container-lowest)',
          borderRadius: 10,
          padding: '12px 16px',
        }}
      >
        <MultiSelect
          label="Thương nhân"
          options={merchantOptions}
          selected={filterMerchants}
          onChange={setFilterMerchants}
          minWidth={200}
        />
        <MultiSelect
          label="SKU"
          options={skuOptions}
          selected={filterSkus}
          onChange={setFilterSkus}
          minWidth={240}
        />
        <MultiSelect
          label="NCC"
          options={nccOptions}
          selected={filterNccs}
          onChange={setFilterNccs}
          minWidth={200}
        />
        {hasAnyFilter && (
          <button
            type="button"
            onClick={() => {
              setFilterMerchants([]);
              setFilterSkus([]);
              setFilterNccs([]);
            }}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--on-surface-muted)',
              fontSize: 13,
              fontFamily: 'var(--font-body)',
              padding: '4px 8px',
              borderRadius: 4,
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            Xoá filter
          </button>
        )}
      </div>

      {/* Tab switcher */}
      <div
        style={{
          display: 'flex',
          borderBottom: '2px solid var(--outline-variant)',
          gap: 0,
        }}
      >
        {(['by_material', 'by_supplier'] as TabId[]).map((tab) => {
          const label = tab === 'by_material' ? 'Gom theo NVL' : 'Gom theo NCC';
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '10px 20px',
                fontSize: 14,
                fontFamily: 'var(--font-body)',
                fontWeight: isActive ? 600 : 400,
                color: isActive ? 'var(--primary)' : 'var(--on-surface-muted)',
                background: 'none',
                border: 'none',
                borderBottom: isActive ? '2px solid var(--primary)' : '2px solid transparent',
                cursor: 'pointer',
                marginBottom: -2,
                transition: 'color 150ms, border-color 150ms',
              }}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      {activeTab === 'by_material' && (
        <div
          style={{
            background: 'var(--surface-container-lowest)',
            borderRadius: 10,
            overflow: 'hidden',
          }}
        >
          {tab1IsEmpty ? (
            <div style={{ padding: 32 }}>
              <StateDisplay
                kind="empty"
                title="Không có NVL nào"
                description="Thay đổi bộ lọc để xem kết quả khác."
              />
            </div>
          ) : (
            <Tab1Table rows={filteredTab1} />
          )}
        </div>
      )}

      {activeTab === 'by_supplier' && (
        <div>
          {tab2IsEmpty ? (
            <div
              style={{
                background: 'var(--surface-container-lowest)',
                borderRadius: 10,
                padding: 32,
              }}
            >
              <StateDisplay
                kind="empty"
                title="Không có NCC nào"
                description="Thay đổi bộ lọc NCC để xem kết quả khác."
              />
            </div>
          ) : (
            <Tab2Table groups={filteredTab2Groups} />
          )}
        </div>
      )}
    </div>
  );
}
