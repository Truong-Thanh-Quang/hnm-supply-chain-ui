import type { SupplierDto, MaterialSupplierRow } from '@/types/batch1';

export const MOCK_SUPPLIERS: SupplierDto[] = [
  {
    supplier_code: 'NCC01',
    supplier_name: 'Công ty TNHH Nguyên liệu ABC',
    contact_person: 'Nguyễn Văn A',
    phone: '024-3456-7890',
    email: 'contact@abc.vn',
    tax_code: '0101234567',
    note: 'NCC sữa bột chính',
    created_at: '2026-04-01T15:00:00Z',
    status: 'Active',
  },
  {
    supplier_code: 'NCC02',
    supplier_name: 'Công ty CP Bao bì Đại Việt',
    contact_person: 'Trần Thị B',
    phone: '024-9876-5432',
    email: 'sales@daiviet.vn',
    tax_code: '0109876543',
    note: null,
    status: 'Active',
  },
  {
    supplier_code: 'NCC03',
    supplier_name: 'Công ty Phụ gia TP Sài Gòn',
    contact_person: 'Lê Văn C',
    phone: '028-1234-5678',
    email: null,
    tax_code: '0301234567',
    note: null,
    status: 'Active',
  },
  {
    supplier_code: 'NCC04',
    supplier_name: 'Công ty TNHH Ống hút Xanh',
    contact_person: null,
    phone: null,
    email: null,
    tax_code: null,
    note: null,
    status: 'Active',
  },
  {
    supplier_code: 'NCC05',
    supplier_name: 'Công ty Hóa chất XYZ (cũ)',
    contact_person: 'Phạm Văn D',
    phone: '024-1111-2222',
    email: null,
    tax_code: '0107654321',
    note: null,
    status: 'Inactive',
  },
];

export const SUPPLIER_DEPENDENCIES: Record<string, string[]> = {
  NCC01: ['N1-SB11 — Sữa bột nguyên kem', 'N2-PG01 — Chất ổn định'],
};

export const SUPPLIER_MATERIALS: Record<string, MaterialSupplierRow[]> = {
  NCC01: [
    {
      material_code: 'N1-SB11',
      material_name: 'Sữa bột nguyên kem',
      category: 'nl_chinh',
      price_vnd: 45000,
      lead_time_text: '7-10 ngày',
      is_primary: true,
      status: 'Active',
    },
    {
      material_code: 'N2-PG01',
      material_name: 'Chất ổn định',
      category: 'phu_gia',
      price_vnd: 120000,
      lead_time_text: '14 ngày',
      is_primary: false,
      status: 'Active',
    },
  ],
};
