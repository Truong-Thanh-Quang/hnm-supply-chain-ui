import type { VolumeDto } from '@/types/batch1';

export const MOCK_VOLUMES: VolumeDto[] = [
  { volume_code: 'B', volume_label: '110ml', units_per_carton: 48, kg_per_carton: 5.28, status: 'Active' },
  { volume_code: 'D', volume_label: '180ml', units_per_carton: 48, kg_per_carton: 8.64, status: 'Active' },
  { volume_code: 'J', volume_label: '70g', units_per_carton: 48, kg_per_carton: 3.36, status: 'Active' },
  { volume_code: 'K', volume_label: '100g', units_per_carton: 48, kg_per_carton: 4.80, status: 'Active' },
  { volume_code: 'A', volume_label: '50ml', units_per_carton: 48, kg_per_carton: 2.40, status: 'Active' },
  { volume_code: 'G', volume_label: '500ml', units_per_carton: 24, kg_per_carton: 12.00, status: 'Active' },
];

export const VOLUME_DEPENDENCIES: Record<string, string[]> = {
  B: ['264 SKU Active sử dụng thể tích B (110ml)'],
};

export function parseLabelToGrams(label: string): number | null {
  const m = label.match(/(\d+(?:\.\d+)?)/);
  if (!m) return null;
  return Number(m[1]);
}

export function computeKgPerCarton(label: string, unitsPerCarton: number): number | null {
  const grams = parseLabelToGrams(label);
  if (grams === null || !Number.isFinite(unitsPerCarton)) return null;
  return (grams * unitsPerCarton) / 1000;
}
