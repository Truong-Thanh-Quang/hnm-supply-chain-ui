// GroupedTable — table with group header/footer rows interspersed with data rows
// Used by MaterialDemandPage Tab 2 (Gom theo NCC)

import type { ReactNode, CSSProperties } from 'react';

export interface GroupedTableColumn<T> {
  key: string;
  header: ReactNode;
  width?: number | string;
  align?: 'left' | 'right' | 'center';
  render?: (row: T, index: number) => ReactNode;
}

export interface GroupedTableGroup<T> {
  groupKey: string;
  groupHeader: ReactNode;     // rendered as a full-width header row
  rows: T[];
  groupFooter?: ReactNode;    // rendered as a full-width footer row
}

export interface GroupedTableProps<T> {
  columns: GroupedTableColumn<T>[];
  groups: GroupedTableGroup<T>[];
  rowKey: (row: T, groupKey: string) => string | number;
  rowStyle?: (row: T) => CSSProperties | undefined;
  grandTotal?: ReactNode;     // appended after all groups
}

export function GroupedTable<T>({
  columns,
  groups,
  rowKey,
  rowStyle,
  grandTotal,
}: GroupedTableProps<T>) {
  const colCount = columns.length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {groups.map((group) => (
        <div
          key={group.groupKey}
          style={{
            borderRadius: 10,
            overflow: 'hidden',
            background: 'var(--surface-container-lowest)',
          }}
        >
          {/* Group header */}
          <div
            style={{
              background: 'var(--primary-container)',
              color: 'var(--on-primary-container)',
              fontFamily: 'var(--font-body)',
              fontSize: 13,
              fontWeight: 600,
              padding: '10px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            {group.groupHeader}
          </div>

          {/* Column headers */}
          <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-body)', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--outline-variant)' }}>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    style={{
                      padding: '7px 10px',
                      textAlign: col.align ?? 'left',
                      color: 'var(--on-surface-variant)',
                      fontWeight: 500,
                      fontSize: 12,
                      width: col.width,
                      background: 'var(--surface-container-low)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {group.rows.map((row, idx) => {
                const rStyle = rowStyle?.(row);
                return (
                  <tr
                    key={rowKey(row, group.groupKey)}
                    style={rStyle}
                    onMouseEnter={(e) => {
                      if (!rStyle?.background) e.currentTarget.style.background = 'var(--surface-container-high)';
                    }}
                    onMouseLeave={(e) => {
                      if (!rStyle?.background) e.currentTarget.style.background = '';
                    }}
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        style={{
                          padding: '8px 10px',
                          textAlign: col.align ?? 'left',
                          borderBottom: idx < group.rows.length - 1 ? '1px solid var(--outline-variant)' : undefined,
                          verticalAlign: 'middle',
                        }}
                      >
                        {col.render
                          ? col.render(row, idx)
                          : (row as Record<string, unknown>)[col.key] as ReactNode}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
            {group.groupFooter && (
              <tfoot>
                <tr style={{ borderTop: '1px solid var(--outline-variant)', background: 'var(--surface-container-low)' }}>
                  <td colSpan={colCount} style={{ padding: '8px 16px' }}>
                    {group.groupFooter}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      ))}

      {/* Grand total */}
      {grandTotal && (
        <div
          style={{
            background: 'var(--surface-container)',
            borderRadius: 8,
            padding: '12px 16px',
            fontFamily: 'var(--font-body)',
            fontSize: 13,
            fontWeight: 700,
          }}
        >
          {grandTotal}
        </div>
      )}
    </div>
  );
}
