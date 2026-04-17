import { useQuery } from '@tanstack/react-query';
import { MOCK_PRODUCT_LINES } from '@/mocks/product-lines';
import type { EntityStatus, ProductLineDto } from '@/types/batch1';

export interface ProductLineFilters {
  status?: EntityStatus | 'all';
  search?: string;
}

function applyFilters(rows: ProductLineDto[], filters?: ProductLineFilters): ProductLineDto[] {
  let out = rows;
  if (filters?.status && filters.status !== 'all') {
    out = out.filter((r) => r.status === filters.status);
  }
  if (filters?.search) {
    const q = filters.search.trim().toLowerCase();
    if (q) {
      out = out.filter(
        (r) =>
          r.product_line_code.toLowerCase().includes(q) ||
          r.product_line_name.toLowerCase().includes(q)
      );
    }
  }
  return out;
}

export function useProductLines(filters?: ProductLineFilters) {
  return useQuery({
    queryKey: ['product-lines', filters ?? null],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 300));
      return applyFilters(MOCK_PRODUCT_LINES, filters);
    },
  });
}
