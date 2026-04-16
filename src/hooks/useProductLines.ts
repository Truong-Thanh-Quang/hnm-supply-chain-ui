import { useQuery } from '@tanstack/react-query';
import { MOCK_PRODUCT_LINES } from '@/mocks/product-lines';
import type { EntityStatus, ProductLineDto } from '@/types/batch1';

export interface ProductLineFilters {
  status?: EntityStatus | 'all';
}

function applyFilters(rows: ProductLineDto[], filters?: ProductLineFilters): ProductLineDto[] {
  if (!filters?.status || filters.status === 'all') return rows;
  return rows.filter((r) => r.status === filters.status);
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
