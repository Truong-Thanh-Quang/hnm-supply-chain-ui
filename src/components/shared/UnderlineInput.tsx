import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface UnderlineInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  trailing?: ReactNode;
}

export const UnderlineInput = forwardRef<HTMLInputElement, UnderlineInputProps>(
  ({ label, hint, error, required, trailing, id, className, style, ...props }, ref) => {
    const autoId = useId();
    const inputId = id ?? autoId;
    const invalid = Boolean(error);
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-base font-medium"
            style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}
          >
            {label}
            {required && (
              <span style={{ color: 'var(--error)' }} aria-hidden>
                {' '}*
              </span>
            )}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            aria-invalid={invalid || undefined}
            aria-describedby={error ? `${inputId}-err` : hint ? `${inputId}-hint` : undefined}
            className={cn(
              'w-full h-10 px-3 pr-8 text-sm outline-none transition-colors',
              'rounded-t-lg rounded-b-none border-0 border-b',
              className
            )}
            style={{
              background: 'var(--surface-container-highest)',
              color: 'var(--on-surface)',
              borderBottomColor: invalid ? 'var(--error)' : 'var(--outline-variant)',
              fontFamily: 'var(--font-body)',
              ...style,
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderBottomColor = invalid
                ? 'var(--error)'
                : 'var(--primary)';
              e.currentTarget.style.borderBottomWidth = '2px';
              e.currentTarget.style.paddingBottom = '7px';
              props.onFocus?.(e);
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderBottomColor = invalid
                ? 'var(--error)'
                : 'var(--outline-variant)';
              e.currentTarget.style.borderBottomWidth = '1px';
              e.currentTarget.style.paddingBottom = '';
              props.onBlur?.(e);
            }}
            {...props}
          />
          {trailing && (
            <span
              className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center"
              style={{ color: 'var(--on-surface-muted)' }}
            >
              {trailing}
            </span>
          )}
        </div>
        {error ? (
          <span
            id={`${inputId}-err`}
            className="text-xs"
            style={{ color: 'var(--error)', fontFamily: 'var(--font-body)' }}
          >
            {error}
          </span>
        ) : hint ? (
          <span
            id={`${inputId}-hint`}
            className="text-xs"
            style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}
          >
            {hint}
          </span>
        ) : null}
      </div>
    );
  }
);
UnderlineInput.displayName = 'UnderlineInput';
