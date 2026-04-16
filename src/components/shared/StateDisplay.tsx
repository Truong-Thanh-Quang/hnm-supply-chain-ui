import type { ReactNode } from 'react';
import { Inbox, AlertTriangle, Loader2 } from 'lucide-react';

export type StateKind = 'empty' | 'loading' | 'error';

export interface StateDisplayProps {
  kind: StateKind;
  title?: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
}

const DEFAULTS: Record<StateKind, { title: string; description: string; Icon: React.ElementType }> = {
  empty: {
    title: 'Chưa có dữ liệu',
    description: 'Thử thêm bản ghi mới hoặc điều chỉnh bộ lọc.',
    Icon: Inbox,
  },
  loading: {
    title: 'Đang tải...',
    description: 'Vui lòng chờ trong giây lát.',
    Icon: Loader2,
  },
  error: {
    title: 'Đã xảy ra lỗi',
    description: 'Không thể tải dữ liệu. Vui lòng thử lại.',
    Icon: AlertTriangle,
  },
};

export function StateDisplay({ kind, title, description, action, icon }: StateDisplayProps) {
  const d = DEFAULTS[kind];
  const Icon = d.Icon;
  const iconColor =
    kind === 'error' ? 'var(--error)' : kind === 'empty' ? 'var(--on-surface-muted)' : 'var(--primary)';
  return (
    <div
      className="flex flex-col items-center justify-center text-center px-6 py-12 rounded-xl gap-3"
      style={{ background: 'var(--surface-container-lowest)' }}
    >
      <div
        className="flex items-center justify-center w-10 h-10 rounded-full"
        style={{ background: 'var(--surface-container)' }}
      >
        {icon ?? (
          <Icon
            className={kind === 'loading' ? 'animate-spin' : ''}
            style={{ width: 20, height: 20, color: iconColor }}
            aria-hidden
          />
        )}
      </div>
      <h3
        className="m-0 text-base font-semibold"
        style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-display)' }}
      >
        {title ?? d.title}
      </h3>
      <p
        className="m-0 text-sm max-w-sm"
        style={{ color: 'var(--on-surface-muted)', lineHeight: 1.6 }}
      >
        {description ?? d.description}
      </p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
