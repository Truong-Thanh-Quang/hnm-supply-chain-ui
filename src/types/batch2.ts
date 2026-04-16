import type { EntityStatus } from './batch1';
import type { CategoryVariant } from '@/components/shared/CategoryBadge';

// ─── Category (DB canonical form) ─────────────────────────────────────
export type MaterialDbCategory = 'NL_Chinh' | 'Phu_Gia' | 'Bao_Bi';

export function dbCategoryToVariant(cat: MaterialDbCategory): CategoryVariant {
  if (cat === 'NL_Chinh') return 'nl_chinh';
  if (cat === 'Phu_Gia') return 'phu_gia';
  return 'bao_bi';
}

export function categoryToPrefix(cat: MaterialDbCategory): string {
  if (cat === 'NL_Chinh') return 'N1-';
  if (cat === 'Phu_Gia') return 'N2-';
  return 'N3-';
}

export function categoryFromPrefix(code: string): MaterialDbCategory | null {
  if (code.startsWith('N1-')) return 'NL_Chinh';
  if (code.startsWith('N2-')) return 'Phu_Gia';
  if (code.startsWith('N3-')) return 'Bao_Bi';
  return null;
}

// ─── List row (lightweight for table) ─────────────────────────────────
export interface MaterialListRow {
  material_code: string;
  material_name: string;
  category: MaterialDbCategory;
  unit_display: string;
  current_stock_qty: number | null;
  safety_stock: number;
  primary_supplier_name: string | null;
  status: EntityStatus;
}

// ─── Full DTO (for detail / create / edit) ────────────────────────────
export interface MaterialDto {
  material_code: string;
  material_name: string;
  category: MaterialDbCategory;
  unit: string;
  unit_display: string;
  safety_stock: number;
  packaging_spec: string | null;
  shelf_life_days: number | null;
  current_stock_qty: number | null;
  stock_in_transit: number | null;
  stock_at_supplier: number | null;
  stock_updated_at: string | null;
  status: EntityStatus;
}

// ─── Material–Supplier link ─────────────────────────────────────────
export interface MaterialSupplierDto {
  id: string;
  supplier_code: string;
  supplier_name: string;
  unit_price: number | null;
  lead_time_note: string | null;
  is_primary: boolean;
  status: EntityStatus;
}
