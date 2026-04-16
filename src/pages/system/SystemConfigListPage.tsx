import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { useToast } from '@/components/shared/ToastStack';
import { MOCK_SYSTEM_CONFIG, type SystemConfigDto } from '@/mocks/system-config';

export function SystemConfigListPage() {
  const { push } = useToast();
  const [rows, setRows] = useState<(SystemConfigDto & { _dirty: boolean })[]>(
    MOCK_SYSTEM_CONFIG.map((c) => ({ ...c, _dirty: false })),
  );

  function handleChange(key: string, newVal: string) {
    setRows((prev) =>
      prev.map((r) => (r.key === key ? { ...r, value: newVal, _dirty: true } : r)),
    );
  }

  function handleSave(key: string) {
    const row = rows.find((r) => r.key === key);
    if (!row) return;
    console.log('Save config', key, row.value);
    setRows((prev) =>
      prev.map((r) => (r.key === key ? { ...r, _dirty: false } : r)),
    );
    push({ title: `Đã cập nhật ${key}`, variant: 'success' });
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Breadcrumb
        items={[
          { label: 'Trang chủ', href: '/' },
          { label: 'Hệ thống', href: '#' },
          { label: 'Cấu hình' },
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
        Cấu hình hệ thống
      </h1>

      {/* Warning banner */}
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
        <AlertTriangle
          size={16}
          style={{ color: 'var(--warning)', flexShrink: 0, marginTop: 1 }}
        />
        <span
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: 13,
            color: 'var(--warning)',
            lineHeight: 1.6,
          }}
        >
          Thay đổi cấu hình có thể ảnh hưởng hoạt động hệ thống. Cần xác nhận trước khi lưu.
        </span>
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
              {['Tham số', 'Giá trị', 'Mô tả', 'Thao tác'].map((h, i) => (
                <th
                  key={h}
                  style={{
                    padding: '10px 16px',
                    textAlign: 'left',
                    fontFamily: 'var(--font-body)',
                    fontSize: 13,
                    fontWeight: 500,
                    color: 'var(--on-surface-variant)',
                    width: i === 3 ? 120 : undefined,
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
                key={row.key}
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
                    padding: '10px 16px',
                    fontFamily: 'monospace',
                    fontSize: 13,
                    color: 'var(--on-surface)',
                  }}
                >
                  {row.key}
                </td>
                <td style={{ padding: '10px 16px' }}>
                  {row.editable ? (
                    <input
                      type="text"
                      value={row.value}
                      onChange={(e) => handleChange(row.key, e.target.value)}
                      style={{
                        fontFamily: 'var(--font-body)',
                        fontSize: 14,
                        background: 'var(--surface-container-highest)',
                        border: 'none',
                        borderBottom: `2px solid ${row._dirty ? 'var(--primary)' : 'var(--outline-variant)'}`,
                        borderRadius: '4px 4px 0 0',
                        padding: '4px 8px',
                        color: 'var(--on-surface)',
                        outline: 'none',
                        width: '100%',
                        maxWidth: 240,
                        paddingBottom: row._dirty ? '3px' : '4px',
                      }}
                    />
                  ) : (
                    <span
                      style={{
                        fontFamily: 'var(--font-body)',
                        fontSize: 14,
                        background: 'var(--surface-container)',
                        borderRadius: 4,
                        padding: '4px 8px',
                        color: 'var(--on-surface-muted)',
                        opacity: 0.6,
                        display: 'inline-block',
                      }}
                    >
                      {row.value}
                    </span>
                  )}
                </td>
                <td
                  style={{
                    padding: '10px 16px',
                    fontFamily: 'var(--font-body)',
                    fontSize: 13,
                    color: 'var(--on-surface-muted)',
                    lineHeight: 1.6,
                    maxWidth: 320,
                  }}
                >
                  {row.description}
                </td>
                <td style={{ padding: '10px 16px' }}>
                  {row.editable && row._dirty && (
                    <button
                      onClick={() => handleSave(row.key)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--primary)',
                        fontFamily: 'var(--font-body)',
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: 'pointer',
                        padding: '4px 8px',
                        borderRadius: 6,
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLElement).style.background =
                          'var(--primary-container)';
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLElement).style.background = 'none';
                      }}
                    >
                      Lưu
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
