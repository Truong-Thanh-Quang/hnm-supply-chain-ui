import { useNavigate } from 'react-router-dom';
import { Package, Layers, Beaker, FileCheck } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { MOCK_DASHBOARD } from '@/mocks/dashboard';
import { ROUTES } from '@/lib/routes';

const maxSkuCount = Math.max(...MOCK_DASHBOARD.sku_by_merchant.map((r) => r.count));
const totalMaterials =
  MOCK_DASHBOARD.material_by_category.reduce((s, r) => s + r.count, 0);

const CATEGORY_COLORS: Record<string, string> = {
  NL_Chinh: 'var(--cat-nl-chinh-accent)',
  Phu_Gia: 'var(--cat-phu-gia-accent)',
  Bao_Bi: 'var(--cat-bao-bi-accent)',
};

export function DashboardPage() {
  const navigate = useNavigate();
  const { metrics } = MOCK_DASHBOARD;
  const now = new Date().toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Breadcrumb
        items={[{ label: 'Trang chủ', href: '/' }, { label: 'Tổng quan' }]}
      />

      <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'var(--text-headline-md-size)',
            fontWeight: 700,
            color: 'var(--on-surface)',
            margin: 0,
          }}
        >
          Tổng quan hệ thống
        </h1>
        <span
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: 13,
            color: 'var(--on-surface-muted)',
          }}
        >
          Cập nhật: {now}
        </span>
      </div>

      {/* Row 1 — Metric cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        <MetricCard
          icon={<Package size={20} />}
          label="SKU hoạt động"
          value={metrics.active_skus.toLocaleString('vi-VN')}
          subtitle={`/ ${metrics.total_skus.toLocaleString('vi-VN')} tổng`}
        />
        <MetricCard
          icon={<Layers size={20} />}
          label="NVL"
          value={metrics.total_materials.toLocaleString('vi-VN')}
          badge={`${metrics.low_stock_count} dưới tồn an toàn`}
        />
        <MetricCard
          icon={<Beaker size={20} />}
          label="Công thức Active"
          value={metrics.active_formulas.toLocaleString('vi-VN')}
        />
        <MetricCard
          icon={<FileCheck size={20} />}
          label="BOM Active"
          value={metrics.active_boms.toLocaleString('vi-VN')}
          subtitle={`/ ${metrics.total_skus.toLocaleString('vi-VN')} SKU`}
        />
      </div>

      {/* Row 2 — Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Bar chart — SKU by Merchant */}
        <div
          style={{
            background: 'var(--surface-container-lowest)',
            borderRadius: 12,
            padding: 20,
          }}
        >
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 16,
              fontWeight: 600,
              color: 'var(--on-surface)',
              margin: '0 0 20px 0',
            }}
          >
            SKU theo Thương nhân
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {MOCK_DASHBOARD.sku_by_merchant.map((row) => (
              <div key={row.merchant} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 64,
                    fontFamily: 'var(--font-body)',
                    fontSize: 13,
                    color: 'var(--on-surface-variant)',
                    textAlign: 'right',
                    flexShrink: 0,
                  }}
                >
                  {row.merchant}
                </div>
                <div
                  style={{
                    flex: 1,
                    height: 24,
                    background: 'var(--surface-container-low)',
                    borderRadius: 4,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${(row.count / maxSkuCount) * 100}%`,
                      background: 'linear-gradient(90deg, var(--primary), var(--primary-container))',
                      borderRadius: 4,
                      transition: 'width 0.4s ease',
                    }}
                  />
                </div>
                <div
                  style={{
                    width: 36,
                    fontFamily: 'var(--font-body)',
                    fontSize: 13,
                    fontWeight: 600,
                    color: 'var(--on-surface)',
                    textAlign: 'right',
                    flexShrink: 0,
                  }}
                >
                  {row.count}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Donut placeholder — NVL by category */}
        <div
          style={{
            background: 'var(--surface-container-lowest)',
            borderRadius: 12,
            padding: 20,
          }}
        >
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 16,
              fontWeight: 600,
              color: 'var(--on-surface)',
              margin: '0 0 20px 0',
            }}
          >
            NVL theo Nhóm
          </h2>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 32,
            }}
          >
            {/* CSS donut */}
            <div style={{ position: 'relative', width: 120, height: 120, flexShrink: 0 }}>
              <svg width={120} height={120} viewBox="0 0 120 120">
                {(() => {
                  let offset = -90;
                  return MOCK_DASHBOARD.material_by_category.map((cat) => {
                    const pct = (cat.count / totalMaterials) * 100;
                    const dash = (pct / 100) * 283; // 2π × 45 ≈ 283
                    const el = (
                      <circle
                        key={cat.category}
                        cx="60"
                        cy="60"
                        r="45"
                        fill="none"
                        stroke={CATEGORY_COLORS[cat.category]}
                        strokeWidth="24"
                        strokeDasharray={`${dash} ${283 - dash}`}
                        strokeDashoffset={-(offset * 283) / 360}
                        transform={`rotate(${offset} 60 60)`}
                      />
                    );
                    offset += (pct / 100) * 360;
                    return el;
                  });
                })()}
                <circle cx="60" cy="60" r="33" fill="var(--surface-container-lowest)" />
                <text
                  x="60"
                  y="58"
                  textAnchor="middle"
                  fontFamily="var(--font-display)"
                  fontSize="18"
                  fontWeight="700"
                  fill="var(--on-surface)"
                >
                  {totalMaterials}
                </text>
                <text
                  x="60"
                  y="72"
                  textAnchor="middle"
                  fontFamily="var(--font-body)"
                  fontSize="9"
                  fill="var(--on-surface-muted)"
                >
                  NVL
                </text>
              </svg>
            </div>

            {/* Legend */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {MOCK_DASHBOARD.material_by_category.map((cat) => (
                <div key={cat.category} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: 2,
                      background: CATEGORY_COLORS[cat.category],
                      flexShrink: 0,
                    }}
                  />
                  <span
                    style={{
                      fontFamily: 'var(--font-body)',
                      fontSize: 13,
                      color: 'var(--on-surface-variant)',
                    }}
                  >
                    {cat.label}
                  </span>
                  <span
                    style={{
                      fontFamily: 'var(--font-body)',
                      fontSize: 13,
                      fontWeight: 600,
                      color: 'var(--on-surface)',
                    }}
                  >
                    {cat.count}
                  </span>
                  <span
                    style={{
                      fontFamily: 'var(--font-body)',
                      fontSize: 11,
                      color: 'var(--on-surface-muted)',
                    }}
                  >
                    ({Math.round((cat.count / totalMaterials) * 100)}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 3 — Low stock table */}
      <div
        style={{
          background: 'var(--surface-container-low)',
          borderRadius: 12,
          padding: 24,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            marginBottom: 16,
          }}
        >
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 16,
              fontWeight: 600,
              color: 'var(--on-surface)',
              margin: 0,
            }}
          >
            NVL dưới tồn an toàn
          </h2>
          <span
            style={{
              background: 'var(--status-deprecated-bg)',
              color: 'var(--error)',
              fontFamily: 'var(--font-body)',
              fontSize: 11,
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: 12,
            }}
          >
            {metrics.low_stock_count}
          </span>
        </div>

        <div
          style={{
            background: 'var(--surface-container-lowest)',
            borderRadius: 8,
            overflow: 'hidden',
          }}
        >
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--surface-container-low)' }}>
                {['Mã NVL', 'Tên', 'Tồn hiện tại', 'Tồn an toàn', 'Thiếu'].map((h) => (
                  <th
                    key={h}
                    style={{
                      padding: '8px 16px',
                      textAlign: 'left',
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
              {MOCK_DASHBOARD.low_stock_materials.map((row) => (
                <tr
                  key={row.material_code}
                  style={{ cursor: 'pointer' }}
                  onClick={() => navigate(ROUTES.materialDetail.replace(':code', row.material_code))}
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
                      fontFamily: 'monospace',
                      fontSize: 13,
                      color: 'var(--primary)',
                    }}
                  >
                    {row.material_code}
                  </td>
                  <td
                    style={{
                      padding: '8px 16px',
                      fontFamily: 'var(--font-body)',
                      fontSize: 13,
                      color: 'var(--on-surface)',
                    }}
                  >
                    {row.material_name}
                  </td>
                  <td
                    style={{
                      padding: '8px 16px',
                      fontFamily: 'var(--font-body)',
                      fontSize: 13,
                      color: 'var(--on-surface)',
                    }}
                  >
                    {row.current.toLocaleString('vi-VN')}
                  </td>
                  <td
                    style={{
                      padding: '8px 16px',
                      fontFamily: 'var(--font-body)',
                      fontSize: 13,
                      color: 'var(--on-surface)',
                    }}
                  >
                    {row.safety.toLocaleString('vi-VN')}
                  </td>
                  <td
                    style={{
                      padding: '8px 16px',
                      fontFamily: 'var(--font-body)',
                      fontSize: 13,
                      fontWeight: 700,
                      color: 'var(--error)',
                    }}
                  >
                    {row.gap.toLocaleString('vi-VN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function MetricCard({
  icon,
  label,
  value,
  subtitle,
  badge,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  subtitle?: string;
  badge?: string;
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
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          color: 'var(--primary)',
          marginBottom: 12,
        }}
      >
        {icon}
        <span
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: 11,
            fontWeight: 700,
            color: 'var(--on-surface-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
          }}
        >
          {label}
        </span>
      </div>
      <div
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 36,
          fontWeight: 700,
          color: 'var(--on-surface)',
          lineHeight: 1,
          marginBottom: 6,
        }}
      >
        {value}
      </div>
      {subtitle && (
        <div
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: 13,
            color: 'var(--on-surface-muted)',
          }}
        >
          {subtitle}
        </div>
      )}
      {badge && (
        <span
          style={{
            display: 'inline-block',
            background: 'var(--status-deprecated-bg)',
            color: 'var(--error)',
            fontFamily: 'var(--font-body)',
            fontSize: 11,
            borderRadius: 4,
            padding: '2px 8px',
          }}
        >
          {badge}
        </span>
      )}
    </div>
  );
}
