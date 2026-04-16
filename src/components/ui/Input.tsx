import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, invalid, style, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'w-full h-10 px-3 text-sm font-[var(--font-body)] bg-[var(--surface-container-highest)] ' +
          'rounded-t-lg rounded-b-none border-0 border-b outline-none transition-all ' +
          'focus:border-b-2 focus:pb-[7px]',
        className
      )}
      style={{
        borderBottomColor: invalid ? 'var(--error)' : 'var(--outline-variant)',
        color: 'var(--on-surface)',
        ...style,
      }}
      onFocus={(e) => {
        e.currentTarget.style.borderBottomColor = invalid ? 'var(--error)' : 'var(--primary)';
        e.currentTarget.style.borderBottomWidth = '2px';
        props.onFocus?.(e);
      }}
      onBlur={(e) => {
        e.currentTarget.style.borderBottomColor = invalid ? 'var(--error)' : 'var(--outline-variant)';
        e.currentTarget.style.borderBottomWidth = '1px';
        props.onBlur?.(e);
      }}
      {...props}
    />
  )
);
Input.displayName = 'Input';
