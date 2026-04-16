import type { ReactNode } from 'react';

export interface FormSectionProps {
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}

export function FormSection({ title, description, actions, children }: FormSectionProps) {
  return (
    <section
      className="rounded-xl p-6"
      style={{ background: 'var(--surface-container-lowest)' }}
    >
      {(title || actions) && (
        <div className="flex items-start justify-between mb-4">
          <div>
            {title && (
              <h2
                className="m-0"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'var(--text-headline-sm-size)',
                  fontWeight: 600,
                  color: 'var(--on-surface)',
                  lineHeight: 1.3,
                }}
              >
                {title}
              </h2>
            )}
            {description && (
              <p
                className="m-0 mt-1"
                style={{
                  color: 'var(--on-surface-muted)',
                  fontSize: '13px',
                  lineHeight: 1.6,
                }}
              >
                {description}
              </p>
            )}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}
