import { useQuery } from '@tanstack/react-query';
import { MOCK_SUPPLIERS, SUPPLIER_MATERIALS } from '@/mocks/suppliers';
import type { EntityStatus, SupplierDto } from '@/types/batch1';

export interface SupplierFilters {
  status?: EntityStatus | 'all';
  search?: string;
}

function applyFilters(rows: SupplierDto[], filters?: SupplierFilters): SupplierDto[] {
  let out = rows;
  if (filters?.status && filters.status !== 'all') {
    out = out.filter((r) => r.status === filters.status);
  }
  if (filters?.search) {
    const q = filters.search.trim().toLowerCase();
    if (q) {
      out = out.filter(
        (r) =>
          r.supplier_code.toLowerCase().includes(q) ||
          r.supplier_name.toLowerCase().includes(q)
      );
    }
  }
  return out;
}

export function useSuppliers(filters?: SupplierFilters) {
  return useQuery({
    queryKey: ['suppliers', filters ?? null],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 300));
      return applyFilters(MOCK_SUPPLIERS, filters);
    },
  });
}

export function useSupplier(code: string | undefined) {
  return useQuery({
    queryKey: ['supplier', code ?? null],
    enabled: !!code,
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 300));
      return MOCK_SUPPLIERS.find((s) => s.supplier_code === code) ?? null;
    },
  });
}

export function useSupplierMaterials(code: string | undefined) {
  return useQuery({
    queryKey: ['supplier-materials', code ?? null],
    enabled: !!code,
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 300));
      return SUPPLIER_MATERIALS[code!] ?? [];
    },
  });
}
