import { useState, useMemo } from 'react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { MOCK_AUDIT_TRAILS, type AuditAction, type AuditSource } from '@/mocks/audit';

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}

const ACTION_STYLES: Record<
  AuditAction,
  { bg: string; color: string; label: string }
> = {
  Create: {
    bg: 'var(--status-active-bg)',
    color: 'var(--status-active-text)',
    label: 'Tạo mới',
  },
  Update: {
    bg: 'var(--status-completed-bg)',
    color: 'var(--status-completed-text)',
    label: 'Cập nhật',
  },
  Delete: {
    bg: 'var(--status-deprecated-bg)',
    color: 'var(--status-deprecated-text)',
    label: 'Xoá',
  },
};

const ENTITY_OPTIONS = [
  '', 'Material', 'ProductionPlanWeek', 'ProductionPlanMonth', 'SKU', 'Formula',
  'BOM', 'Supplier', 'Merchant', 'UoM', 'Volume', 'ProductLine', 'StockSnapshot',
  'SyncLog', 'AuditTrail', 'SystemConfig',
];

const PAGE_SIZE = 50;

export function AuditTrailListPage() {
  const [entity, setEntity] = useState('');
  const [action, setAction] = useState('');
  const [source, setSource] = useState('');
  const [email, setEmail] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const sorted = useMemo(
    () => [...MOCK_AUDIT_TRAILS].sort((a, b) => b.changed_at.localeCompare(a.changed_at)),
    [],
  );

  const filtered = useMemo(() => {
    return sorted.filter((r) => {
      if (entity && r.entity_name !== entity) return false;
      if (action && r.action !== action) return false;
      if (source && r.source !== source) return false;
      if (email && !r.changed_by.toLowerCase().includes(email.toLowerCase())) return false;
      if (dateFrom && r.changed_at < dateFrom) return false;
      if (dateTo && r.changed_at > dateTo + 'T23:59:59Z') return false;
      return true;
    });
  }, [sorted, entity, action, source, email, dateFrom, dateTo]);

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
          { label: 'Nhật ký thay đổi' },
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
        Nhật ký thay đổi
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
          {ENTITY_OPTIONS.filter(Boolean).map((e) => (
            <option key={e} value={e}>{e}</option>
          ))}
        </select>

        <select value={action} onChange={(e) => setAction(e.target.value)} style={selectStyle}>
          <option value="">Tất cả Action</option>
          <option value="Create">Create</option>
          <option value="Update">Update</option>
          <option value="Delete">Delete</option>
        </select>

        <select value={source} onChange={(e) => setSource(e.target.value)} style={selectStyle}>
          <option value="">Tất cả Nguồn</option>
          <option value="USER">USER</option>
          <option value="SYSTEM">SYSTEM</option>
        </select>

        <input
          type="text"
          placeholder="Người thực hiện (email)..."
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{
            ...selectStyle,
            minWidth: 200,
          }}
        />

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
              {['#', 'Entity', 'Record ID', 'Action', 'Trường', 'Giá trị cũ', 'Giá trị mới', 'Người', 'Thời gian', 'Nguồn'].map(
                (h) => (
                  <th
                    key={h}
                    style={{
                      padding: '8px 12px',
                      textAlign: 'left',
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
            {page.map((row, i) => {
              const actionStyle = ACTION_STYLES[row.action];
              return (
                <tr
                  key={row.audit_id}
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
                    <span
                      style={{
                        fontFamily: 'monospace',
                        fontSize: 12,
                        color: 'var(--primary)',
                      }}
                    >
                      {row.record_id}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    <span
                      style={{
                        display: 'inline-block',
                        background: actionStyle.bg,
                        color: actionStyle.color,
                        fontFamily: 'var(--font-body)',
                        fontSize: 11,
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: 4,
                      }}
                    >
                      {actionStyle.label}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    <span style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--on-surface-variant)' }}>
                      {row.field_name ?? '—'}
                    </span>
                  </td>
                  <td
                    style={{
                      ...tdStyle,
                      maxWidth: 180,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                    title={row.old_value ?? ''}
                  >
                    <span style={{ color: 'var(--on-surface-muted)', fontSize: 12 }}>
                      {row.old_value ?? '—'}
                    </span>
                  </td>
                  <td
                    style={{
                      ...tdStyle,
                      maxWidth: 180,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                    title={row.new_value ?? ''}
                  >
                    <span style={{ fontSize: 12 }}>{row.new_value ?? '—'}</span>
                  </td>
                  <td style={tdStyle}>
                    <span style={{ fontSize: 12, color: 'var(--on-surface-variant)' }}>
                      {row.changed_by}
                    </span>
                  </td>
                  <td style={{ ...tdStyle, whiteSpace: 'nowrap' }}>
                    <span style={{ fontSize: 12, color: 'var(--on-surface-muted)' }}>
                      {formatDateTime(row.changed_at)}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    <SourceBadge source={row.source} />
                  </td>
                </tr>
              );
            })}
            {page.length === 0 && (
              <tr>
                <td
                  colSpan={10}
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

      {filtered.length > PAGE_SIZE && (
        <div
          style={{
            textAlign: 'center',
            fontFamily: 'var(--font-body)',
            fontSize: 13,
            color: 'var(--on-surface-muted)',
          }}
        >
          Hiển thị {page.length} / {filtered.length} kết quả (tối đa {PAGE_SIZE}/trang)
        </div>
      )}
    </div>
  );
}

const tdStyle: React.CSSProperties = {
  padding: '8px 12px',
  fontFamily: 'var(--font-body)',
  fontSize: 13,
  color: 'var(--on-surface)',
};

function SourceBadge({ source }: { source: AuditSource }) {
  return (
    <span
      style={{
        display: 'inline-block',
        background: 'var(--surface-container-high)',
        color: 'var(--on-surface-muted)',
        fontFamily: 'var(--font-body)',
        fontSize: 11,
        fontWeight: 600,
        padding: '2px 6px',
        borderRadius: 4,
        letterSpacing: '0.02em',
      }}
    >
      {source}
    </span>
  );
}
