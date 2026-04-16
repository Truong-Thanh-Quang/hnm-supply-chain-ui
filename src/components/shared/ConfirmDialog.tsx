import { AlertTriangle, ShieldAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';

export type ConfirmVariant = 'simple' | 'dependency-warning' | 'cascade-warning';

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm?: () => void;
  variant?: ConfirmVariant;
  title: string;
  description?: ReactNode;
  dependencies?: string[];
  cascadeMessage?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  variant = 'simple',
  title,
  description,
  dependencies,
  cascadeMessage,
  confirmLabel,
  cancelLabel = 'Huỷ',
}: ConfirmDialogProps) {
  const isDependency = variant === 'dependency-warning';
  const isCascade = variant === 'cascade-warning';

  const Icon = isDependency ? ShieldAlert : AlertTriangle;
  const iconColor = isDependency ? 'var(--error)' : 'var(--warning)';

  return (
    <Dialog open={open} onClose={onClose} width={460}>
      <div className="flex items-start gap-3">
        <div
          className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-full"
          style={{
            background: isDependency ? 'var(--error-container)' : 'var(--warning-container)',
          }}
        >
          <Icon style={{ width: 20, height: 20, color: iconColor }} aria-hidden />
        </div>
        <div className="flex-1">
          <h3
            className="m-0 text-lg font-semibold"
            style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-display)' }}
          >
            {title}
          </h3>
          {description && (
            <p
              className="m-0 mt-2 text-sm"
              style={{ color: 'var(--on-surface-variant)', lineHeight: 1.6 }}
            >
              {description}
            </p>
          )}
          {isDependency && dependencies && dependencies.length > 0 && (
            <div
              className="mt-3 rounded-lg p-3 text-sm"
              style={{ background: 'var(--error-container)', color: 'var(--on-error-container)' }}
            >
              <div className="font-medium mb-1">Đang được dùng bởi:</div>
              <ul className="list-disc ml-5 space-y-0.5">
                {dependencies.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </div>
          )}
          {isCascade && cascadeMessage && (
            <div
              className="mt-3 rounded-lg p-3 text-sm"
              style={{
                background: 'var(--warning-container)',
                color: 'var(--on-warning-container)',
                lineHeight: 1.6,
              }}
            >
              {cascadeMessage}
            </div>
          )}
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-2">
        {isDependency ? (
          <Button variant="secondary" onClick={onClose}>
            Đóng
          </Button>
        ) : (
          <>
            <Button variant="secondary" onClick={onClose}>
              {cancelLabel}
            </Button>
            <Button
              variant={isCascade ? 'destructive' : 'primary'}
              onClick={() => {
                onConfirm?.();
                onClose();
              }}
            >
              {confirmLabel ?? 'Xác nhận'}
            </Button>
          </>
        )}
      </div>
    </Dialog>
  );
}
