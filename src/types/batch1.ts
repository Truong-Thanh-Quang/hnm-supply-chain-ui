export type EntityStatus = 'Active' | 'Inactive';

export interface MerchantDto {
  merchant_code: string;
  merchant_name: string;
  status: EntityStatus;
}

export interface UomDto {
  uom_code: string;
  uom_name: string;
  uom_name_en: string;
  status: EntityStatus;
}

export interface VolumeDto {
  volume_code: string;
  volume_label: string;
  units_per_carton: number;
  kg_per_carton: number;
  status: EntityStatus;
}

export interface ProductLineDto {
  product_line_code: string;
  product_line_name: string;
  status: EntityStatus;
}

export interface SupplierDto {
  supplier_code: string;
  supplier_name: string;
  contact_person: string | null;
  phone: string | null;
  email?: string | null;
  tax_code: string | null;
  note?: string | null;
  created_at?: string;
  status: EntityStatus;
}

export type MaterialCategory = 'nl_chinh' | 'phu_gia' | 'bao_bi';

export interface MaterialSupplierRow {
  material_code: string;
  material_name: string;
  category: MaterialCategory;
  price_vnd: number | null;
  lead_time_text: string | null;
  is_primary: boolean;
  status: EntityStatus;
}
