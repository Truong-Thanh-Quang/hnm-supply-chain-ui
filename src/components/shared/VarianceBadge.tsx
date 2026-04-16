// VarianceBadge — color-coded inline badge for % variance display

interface VarianceBadgeProps {
  value: number | null;
  className?: string;
}

export function VarianceBadge({ value, className }: VarianceBadgeProps) {
  if (value === null) {
    return (
      <span
        className={className}
        style={{
          color: 'var(--on-surface-muted)',
          fontFamily: 'var(--font-body)',
          fontSize: 13,
          fontWeight: 500,
        }}
      >
        N/A
      </span>
    );
  }

  const abs = Math.abs(value);
  let color: string;
  if (abs <= 5) {
    color = 'var(--success)';
  } else if (abs <= 15) {
    color = 'var(--warning)';
  } else {
    color = 'var(--error)';
  }

  const sign = value > 0 ? '+' : '';
  const formatted = value.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  return (
    <span
      className={className}
      style={{
        color,
        fontFamily: 'var(--font-body)',
        fontSize: 13,
        fontWeight: 600,
      }}
    >
      {sign}{formatted}%
    </span>
  );
}
