import { useQuery } from '@tanstack/react-query';
import { MOCK_VOLUMES } from '@/mocks/volumes';
import type { EntityStatus, VolumeDto } from '@/types/batch1';

export interface VolumeFilters {
  status?: EntityStatus | 'all';
  search?: string;
}

function applyFilters(rows: VolumeDto[], filters?: VolumeFilters): VolumeDto[] {
  let out = rows;
  if (filters?.status && filters.status !== 'all') {
    out = out.filter((r) => r.status === filters.status);
  }
  if (filters?.search) {
    const q = filters.search.trim().toLowerCase();
    if (q) {
      out = out.filter(
        (r) =>
          r.volume_code.toLowerCase().includes(q) ||
          r.volume_label.toLowerCase().includes(q)
      );
    }
  }
  return out;
}

export function useVolumes(filters?: VolumeFilters) {
  return useQuery({
    queryKey: ['volumes', filters ?? null],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 300));
      return applyFilters(MOCK_VOLUMES, filters);
    },
  });
}
