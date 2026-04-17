import type { ReactNode } from 'react';
import { Search } from 'lucide-react';

export interface FilterToolbarProps {
  search?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  filters?: ReactNode;
  actions?: ReactNode;
  onClearFilters?: () => void;
  clearFiltersLabel?: string;
}

export function FilterToolbar({
  search,
  onSearchChange,
  searchPlaceholder = 'Tìm kiếm...',
  filters,
  actions,
  onClearFilters,
  clearFiltersLabel = 'Xoá filter',
}: FilterToolbarProps) {
  return (
    <div
      className="flex flex-wrap items-center gap-3 px-4 py-3 rounded-xl mb-4"
      style={{ background: 'var(--surface-container-lowest)' }}
    >
      {onSearchChange !== undefined && (
        <div className="relative flex-1 min-w-[240px] max-w-[360px]">
          <Search
            className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4"
            style={{ color: 'var(--on-surface-muted)' }}
            aria-hidden
          />
          <input
            value={search ?? ''}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full h-9 pl-8 pr-3 text-sm outline-none rounded-lg"
            style={{
              background: 'var(--surface-container-highest)',
              color: 'var(--on-surface)',
              fontFamily: 'var(--font-body)',
            }}
          />
        </div>
      )}
      {filters && <div className="flex items-center gap-2 flex-wrap">{filters}</div>}
      {(actions || onClearFilters) && (
        <div className="flex items-center gap-2 ml-auto">
          {actions}
          {onClearFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="text-sm transition-colors px-2 py-1 rounded"
              style={{
                color: 'var(--primary)',
                fontFamily: 'var(--font-body)',
                background: 'transparent',
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = 'var(--surface-container-high)')
              }
              onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
            >
              {clearFiltersLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
