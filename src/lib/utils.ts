import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(iso: string | Date, locale = 'vi-VN') {
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  return d.toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function formatDateTime(iso: string | Date, locale = 'vi-VN') {
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  return d.toLocaleString(locale, {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export function formatNumber(n: number | null | undefined, locale = 'vi-VN') {
  if (n === null || n === undefined) return '';
  return n.toLocaleString(locale);
}
