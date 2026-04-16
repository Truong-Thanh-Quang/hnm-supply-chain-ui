export type SyncDirection = 'PUSH' | 'PULL';
export type SyncStatus = 'SUCCESS' | 'FAILED' | 'SKIP';

export interface SyncLogDto {
  sync_id: number;
  entity_name: string;
  record_id: string;
  direction: SyncDirection;
  status: SyncStatus;
  response_code: number;
  duration_ms: number;
  retry_count: number;
  created_at: string;
}

export const MOCK_SYNC_LOGS: SyncLogDto[] = [
  {
    sync_id: 5001,
    entity_name: 'Material',
    record_id: 'N1-SB11',
    direction: 'PULL',
    status: 'SUCCESS',
    response_code: 200,
    duration_ms: 320,
    retry_count: 0,
    created_at: '2026-04-16T06:30:00Z',
  },
  {
    sync_id: 5002,
    entity_name: 'Material',
    record_id: 'N1-SB12',
    direction: 'PULL',
    status: 'SUCCESS',
    response_code: 200,
    duration_ms: 280,
    retry_count: 0,
    created_at: '2026-04-16T06:30:01Z',
  },
  {
    sync_id: 5003,
    entity_name: 'Material',
    record_id: 'N2-PG01',
    direction: 'PUSH',
    status: 'FAILED',
    response_code: 500,
    duration_ms: 5200,
    retry_count: 5,
    created_at: '2026-04-15T14:00:00Z',
  },
  {
    sync_id: 5004,
    entity_name: 'Material',
    record_id: 'N2-PG01',
    direction: 'PUSH',
    status: 'SUCCESS',
    response_code: 200,
    duration_ms: 450,
    retry_count: 0,
    created_at: '2026-04-15T15:00:00Z',
  },
];
