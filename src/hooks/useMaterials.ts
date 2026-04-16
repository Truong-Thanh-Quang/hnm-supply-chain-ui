import { useQuery } from '@tanstack/react-query';
import {
  MOCK_MATERIAL_LIST,
  MOCK_MATERIAL_DETAIL,
  MOCK_MATERIAL_SUPPLIERS,
} from '@/mocks/materials';
import type { MaterialListRow, MaterialDbCategory, MaterialDto, MaterialSupplierDto } from '@/types/batch2';
import type { EntityStatus } from '@/types/batch1';

export interface MaterialFilters {
  category?: MaterialDbCategory | 'all';
  status?: EntityStatus | 'all';
  belowSafety?: boolean;
  noPrimary?: boolean;
  search?: string;
}

function applyFilters(rows: MaterialListRow[], filters?: MaterialFilters): MaterialListRow[] {
  let out = rows;
  if (filters?.category && filters.category !== 'all') {
    out = out.filter((r) => r.category === filters.category);
  }
  if (filters?.status && filters.status !== 'all') {
    out = out.filter((r) => r.status === filters.status);
  }
  if (filters?.belowSafety) {
    out = out.filter(
      (r) => r.current_stock_qty !== null && r.current_stock_qty < r.safety_stock
    );
  }
  if (filters?.noPrimary) {
    out = out.filter((r) => !r.primary_supplier_name);
  }
  if (filters?.search) {
    const q = filters.search.trim().toLowerCase();
    if (q) {
      out = out.filter(
        (r) =>
          r.material_code.toLowerCase().includes(q) ||
          r.material_name.toLowerCase().includes(q)
      );
    }
  }
  return out;
}

/** Derive a lightweight MaterialDto from a list row (for non-N1-SB11 codes). */
function buildDetailFromListRow(row: MaterialListRow): MaterialDto {
  return {
    material_code: row.material_code,
    material_name: row.material_name,
    category: row.category,
    unit: 'kg',
    unit_display: row.unit_display,
    safety_stock: row.safety_stock,
    packaging_spec: null,
    shelf_life_days: null,
    current_stock_qty: row.current_stock_qty,
    stock_in_transit: null,
    stock_at_supplier: null,
    stock_updated_at: '2026-04-16T06:30:00Z',
    status: row.status,
  };
}

export function useMaterials(filters?: MaterialFilters) {
  return useQuery({
    queryKey: ['materials', filters ?? null],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 300));
      return applyFilters(MOCK_MATERIAL_LIST, filters);
    },
  });
}

export function useMaterial(code: string | undefined) {
  return useQuery({
    queryKey: ['material', code ?? null],
    enabled: !!code,
    queryFn: async (): Promise<MaterialDto | null> => {
      await new Promise((r) => setTimeout(r, 300));
      if (code === MOCK_MATERIAL_DETAIL.material_code) return MOCK_MATERIAL_DETAIL;
      const row = MOCK_MATERIAL_LIST.find((r) => r.material_code === code);
      return row ? buildDetailFromListRow(row) : null;
    },
  });
}

export function useMaterialSuppliers(code: string | undefined) {
  return useQuery({
    queryKey: ['material-suppliers', code ?? null],
    enabled: !!code,
    queryFn: async (): Promise<MaterialSupplierDto[]> => {
      await new Promise((r) => setTimeout(r, 300));
      return MOCK_MATERIAL_SUPPLIERS[code!] ?? [];
    },
  });
}
