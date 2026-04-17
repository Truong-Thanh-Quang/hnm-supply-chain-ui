import type { SkuListItemDto, SkuDto } from '@/types/batch3';

/** Ảnh demo cho SKU — dùng Picsum với seed deterministic theo sku_code.
 *  Một vài SKU cố ý không có URL để demo placeholder state. */
export const MOCK_SKU_IMAGES: Record<string, string> = {
  AVTV66102BUG33: 'https://picsum.photos/seed/AVTV66102BUG33/400/400',
  MDBC00301DYG44: 'https://picsum.photos/seed/MDBC00301DYG44/400/400',
  HNMD00402BUG33: 'https://picsum.photos/seed/HNMD00402BUG33/400/400',
  NTTC00101BUN11: 'https://picsum.photos/seed/NTTC00101BUN11/400/400',
  BLTB00101BUB01: 'https://picsum.photos/seed/BLTB00101BUB01/400/400',
  FDMD00101BUG33: 'https://picsum.photos/seed/FDMD00101BUG33/400/400',
  MDBC00401DYG44: 'https://picsum.photos/seed/MDBC00401DYG44/400/400',
};

export const MOCK_SKU_LIST: SkuListItemDto[] = [
  { sku_code: 'AVTV66102BUG33', sku_display: 'AVT V66102 B U G33', product_name: 'Sữa tiệt trùng AVT hương dâu',   merchant_code: 'AVT', merchant_name: 'AVT',       product_line: 'U', product_line_name: 'Sữa tiệt trùng (UHT)', volume: 'B', volume_label: '110ml', formula_code: 'G33', status: 'Active',       has_bom: true  },
  { sku_code: 'MDBC00301DYG44', sku_display: 'MDB C003 01 D Y G44', product_name: 'Sữa chua MDB dâu',             merchant_code: 'MDB', merchant_name: 'Meadow',    product_line: 'Y', product_line_name: 'Sữa chua ăn (Yogurt)',  volume: 'D', volume_label: '180ml', formula_code: 'G44', status: 'Active',       has_bom: true  },
  { sku_code: 'HNMD00402BUG33', sku_display: 'HNM D004 02 B U G33', product_name: 'Sữa tiệt trùng HNM socola',   merchant_code: 'HNM', merchant_name: 'Hanoimilk', product_line: 'U', product_line_name: 'Sữa tiệt trùng (UHT)', volume: 'B', volume_label: '110ml', formula_code: 'G33', status: 'Active',       has_bom: true  },
  { sku_code: 'HNMD00501DPG55', sku_display: 'HNM D005 01 D P G55', product_name: 'Sữa thanh trùng HNM',         merchant_code: 'HNM', merchant_name: 'Hanoimilk', product_line: 'P', product_line_name: 'Sữa thanh trùng',      volume: 'D', volume_label: '180ml', formula_code: 'G55', status: 'Active',       has_bom: false },
  { sku_code: 'NTTC00101BUN11', sku_display: 'NTT C001 01 B U N11', product_name: 'Sữa UHT Nutifood',            merchant_code: 'NTT', merchant_name: 'Nutifood',  product_line: 'U', product_line_name: 'Sữa tiệt trùng (UHT)', volume: 'B', volume_label: '110ml', formula_code: 'N11', status: 'Active',       has_bom: true  },
  { sku_code: 'BLTB00101BUB01', sku_display: 'BLT B001 01 B U B01', product_name: 'Sữa UHT Bellat',              merchant_code: 'BLT', merchant_name: 'Bellat',    product_line: 'U', product_line_name: 'Sữa tiệt trùng (UHT)', volume: 'B', volume_label: '110ml', formula_code: 'B01', status: 'Active',       has_bom: true  },
  { sku_code: 'HNMN00101JYG44', sku_display: 'HNM N001 01 J Y G44', product_name: 'Sữa chua ăn HNM 70g',        merchant_code: 'HNM', merchant_name: 'Hanoimilk', product_line: 'Y', product_line_name: 'Sữa chua ăn (Yogurt)',  volume: 'J', volume_label: '70g',   formula_code: 'G44', status: 'Draft',        has_bom: false },
  { sku_code: 'FDMD00101BUG33', sku_display: 'FDM D001 01 B U G33', product_name: 'Sữa UHT FD Milk',             merchant_code: 'FDM', merchant_name: 'FD Milk',   product_line: 'U', product_line_name: 'Sữa tiệt trùng (UHT)', volume: 'B', volume_label: '110ml', formula_code: 'G33', status: 'Active',       has_bom: true  },
  { sku_code: 'HNMA00101KUG33', sku_display: 'HNM A001 01 K U G33', product_name: 'Sữa UHT HNM 100g',           merchant_code: 'HNM', merchant_name: 'Hanoimilk', product_line: 'U', product_line_name: 'Sữa tiệt trùng (UHT)', volume: 'K', volume_label: '100g',  formula_code: 'G33', status: 'Discontinued', has_bom: true  },
  { sku_code: 'MDBC00401DYG44', sku_display: 'MDB C004 01 D Y G44', product_name: 'Sữa chua MDB việt quất',      merchant_code: 'MDB', merchant_name: 'Meadow',    product_line: 'Y', product_line_name: 'Sữa chua ăn (Yogurt)',  volume: 'D', volume_label: '180ml', formula_code: 'G44', status: 'Active',       has_bom: false },
];

export const MOCK_SKU_DETAIL: SkuDto = {
  sku_code: 'AVTV66102BUG33',
  sku_display: 'AVT V66102 B U G33',
  product_name: 'Sữa tiệt trùng AVT hương dâu',
  product_code: 'V66102',
  formula_code: 'G33',
  formula_name: 'Sữa tiệt trùng HNM',
  merchant_code: 'AVT',
  merchant_name: 'AVT',
  product_line: 'U',
  product_line_name: 'Sữa tiệt trùng (UHT)',
  volume: 'B',
  volume_label: '110ml',
  is_override: false,
  override_reason: null,
  barcode: '8936042060028',
  barcode_type: 'EAN13',
  image_url: MOCK_SKU_IMAGES.AVTV66102BUG33 ?? null,
  status: 'Active',
  has_bom: true,
  created_by: 'admin@hnm.vn',
  created_at: '2025-02-15T09:00:00Z',
};
