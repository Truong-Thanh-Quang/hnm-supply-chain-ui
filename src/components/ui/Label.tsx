import { forwardRef, type LabelHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export const Label = forwardRef<HTMLLabelElement, LabelHTMLAttributes<HTMLLabelElement>>(
  ({ className, style, ...props }, ref) => (
    <label
      ref={ref}
      className={cn('block text-base font-medium', className)}
      style={{
        color: 'var(--on-surface)',
        fontFamily: 'var(--font-body)',
        lineHeight: 1.6,
        ...style,
      }}
      {...props}
    />
  )
);
Label.displayName = 'Label';
