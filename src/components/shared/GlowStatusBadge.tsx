import { cn } from '@/lib/utils';

export type StatusVariant =
  | 'active'
  | 'inactive'
  | 'draft'
  | 'deprecated'
  | 'closed'
  | 'completed'
  | 'cancelled'
  | 'discontinued';

const LABELS: Record<StatusVariant, string> = {
  active: 'Hoạt động',
  inactive: 'Ngừng HĐ',
  draft: 'Nháp',
  deprecated: 'Ngừng dùng',
  closed: 'Đã đóng',
  completed: 'Hoàn thành',
  cancelled: 'Đã huỷ',
  discontinued: 'Ngừng SX',
};

export interface GlowStatusBadgeProps {
  variant: StatusVariant;
  label?: string;
  className?: string;
}

export function GlowStatusBadge({ variant, label, className }: GlowStatusBadgeProps) {
  return (
    <span
      className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full', className)}
      style={{
        background: `var(--status-${variant}-bg)`,
        color: `var(--status-${variant}-text)`,
      }}
    >
      <span
        className="w-1 h-1 rounded-full flex-shrink-0"
        style={{ background: `var(--status-${variant}-dot)` }}
      />
      <span
        className="text-[11px] font-bold uppercase"
        style={{ letterSpacing: '0.04em', fontFamily: 'var(--font-body)' }}
      >
        {label ?? LABELS[variant]}
      </span>
    </span>
  );
}
