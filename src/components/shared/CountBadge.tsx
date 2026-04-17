import { cn } from '@/lib/utils';

type Tone = 'primary' | 'neutral';

export interface CountBadgeProps {
  count: number;
  unit?: string;
  tone?: Tone;
  className?: string;
  zeroMuted?: boolean;
}

export function CountBadge({
  count,
  unit,
  tone = 'primary',
  className,
  zeroMuted = true,
}: CountBadgeProps) {
  const isZero = count === 0 && zeroMuted;
  const palette =
    isZero || tone === 'neutral'
      ? {
          background: 'transparent',
          color: 'var(--on-surface-muted)',
        }
      : {
          background: 'var(--primary-container)',
          color: 'var(--on-primary-container)',
        };

  return (
    <span
      className={cn('inline-flex items-center px-2 py-0.5 rounded-full', className)}
      style={{
        ...palette,
        fontFamily: 'var(--font-body)',
        fontSize: '12px',
        fontWeight: 500,
      }}
    >
      {count.toLocaleString('vi-VN')}
      {unit ? <span className="ml-1">{unit}</span> : null}
    </span>
  );
}
