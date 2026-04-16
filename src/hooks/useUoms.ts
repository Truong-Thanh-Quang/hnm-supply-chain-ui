import { useQuery } from '@tanstack/react-query';
import { MOCK_UOMS } from '@/mocks/uoms';
import type { EntityStatus, UomDto } from '@/types/batch1';

export interface UomFilters {
  status?: EntityStatus | 'all';
  search?: string;
}

function applyFilters(rows: UomDto[], filters?: UomFilters): UomDto[] {
  let out = rows;
  if (filters?.status && filters.status !== 'all') {
    out = out.filter((r) => r.status === filters.status);
  }
  if (filters?.search) {
    const q = filters.search.trim().toLowerCase();
    if (q) {
      out = out.filter(
        (r) =>
          r.uom_code.toLowerCase().includes(q) ||
          r.uom_name.toLowerCase().includes(q) ||
          r.uom_name_en.toLowerCase().includes(q)
      );
    }
  }
  return out;
}

export function useUoms(filters?: UomFilters) {
  return useQuery({
    queryKey: ['uoms', filters ?? null],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 300));
      return applyFilters(MOCK_UOMS, filters);
    },
  });
}
