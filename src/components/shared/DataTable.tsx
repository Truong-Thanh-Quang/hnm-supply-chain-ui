import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface DataTableColumn<T> {
  key: string;
  header: ReactNode;
  render?: (row: T, index: number) => ReactNode;
  width?: number | string;
  align?: 'left' | 'right' | 'center';
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  onRowClick?: (row: T) => void;
  /** Per-row inline styles. Background is managed — provide it here for conditional row colouring. */
  rowStyle?: (row: T, index: number) => CSSProperties | undefined;
  empty?: ReactNode;
  className?: string;
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  onRowClick,
  rowStyle,
  empty,
  className,
}: DataTableProps<T>) {
  return (
    <div
      className={cn('rounded-xl overflow-hidden', className)}
      style={{ background: 'var(--surface-container-lowest)' }}
    >
      <table className="w-full border-collapse">
        <thead>
          <tr>
            {columns.map((c) => (
              <th
                key={c.key}
                className="px-4 py-2 text-sm font-medium"
                style={{
                  color: 'var(--on-surface-variant)',
                  textAlign: c.align ?? 'left',
                  width: c.width,
                  fontFamily: 'var(--font-body)',
                }}
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-10">
                {empty ?? (
                  <div
                    className="text-center text-sm"
                    style={{ color: 'var(--on-surface-muted)' }}
                  >
                    Không có dữ liệu
                  </div>
                )}
              </td>
            </tr>
          ) : (
            rows.map((r, i) => {
              const baseStyle = rowStyle?.(r, i);
              const baseBg = (baseStyle?.background as string) ?? 'transparent';
              return (
                <tr
                  key={rowKey(r)}
                  onClick={onRowClick ? () => onRowClick(r) : undefined}
                  className={cn(
                    'transition-colors',
                    onRowClick && 'cursor-pointer'
                  )}
                  style={{ ...baseStyle, background: baseBg }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'var(--surface-container-high)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = baseBg;
                  }}
                >
                  {columns.map((c) => (
                    <td
                      key={c.key}
                      className="px-4 py-2 text-sm"
                      style={{
                        textAlign: c.align ?? 'left',
                        color: 'var(--on-surface)',
                        fontFamily: 'var(--font-body)',
                        lineHeight: 1.6,
                      }}
                    >
                      {c.render ? c.render(r, i) : (r as unknown as Record<string, ReactNode>)[c.key]}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
