import { forwardRef, type ButtonHTMLAttributes } from 'react';

export interface SwitchProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
  label?: string;
}

export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(
  ({ checked, onCheckedChange, disabled, label, id, ...props }, ref) => {
    return (
      <button
        ref={ref}
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onCheckedChange(!checked)}
        className="relative inline-flex items-center rounded-full transition-colors disabled:opacity-50"
        style={{
          width: 36,
          height: 20,
          background: checked ? 'var(--primary)' : 'var(--surface-container-high)',
          cursor: disabled ? 'not-allowed' : 'pointer',
        }}
        {...props}
      >
        <span
          aria-hidden
          className="inline-block rounded-full transition-transform"
          style={{
            width: 14,
            height: 14,
            background: 'var(--on-primary)',
            transform: checked ? 'translateX(19px)' : 'translateX(3px)',
            boxShadow: '0 1px 2px rgba(25,28,30,0.15)',
          }}
        />
      </button>
    );
  }
);
Switch.displayName = 'Switch';
