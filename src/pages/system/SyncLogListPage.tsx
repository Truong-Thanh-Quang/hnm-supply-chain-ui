import { useState, useMemo } from 'react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { MOCK_SYNC_LOGS, type SyncDirection, type SyncStatus } from '@/mocks/sync-logs';

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}

const PAGE_SIZE = 50;

export function SyncLogListPage() {
  const [entity, setEntity] = useState('');
  const [direction, setDirection] = useState('');
  const [status, setStatus] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const sorted = useMemo(
    () => [...MOCK_SYNC_LOGS].sort((a, b) => b.created_at.localeCompare(a.created_at)),
    [],
  );

  const filtered = useMemo(() => {
    return sorted.filter((r) => {
      if (entity && r.entity_name !== entity) return false;
      if (direction && r.direction !== direction) return false;
      if (status && r.status !== status) return false;
      if (dateFrom && r.created_at < dateFrom) return false;
      if (dateTo && r.created_at > dateTo + 'T23:59:59Z') return false;
      return true;
    });
  }, [sorted, entity, direction, status, dateFrom, dateTo]);

  const page = filtered.slice(0, PAGE_SIZE);

  const selectStyle: React.CSSProperties = {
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
    minWidth: 120,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Breadcrumb
        items={[
          { label: 'Trang chủ', href: '/' },
          { label: 'Hệ thống', href: '#' },
          { label: 'Nhật ký đồng bộ' },
        ]}
      />

      <h1
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'var(--text-headline-md-size)',
          fontWeight: 700,
          color: 'var(--on-surface)',
          margin: 0,
        }}
      >
        Nhật ký đồng bộ Zoho
      </h1>

      {/* Filter bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
          background: 'var(--surface-container-lowest)',
          borderRadius: 12,
          padding: '14px 20px',
        }}
      >
        <select value={entity} onChange={(e) => setEntity(e.target.value)} style={selectStyle}>
          <option value="">Tất cả Entity</option>
          <option value="Material">Material</option>
          <option value="Merchant">Merchant</option>
          <option value="SKU">SKU</option>
        </select>

        <select value={direction} onChange={(e) => setDirection(e.target.value)} style={selectStyle}>
          <option value="">Tất cả Hướng</option>
          <option value="PUSH">PUSH</option>
          <option value="PULL">PULL</option>
        </select>

        <select value={status} onChange={(e) => setStatus(e.target.value)} style={selectStyle}>
          <option value="">Tất cả Status</option>
          <option value="SUCCESS">SUCCESS</option>
          <option value="FAILED">FAILED</option>
          <option value="SKIP">SKIP</option>
        </select>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--on-surface-muted)' }}>
            Từ
          </span>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            style={selectStyle}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--on-surface-muted)' }}>
            Đến
          </span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            style={selectStyle}
          />
        </div>

        <span
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: 13,
            color: 'var(--on-surface-muted)',
            marginLeft: 'auto',
          }}
        >
          {filtered.length} kết quả
        </span>
      </div>

      {/* Table */}
      <div
        style={{
          background: 'var(--surface-container-lowest)',
          borderRadius: 12,
          overflow: 'auto',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 900 }}>
          <thead>
            <tr style={{ background: 'var(--surface-container-low)' }}>
              {['#', 'Entity', 'Record ID', 'Hướng', 'Status', 'Response', 'Duration', 'Retry', 'Thời gian'].map(
                (h, i) => (
                  <th
                    key={h}
                    style={{
                      padding: '8px 12px',
                      textAlign: i >= 5 ? 'right' : 'left',
                      fontFamily: 'var(--font-body)',
                      fontSize: 12,
                      fontWeight: 500,
                      color: 'var(--on-surface-variant)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {page.map((row, i) => (
              <tr
                key={row.sync_id}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background = 'var(--surface-container-high)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = 'transparent';
                }}
              >
                <td style={tdStyle}>
                  <span style={{ color: 'var(--on-surface-muted)', fontSize: 12 }}>{i + 1}</span>
                </td>
                <td style={tdStyle}>
                  <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.entity_name}</span>
                </td>
                <td style={tdStyle}>
                  <span style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--primary)' }}>
                    {row.record_id}
                  </span>
                </td>
                <td style={tdStyle}>
                  <DirectionBadge direction={row.direction} />
                </td>
                <td style={tdStyle}>
                  <StatusBadge status={row.status} />
                </td>
                <td
                  style={{
                    ...tdStyle,
                    textAlign: 'right',
                    fontFamily: 'monospace',
                    fontSize: 12,
                  }}
                >
                  {row.response_code}
                </td>
                <td
                  style={{
                    ...tdStyle,
                    textAlign: 'right',
                    fontFamily: 'monospace',
                    fontSize: 12,
                    color: row.duration_ms > 5000 ? 'var(--warning)' : 'var(--on-surface)',
                    fontWeight: row.duration_ms > 5000 ? 600 : 400,
                  }}
                >
                  {row.duration_ms.toLocaleString('vi-VN')}ms
                </td>
                <td
                  style={{
                    ...tdStyle,
                    textAlign: 'right',
                    color: row.retry_count > 0 ? 'var(--warning)' : 'var(--on-surface-muted)',
                    fontWeight: row.retry_count > 0 ? 600 : 400,
                  }}
                >
                  {row.retry_count}
                </td>
                <td style={{ ...tdStyle, whiteSpace: 'nowrap' }}>
                  <span style={{ fontSize: 12, color: 'var(--on-surface-muted)' }}>
                    {formatDateTime(row.created_at)}
                  </span>
                </td>
              </tr>
            ))}
            {page.length === 0 && (
              <tr>
                <td
                  colSpan={9}
                  style={{
                    padding: '32px 16px',
                    textAlign: 'center',
                    fontFamily: 'var(--font-body)',
                    fontSize: 14,
                    color: 'var(--on-surface-muted)',
                  }}
                >
                  Không có kết quả
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const tdStyle: React.CSSProperties = {
  padding: '8px 12px',
  fontFamily: 'var(--font-body)',
  fontSize: 13,
  color: 'var(--on-surface)',
};

function DirectionBadge({ direction }: { direction: SyncDirection }) {
  const isPush = direction === 'PUSH';
  return (
    <span
      style={{
        display: 'inline-block',
        background: isPush
          ? 'var(--status-completed-bg)'
          : 'var(--surface-container-high)',
        color: isPush ? 'var(--status-completed-text)' : 'var(--on-surface-muted)',
        fontFamily: 'var(--font-body)',
        fontSize: 11,
        fontWeight: 700,
        padding: '2px 8px',
        borderRadius: 4,
      }}
    >
      {isPush ? '↑ PUSH' : '↓ PULL'}
    </span>
  );
}

function StatusBadge({ status }: { status: SyncStatus }) {
  const styles: Record<SyncStatus, { bg: string; color: string }> = {
    SUCCESS: {
      bg: 'var(--status-active-bg)',
      color: 'var(--status-active-text)',
    },
    FAILED: {
      bg: 'var(--status-deprecated-bg)',
      color: 'var(--status-deprecated-text)',
    },
    SKIP: {
      bg: 'var(--surface-container-high)',
      color: 'var(--on-surface-muted)',
    },
  };
  const s = styles[status] ?? styles.SKIP;
  return (
    <span
      style={{
        display: 'inline-block',
        background: s.bg,
        color: s.color,
        fontFamily: 'var(--font-body)',
        fontSize: 11,
        fontWeight: 700,
        padding: '2px 8px',
        borderRadius: 4,
      }}
    >
      {status}
    </span>
  );
}
