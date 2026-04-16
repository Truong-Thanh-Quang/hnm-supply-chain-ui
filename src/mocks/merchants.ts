import type { MerchantDto } from '@/types/batch1';

export const MOCK_MERCHANTS: MerchantDto[] = [
  { merchant_code: 'HNM', merchant_name: 'Hanoimilk', status: 'Active' },
  { merchant_code: 'MDB', merchant_name: 'Meadow', status: 'Active' },
  { merchant_code: 'NTT', merchant_name: 'Nutifood', status: 'Active' },
  { merchant_code: 'BLT', merchant_name: 'Bellat', status: 'Active' },
  { merchant_code: 'FDM', merchant_name: 'FD Milk', status: 'Active' },
  { merchant_code: 'NTR', merchant_name: 'Nutri', status: 'Active' },
  { merchant_code: 'HDU', merchant_name: 'HDU', status: 'Active' },
  { merchant_code: 'DHN', merchant_name: 'DHN', status: 'Active' },
  { merchant_code: 'AVT', merchant_name: 'AVT', status: 'Active' },
  { merchant_code: 'FRM', merchant_name: 'FRM', status: 'Active' },
  { merchant_code: 'NAM', merchant_name: 'NAM', status: 'Active' },
  { merchant_code: 'AMM', merchant_name: 'AMM', status: 'Active' },
  { merchant_code: 'ASM', merchant_name: 'ASM', status: 'Active' },
];

export const MERCHANT_DEPENDENCIES: Record<string, string[]> = {
  HNM: [
    'Công thức G33 — Sữa tiệt trùng HNM',
    'Công thức G44 — Sữa chua HNM',
    'Công thức G55 — Sữa thanh trùng HNM',
  ],
};
