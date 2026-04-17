import { useQuery } from '@tanstack/react-query';
import { MOCK_SKU_LIST, MOCK_SKU_DETAIL, MOCK_SKU_IMAGES } from '@/mocks/skus';
import type { SkuListItemDto, SkuDto } from '@/types/batch3';

export interface SkuFilters {
  merchant_code?: string;
  product_line?: string;
  volume?: string;
  status?: string;
  noBom?: boolean;
  search?: string;
}

function applyFilters(rows: SkuListItemDto[], filters?: SkuFilters): SkuListItemDto[] {
  let out = rows;
  if (filters?.merchant_code && filters.merchant_code !== 'all') {
    out = out.filter((r) => r.merchant_code === filters.merchant_code);
  }
  if (filters?.product_line && filters.product_line !== 'all') {
    out = out.filter((r) => r.product_line === filters.product_line);
  }
  if (filters?.volume && filters.volume !== 'all') {
    out = out.filter((r) => r.volume === filters.volume);
  }
  if (filters?.status && filters.status !== 'all') {
    out = out.filter((r) => r.status === filters.status);
  }
  if (filters?.noBom) {
    out = out.filter((r) => !r.has_bom);
  }
  if (filters?.search) {
    const q = filters.search.trim().toLowerCase();
    if (q) {
      out = out.filter(
        (r) =>
          r.sku_code.toLowerCase().includes(q) ||
          r.sku_display.toLowerCase().includes(q) ||
          r.product_name.toLowerCase().includes(q)
      );
    }
  }
  return out;
}

function buildDetailFromListRow(row: SkuListItemDto): SkuDto {
  return {
    sku_code: row.sku_code,
    sku_display: row.sku_display,
    product_name: row.product_name,
    product_code: row.sku_code.slice(3, 9),
    formula_code: row.formula_code,
    merchant_code: row.merchant_code,
    merchant_name: row.merchant_name,
    product_line: row.product_line,
    product_line_name: row.product_line_name,
    volume: row.volume,
    volume_label: row.volume_label,
    is_override: false,
    override_reason: null,
    barcode: null,
    barcode_type: null,
    image_url: MOCK_SKU_IMAGES[row.sku_code] ?? null,
    status: row.status,
    has_bom: row.has_bom,
  };
}

export function useSkus(filters?: SkuFilters) {
  return useQuery({
    queryKey: ['skus', filters ?? null],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 300));
      return applyFilters(MOCK_SKU_LIST, filters);
    },
  });
}

export function useSku(code: string | undefined) {
  return useQuery({
    queryKey: ['sku', code ?? null],
    enabled: !!code,
    queryFn: async (): Promise<SkuDto | null> => {
      await new Promise((r) => setTimeout(r, 300));
      if (!code) return null;
      if (code === MOCK_SKU_DETAIL.sku_code) return MOCK_SKU_DETAIL;
      const row = MOCK_SKU_LIST.find((r) => r.sku_code === code);
      return row ? buildDetailFromListRow(row) : null;
    },
  });
}
