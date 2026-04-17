import { cn } from '@/lib/utils';

export interface CodeBadgeProps {
  code: string;
  className?: string;
}

export function CodeBadge({ code, className }: CodeBadgeProps) {
  return (
    <span
      className={cn('inline-flex items-center px-2 py-0.5 rounded', className)}
      style={{
        background: 'var(--surface-container-highest)',
        color: 'var(--on-surface-variant)',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
        fontSize: '12px',
        fontWeight: 500,
        letterSpacing: '0.02em',
      }}
    >
      {code}
    </span>
  );
}
