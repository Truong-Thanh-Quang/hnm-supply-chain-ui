import type { ReactNode } from 'react';

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  status?: ReactNode;
  actions?: ReactNode;
}

export function PageHeader({ title, subtitle, status, actions }: PageHeaderProps) {
  return (
    <header className="flex items-start justify-between gap-4 mb-6">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-3">
          <h1
            className="m-0"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'var(--text-headline-md-size)',
              fontWeight: 700,
              color: 'var(--on-surface)',
              letterSpacing: '-0.01em',
              lineHeight: 1.25,
            }}
          >
            {title}
          </h1>
          {status}
        </div>
        {subtitle && (
          <p
            className="m-0"
            style={{
              color: 'var(--on-surface-muted)',
              fontFamily: 'var(--font-body)',
              fontSize: '14px',
              lineHeight: 1.6,
            }}
          >
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2 flex-shrink-0">{actions}</div>}
    </header>
  );
}
