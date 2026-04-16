import { useQuery } from '@tanstack/react-query';
import { MOCK_MERCHANTS } from '@/mocks/merchants';
import type { EntityStatus, MerchantDto } from '@/types/batch1';

export interface MerchantFilters {
  status?: EntityStatus | 'all';
  search?: string;
}

function applyFilters(rows: MerchantDto[], filters?: MerchantFilters): MerchantDto[] {
  let out = rows;
  if (filters?.status && filters.status !== 'all') {
    out = out.filter((r) => r.status === filters.status);
  }
  if (filters?.search) {
    const q = filters.search.trim().toLowerCase();
    if (q) {
      out = out.filter(
        (r) =>
          r.merchant_code.toLowerCase().includes(q) ||
          r.merchant_name.toLowerCase().includes(q)
      );
    }
  }
  return out;
}

export function useMerchants(filters?: MerchantFilters) {
  return useQuery({
    queryKey: ['merchants', filters ?? null],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 300));
      return applyFilters(MOCK_MERCHANTS, filters);
    },
  });
}
