import { Info } from 'lucide-react';
import { formatDateTime, formatNumber } from '@/lib/utils';

export type StockState = 'fresh' | 'stale' | 'never-synced' | 'error';

export interface StockSnapshot {
  /** Tồn tại HNM */
  onHand: number | null;
  /** Đang về */
  inTransit: number | null;
  /** Tồn tại NCC (tham khảo) */
  atSupplier: number | null;
  safetyStock: number;
  uom: string;
  syncedAt: string | null;
  state: StockState;
}

export interface StockCardsProps {
  data: StockSnapshot;
}

function fmt(v: number | null, locale = 'vi-VN'): string {
  if (v === null) return '—';
  return v.toLocaleString(locale);
}

interface CardProps {
  label: string;
  value: string;
  unit: string;
  nullish?: boolean;
}

function Card({ label, value, unit, nullish }: CardProps) {
  return (
    <div
      className="flex flex-col gap-2 rounded-lg p-4"
      style={{ background: 'var(--surface-container-low)' }}
    >
      <span
        className="uppercase font-bold"
        style={{
          fontSize: 11,
          letterSpacing: '0.04em',
          color: 'var(--on-surface-muted)',
          fontFamily: 'var(--font-body)',
        }}
      >
        {label}
      </span>
      <span
        className="font-bold"
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 32,
          color: nullish ? 'var(--on-surface-subtle)' : 'var(--on-surface)',
          lineHeight: 1.1,
        }}
      >
        {value}
      </span>
      <span className="text-sm" style={{ color: 'var(--on-surface-muted)' }}>
        {unit}
      </span>
    </div>
  );
}

export function StockCards({ data }: StockCardsProps) {
  const onHand = data.onHand ?? 0;
  const inTransit = data.inTransit ?? 0;
  const available = onHand + inTransit - data.safetyStock;
  const isNegative = available < 0;

  const isStale = data.state === 'stale';
  const isNever = data.state === 'never-synced';
  const isError = data.state === 'error';

  return (
    <div className="flex flex-col gap-4">
      {/* Readonly note */}
      <div
        className="flex items-start gap-2 rounded-lg px-3 py-2"
        style={{ background: 'var(--surface-container-low)' }}
      >
        <Info
          className="flex-shrink-0 mt-0.5"
          style={{ width: 16, height: 16, color: 'var(--on-surface-muted)' }}
          aria-hidden
        />
        <span className="text-xs" style={{ color: 'var(--on-surface-muted)', lineHeight: 1.6 }}>
          Tồn kho đồng bộ tự động từ Zoho Inventory, không thể sửa thủ công.
        </span>
      </div>

      {/* 3 cards */}
      <div className="grid grid-cols-3 gap-4">
        <Card
          label="Tồn tại HNM"
          value={fmt(data.onHand)}
          unit={data.uom}
          nullish={data.onHand === null}
        />
        <Card
          label="Đang về"
          value={fmt(data.inTransit)}
          unit={data.uom}
          nullish={data.inTransit === null}
        />
        <Card
          label="Tồn tại NCC (tham khảo)"
          value={fmt(data.atSupplier)}
          unit={data.uom}
          nullish={data.atSupplier === null}
        />
      </div>

      {/* Available row */}
      <div
        className="flex items-center justify-between rounded-lg px-4 py-3"
        style={{
          background: isNegative ? 'var(--error-container)' : 'var(--success-container)',
          borderLeft: `3px solid ${isNegative ? 'var(--error)' : 'var(--success)'}`,
        }}
      >
        <span className="text-sm font-medium" style={{ color: 'var(--on-surface)' }}>
          Khả dụng = {formatNumber(onHand)} + {formatNumber(inTransit)} − {formatNumber(data.safetyStock)} =
        </span>
        <span
          className="font-bold"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 32,
            color: isNegative ? 'var(--error)' : 'var(--success)',
            lineHeight: 1.1,
          }}
        >
          {formatNumber(available)}{' '}
          <span className="text-sm font-normal" style={{ color: 'var(--on-surface-muted)' }}>
            {data.uom}
          </span>
        </span>
      </div>

      {/* State banners */}
      {(isStale || isNever || isError) && (
        <div
          className="text-xs rounded-lg px-3 py-2"
          style={{
            background: isError ? 'var(--error-container)' : 'var(--warning-container)',
            color: isError ? 'var(--on-error-container)' : 'var(--on-warning-container)',
            lineHeight: 1.6,
          }}
        >
          {isNever && 'Chưa từng đồng bộ tồn kho từ Zoho.'}
          {isStale && data.syncedAt && `Cập nhật lần cuối: ${formatDateTime(data.syncedAt)} (dữ liệu cũ quá 24h).`}
          {isError && 'Lỗi đồng bộ Zoho. Hiển thị dữ liệu gần nhất.'}
        </div>
      )}
    </div>
  );
}
