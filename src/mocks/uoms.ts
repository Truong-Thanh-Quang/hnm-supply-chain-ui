import type { UomDto } from '@/types/batch1';

export const MOCK_UOMS: UomDto[] = [
  { uom_code: 'kg', uom_name: 'Kilogram', uom_name_en: 'kg', status: 'Active' },
  { uom_code: 'lit', uom_name: 'Lít', uom_name_en: 'L', status: 'Active' },
  { uom_code: 'gam', uom_name: 'Gram', uom_name_en: 'g', status: 'Active' },
  { uom_code: 'tan', uom_name: 'Tấn', uom_name_en: 'ton', status: 'Active' },
  { uom_code: 'cai', uom_name: 'Cái', uom_name_en: 'pcs', status: 'Active' },
  { uom_code: 'cuon', uom_name: 'Cuộn', uom_name_en: 'roll', status: 'Active' },
  { uom_code: 'thung', uom_name: 'Thùng', uom_name_en: 'box', status: 'Active' },
  { uom_code: 'hop', uom_name: 'Hộp', uom_name_en: 'box', status: 'Active' },
];

export const UOM_DEPENDENCIES: Record<string, string[]> = {
  kg: [
    '15 Nguyên vật liệu Active',
    '42 BOM_Line Active',
    '18 Formula_Line Active',
  ],
};
