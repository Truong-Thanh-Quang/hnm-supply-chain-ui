import { AlertTriangle } from 'lucide-react';
import type { ReactNode } from 'react';

export interface ConflictBannerProps {
  title?: string;
  description?: ReactNode;
  onReload?: () => void;
  onOverwrite?: () => void;
}

export function ConflictBanner({
  title = 'Bản ghi đã được người khác cập nhật',
  description = 'Dữ liệu bạn đang xem không còn mới nhất. Hãy tải lại để xem phiên bản hiện tại.',
  onReload,
  onOverwrite,
}: ConflictBannerProps) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-lg p-3 mb-4"
      style={{ background: 'var(--warning-container)', color: 'var(--on-warning-container)' }}
    >
      <AlertTriangle
        className="flex-shrink-0 mt-0.5"
        style={{ width: 18, height: 18, color: 'var(--warning)' }}
        aria-hidden
      />
      <div className="flex-1 text-sm" style={{ lineHeight: 1.6 }}>
        <div className="font-medium">{title}</div>
        {description && <div className="mt-0.5">{description}</div>}
      </div>
      {(onReload || onOverwrite) && (
        <div className="flex items-center gap-2 flex-shrink-0">
          {onReload && (
            <button
              onClick={onReload}
              className="text-sm font-medium underline hover:no-underline"
              style={{ color: 'var(--on-warning-container)' }}
            >
              Tải lại
            </button>
          )}
          {onOverwrite && (
            <button
              onClick={onOverwrite}
              className="text-sm font-medium"
              style={{ color: 'var(--on-warning-container)' }}
            >
              Ghi đè
            </button>
          )}
        </div>
      )}
    </div>
  );
}
