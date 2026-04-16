import { forwardRef, type SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options: SelectOption[];
  label?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ options, label, className, style, ...props }, ref) => (
    <div className="flex flex-col gap-1">
      {label && (
        <label
          className="text-sm font-medium"
          style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}
        >
          {label}
        </label>
      )}
      <select
        ref={ref}
        className={cn('h-9 px-3 pr-8 text-sm outline-none', className)}
        style={{
          background: 'var(--surface-container-highest)',
          color: 'var(--on-surface)',
          border: 'none',
          borderBottom: '1px solid var(--outline-variant)',
          borderRadius: '8px 8px 0 0',
          fontFamily: 'var(--font-body)',
          appearance: 'none',
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'/></svg>\")",
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'right 8px center',
          ...style,
        }}
        onFocus={(e) => {
          e.currentTarget.style.borderBottomColor = 'var(--primary)';
          e.currentTarget.style.borderBottomWidth = '2px';
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderBottomColor = 'var(--outline-variant)';
          e.currentTarget.style.borderBottomWidth = '1px';
          props.onBlur?.(e);
        }}
        {...props}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  )
);
Select.displayName = 'Select';
