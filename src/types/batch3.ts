import type { StatusVariant } from '@/components/shared/GlowStatusBadge';

// ─── Status types ──────────────────────────────────────────────────────
export type FormulaStatus = 'Draft' | 'Active' | 'Deprecated';
export type SkuStatus = 'Draft' | 'Active' | 'Discontinued';
export type BomStatus = 'Draft' | 'Active';

export function formulaStatusVariant(s: FormulaStatus): StatusVariant {
  if (s === 'Active') return 'active';
  if (s === 'Draft') return 'draft';
  return 'deprecated';
}
export function skuStatusVariant(s: SkuStatus): StatusVariant {
  if (s === 'Active') return 'active';
  if (s === 'Draft') return 'draft';
  return 'discontinued';
}
export function bomStatusVariant(s: BomStatus): StatusVariant {
  return s === 'Active' ? 'active' : 'draft';
}

// ═══ FORMULA ══════════════════════════════════════════════════════════
export interface FormulaDto {
  formula_code: string;
  formula_name: string;
  merchant_code: string;
  merchant_name?: string;
  product_line: string;
  product_line_name?: string;
  status: FormulaStatus;
  effective_date: string | null;
  description: string | null;
  formula_lines?: FormulaLineDto[];
  created_by?: string;
  created_at?: string;
}

export interface FormulaLineDto {
  formula_code: string;
  material_code: string;
  material_name?: string;
  category?: 'NL_Chinh' | 'Phu_Gia';
  dosage: number;
  unit: string;
  unit_display?: string;
}

export interface FormulaListItemDto {
  formula_code: string;
  formula_name: string;
  merchant_code: string;
  merchant_name: string;
  product_line: string;
  product_line_name: string;
  status: FormulaStatus;
  line_count: number;
  sku_count: number;
}

// ═══ SKU ══════════════════════════════════════════════════════════════
export interface SkuDto {
  sku_code: string;
  sku_display: string;
  product_name: string;
  product_code: string;
  formula_code: string;
  formula_name?: string;
  merchant_code: string;
  merchant_name?: string;
  product_line: string;
  product_line_name?: string;
  volume: string;
  volume_label?: string;
  is_override: boolean;
  override_reason: string | null;
  barcode: string | null;
  barcode_type: 'EAN13' | 'CODE128' | 'QR' | 'Other' | null;
  image_url: string | null;
  status: SkuStatus;
  has_bom: boolean;
  created_by?: string;
  created_at?: string;
}

export interface SkuListItemDto {
  sku_code: string;
  sku_display: string;
  product_name: string;
  merchant_code: string;
  merchant_name: string;
  product_line: string;
  product_line_name: string;
  volume: string;
  volume_label: string;
  formula_code: string;
  status: SkuStatus;
  has_bom: boolean;
}

// ═══ BOM ══════════════════════════════════════════════════════════════
export interface BomDto {
  bom_code: string;
  sku_code: string;
  sku_display?: string;
  product_name?: string;
  status: BomStatus;
  effective_date: string;
  section_a: BomLineDto[];
  section_b: BomLineDto[];
  created_by?: string;
  created_at?: string;
}

export interface BomLineDto {
  bom_code: string;
  material_code: string;
  material_name?: string;
  category?: 'NL_Chinh' | 'Phu_Gia' | 'Bao_Bi';
  quantity: number;
  unit: string;
  unit_display?: string;
  loss_rate: number;
  source: 'Formula_Inherited' | 'Manual';
}

export interface BomListItemDto {
  bom_code: string;
  sku_code: string;
  sku_display: string;
  product_name: string;
  merchant_name: string;
  status: BomStatus;
  effective_date: string;
  line_count_a: number;
  line_count_b: number;
}
