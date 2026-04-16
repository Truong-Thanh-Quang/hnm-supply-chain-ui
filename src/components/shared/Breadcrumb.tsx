import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

export function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex items-center gap-1 text-[13px]"
      style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}
    >
      {items.map((item, i) => {
        const isLast = i === items.length - 1;
        return (
          <span key={i} className="inline-flex items-center gap-1">
            {item.href && !isLast ? (
              <Link
                to={item.href}
                className="hover:underline"
                style={{ color: 'var(--on-surface-muted)' }}
              >
                {item.label}
              </Link>
            ) : (
              <span style={{ color: isLast ? 'var(--on-surface)' : undefined }}>{item.label}</span>
            )}
            {!isLast && <ChevronRight className="w-3.5 h-3.5" aria-hidden />}
          </span>
        );
      })}
    </nav>
  );
}
