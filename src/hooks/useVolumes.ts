import { useQuery } from '@tanstack/react-query';
import { MOCK_VOLUMES } from '@/mocks/volumes';
import type { EntityStatus, VolumeDto } from '@/types/batch1';

export interface VolumeFilters {
  status?: EntityStatus | 'all';
}

function applyFilters(rows: VolumeDto[], filters?: VolumeFilters): VolumeDto[] {
  if (!filters?.status || filters.status === 'all') return rows;
  return rows.filter((r) => r.status === filters.status);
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
