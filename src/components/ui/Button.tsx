import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type Variant = 'primary' | 'secondary' | 'ghost' | 'destructive' | 'destructive-outline';
type Size = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const base =
  'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors ' +
  'disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none ' +
  'focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2';

const sizes: Record<Size, string> = {
  sm: 'h-8 px-3 text-[13px]',
  md: 'h-10 px-4 text-sm',
  lg: 'h-11 px-5 text-sm',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', className, style, ...props }, ref) => {
    const variantStyle = (() => {
      switch (variant) {
        case 'primary':
          return {
            background: 'linear-gradient(180deg, var(--primary) 0%, var(--primary-hover) 100%)',
            color: 'var(--on-primary)',
          };
        case 'secondary':
          return {
            background: 'var(--secondary-container)',
            color: 'var(--on-secondary-container)',
          };
        case 'ghost':
          return {
            background: 'transparent',
            color: 'var(--primary)',
          };
        case 'destructive':
          return {
            background: 'var(--error)',
            color: 'var(--on-error)',
          };
        case 'destructive-outline':
          return {
            background: 'transparent',
            color: 'var(--error)',
            border: '1px solid var(--error)',
          };
      }
    })();

    return (
      <button
        ref={ref}
        className={cn(base, sizes[size], className)}
        style={{ ...variantStyle, ...style }}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
