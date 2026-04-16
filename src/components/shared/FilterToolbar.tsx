import type { ReactNode } from 'react';
import { Search } from 'lucide-react';

export interface FilterToolbarProps {
  search?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  filters?: ReactNode;
  actions?: ReactNode;
}

export function FilterToolbar({
  search,
  onSearchChange,
  searchPlaceholder = 'Tìm kiếm...',
  filters,
  actions,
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
      {actions && <div className="flex items-center gap-2 ml-auto">{actions}</div>}
    </div>
  );
}
