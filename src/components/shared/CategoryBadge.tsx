import { cn } from '@/lib/utils';

export type CategoryVariant = 'nl_chinh' | 'phu_gia' | 'bao_bi';

const LABELS: Record<CategoryVariant, string> = {
  nl_chinh: 'NL chính',
  phu_gia: 'Phụ gia',
  bao_bi: 'Bao bì',
};

const TOKEN_KEY: Record<CategoryVariant, string> = {
  nl_chinh: 'nl-chinh',
  phu_gia: 'phu-gia',
  bao_bi: 'bao-bi',
};

export interface CategoryBadgeProps {
  variant: CategoryVariant;
  label?: string;
  className?: string;
}

export function CategoryBadge({ variant, label, className }: CategoryBadgeProps) {
  const token = TOKEN_KEY[variant];
  return (
    <span
      className={cn('inline-flex items-center px-2 py-0.5 rounded text-xs font-medium', className)}
      style={{
        background: `var(--cat-${token}-bg)`,
        color: `var(--cat-${token}-text)`,
        fontFamily: 'var(--font-body)',
      }}
    >
      {label ?? LABELS[variant]}
    </span>
  );
}
