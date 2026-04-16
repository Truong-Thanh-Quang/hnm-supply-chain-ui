import type { ReactNode } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';

export interface CrudModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit?: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  submitLabel?: string;
  cancelLabel?: string;
  submitting?: boolean;
  width?: number | string;
}

export function CrudModal({
  open,
  onClose,
  onSubmit,
  title,
  description,
  children,
  submitLabel = 'Lưu',
  cancelLabel = 'Huỷ',
  submitting = false,
  width = 480,
}: CrudModalProps) {
  return (
    <Dialog open={open} onClose={onClose} width={width}>
      <header className="mb-4">
        <h2
          className="m-0 text-xl font-semibold"
          style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-display)' }}
        >
          {title}
        </h2>
        {description && (
          <p
            className="m-0 mt-1 text-sm"
            style={{ color: 'var(--on-surface-muted)', lineHeight: 1.6 }}
          >
            {description}
          </p>
        )}
      </header>
      <div className="flex flex-col gap-4">{children}</div>
      <footer className="mt-6 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose} disabled={submitting}>
          {cancelLabel}
        </Button>
        {onSubmit && (
          <Button variant="primary" onClick={onSubmit} disabled={submitting}>
            {submitting ? 'Đang lưu...' : submitLabel}
          </Button>
        )}
      </footer>
    </Dialog>
  );
}
