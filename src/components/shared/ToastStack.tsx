import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';

export type ToastVariant = 'success' | 'info' | 'warning' | 'error';

export interface ToastItem {
  id: string;
  variant: ToastVariant;
  title: string;
  description?: string;
  durationMs?: number;
}

interface ToastContextShape {
  push: (toast: Omit<ToastItem, 'id'>) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextShape | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within <ToastProvider>');
  return ctx;
}

const VARIANT_MAP: Record<ToastVariant, { Icon: React.ElementType; color: string; bg: string }> = {
  success: { Icon: CheckCircle2, color: 'var(--success)', bg: 'var(--success-container)' },
  info: { Icon: Info, color: 'var(--info)', bg: 'var(--info-container)' },
  warning: { Icon: AlertTriangle, color: 'var(--warning)', bg: 'var(--warning-container)' },
  error: { Icon: XCircle, color: 'var(--error)', bg: 'var(--error-container)' },
};

function Toast({ item, onDismiss }: { item: ToastItem; onDismiss: (id: string) => void }) {
  const { Icon, color, bg } = VARIANT_MAP[item.variant];
  const auto = item.durationMs ?? (item.variant === 'success' || item.variant === 'info' ? 5000 : 0);

  useEffect(() => {
    if (auto <= 0) return;
    const t = setTimeout(() => onDismiss(item.id), auto);
    return () => clearTimeout(t);
  }, [auto, item.id, onDismiss]);

  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-xl p-3 min-w-[280px] max-w-[380px]"
      style={{ background: 'var(--surface-bright)', boxShadow: 'var(--shadow-cloud)' }}
    >
      <div
        className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full"
        style={{ background: bg }}
      >
        <Icon style={{ width: 18, height: 18, color }} aria-hidden />
      </div>
      <div className="flex-1 text-sm" style={{ color: 'var(--on-surface)', lineHeight: 1.6 }}>
        <div className="font-medium">{item.title}</div>
        {item.description && (
          <div className="mt-0.5" style={{ color: 'var(--on-surface-muted)' }}>
            {item.description}
          </div>
        )}
      </div>
      <button
        onClick={() => onDismiss(item.id)}
        aria-label="Đóng"
        className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded hover:bg-[var(--surface-container-high)]"
        style={{ color: 'var(--on-surface-muted)' }}
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const push = useCallback((toast: Omit<ToastItem, 'id'>) => {
    setItems((prev) => [...prev, { ...toast, id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}` }]);
  }, []);

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ push, dismiss }}>
      {children}
      {typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2">
            {items.map((i) => (
              <Toast key={i.id} item={i} onDismiss={dismiss} />
            ))}
          </div>,
          document.body
        )}
    </ToastContext.Provider>
  );
}
