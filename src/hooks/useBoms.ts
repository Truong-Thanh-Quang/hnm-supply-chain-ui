import { useQuery } from '@tanstack/react-query';
import { MOCK_BOM_LIST, MOCK_BOM_001 } from '@/mocks/boms';
import type { BomListItemDto, BomDto } from '@/types/batch3';

export interface BomFilters {
  status?: string;
  search?: string;
}

function applyFilters(rows: BomListItemDto[], filters?: BomFilters): BomListItemDto[] {
  let out = rows;
  if (filters?.status && filters.status !== 'all') {
    out = out.filter((r) => r.status === filters.status);
  }
  if (filters?.search) {
    const q = filters.search.trim().toLowerCase();
    if (q) {
      out = out.filter(
        (r) =>
          r.bom_code.toLowerCase().includes(q) ||
          r.sku_code.toLowerCase().includes(q) ||
          r.sku_display.toLowerCase().includes(q) ||
          r.product_name.toLowerCase().includes(q)
      );
    }
  }
  return out;
}

export function useBoms(filters?: BomFilters) {
  return useQuery({
    queryKey: ['boms', filters ?? null],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 300));
      return applyFilters(MOCK_BOM_LIST, filters);
    },
  });
}

export function useBom(code: string | undefined) {
  return useQuery({
    queryKey: ['bom', code ?? null],
    enabled: !!code,
    queryFn: async (): Promise<BomDto | null> => {
      await new Promise((r) => setTimeout(r, 300));
      if (!code) return null;
      if (code === MOCK_BOM_001.bom_code) return MOCK_BOM_001;
      // For other codes, derive from the list
      const item = MOCK_BOM_LIST.find((r) => r.bom_code === code);
      if (!item) return null;
      return {
        bom_code: item.bom_code,
        sku_code: item.sku_code,
        sku_display: item.sku_display,
        product_name: item.product_name,
        status: item.status,
        effective_date: item.effective_date,
        section_a: [],
        section_b: [],
      };
    },
  });
}
