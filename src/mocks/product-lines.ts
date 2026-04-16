import type { ProductLineDto } from '@/types/batch1';

export const MOCK_PRODUCT_LINES: ProductLineDto[] = [
  { product_line_code: 'U', product_line_name: 'Sữa tiệt trùng (UHT)', status: 'Active' },
  { product_line_code: 'Y', product_line_name: 'Sữa chua ăn (Yogurt)', status: 'Active' },
  { product_line_code: 'P', product_line_name: 'Sữa thanh trùng', status: 'Active' },
  { product_line_code: 'F', product_line_name: 'Sữa bột', status: 'Active' },
  { product_line_code: 'L', product_line_name: 'Thực vật (Plant-based)', status: 'Active' },
  { product_line_code: 'W', product_line_name: 'Nước giải khát', status: 'Active' },
];

export const PRODUCT_LINE_DEPENDENCIES: Record<string, string[]> = {
  U: [
    'Công thức G33 — Sữa tiệt trùng HNM',
    'Công thức G44 — Sữa tiệt trùng Meadow',
    '156 SKU Active',
  ],
};
