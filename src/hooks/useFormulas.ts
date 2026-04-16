import { useQuery } from '@tanstack/react-query';
import {
  MOCK_FORMULA_LIST,
  MOCK_FORMULA_G33,
  MOCK_FORMULA_M22,
  MOCK_FORMULA_LINES,
} from '@/mocks/formulas';
import type { FormulaListItemDto, FormulaDto, FormulaLineDto } from '@/types/batch3';

export interface FormulaFilters {
  merchant_code?: string;
  product_line?: string;
  status?: string;
  search?: string;
}

function applyFilters(rows: FormulaListItemDto[], filters?: FormulaFilters): FormulaListItemDto[] {
  let out = rows;
  if (filters?.merchant_code && filters.merchant_code !== 'all') {
    out = out.filter((r) => r.merchant_code === filters.merchant_code);
  }
  if (filters?.product_line && filters.product_line !== 'all') {
    out = out.filter((r) => r.product_line === filters.product_line);
  }
  if (filters?.status && filters.status !== 'all') {
    out = out.filter((r) => r.status === filters.status);
  }
  if (filters?.search) {
    const q = filters.search.trim().toLowerCase();
    if (q) {
      out = out.filter(
        (r) =>
          r.formula_code.toLowerCase().includes(q) ||
          r.formula_name.toLowerCase().includes(q)
      );
    }
  }
  return out;
}

const DETAIL_MAP: Record<string, FormulaDto> = {
  'G33': MOCK_FORMULA_G33,
  'M22': MOCK_FORMULA_M22,
};

function buildDetailFromListRow(row: FormulaListItemDto): FormulaDto {
  return {
    formula_code: row.formula_code,
    formula_name: row.formula_name,
    merchant_code: row.merchant_code,
    merchant_name: row.merchant_name,
    product_line: row.product_line,
    product_line_name: row.product_line_name,
    status: row.status,
    effective_date: null,
    description: null,
    formula_lines: MOCK_FORMULA_LINES[row.formula_code] ?? [],
  };
}

export function useFormulas(filters?: FormulaFilters) {
  return useQuery({
    queryKey: ['formulas', filters ?? null],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 300));
      return applyFilters(MOCK_FORMULA_LIST, filters);
    },
  });
}

export function useFormula(code: string | undefined) {
  return useQuery({
    queryKey: ['formula', code ?? null],
    enabled: !!code,
    queryFn: async (): Promise<FormulaDto | null> => {
      await new Promise((r) => setTimeout(r, 300));
      if (!code) return null;
      if (DETAIL_MAP[code]) return DETAIL_MAP[code];
      const row = MOCK_FORMULA_LIST.find((r) => r.formula_code === code);
      return row ? buildDetailFromListRow(row) : null;
    },
  });
}

export function useFormulaLines(code: string | undefined): FormulaLineDto[] {
  return MOCK_FORMULA_LINES[code ?? ''] ?? [];
}
