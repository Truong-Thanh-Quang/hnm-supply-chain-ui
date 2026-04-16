export type AuditAction = 'Create' | 'Update' | 'Delete';
export type AuditSource = 'USER' | 'SYSTEM';

export interface AuditTrailDto {
  audit_id: number;
  entity_name: string;
  record_id: string;
  action: AuditAction;
  field_name: string | null;
  old_value: string | null;
  new_value: string | null;
  changed_by: string;
  changed_at: string;
  source: AuditSource;
}

export const MOCK_AUDIT_TRAILS: AuditTrailDto[] = [
  {
    audit_id: 1001,
    entity_name: 'Material',
    record_id: 'N1-SB11',
    action: 'Update',
    field_name: 'safety_stock',
    old_value: '400',
    new_value: '500',
    changed_by: 'manager@hnm.vn',
    changed_at: '2026-04-16T06:30:00Z',
    source: 'USER',
  },
  {
    audit_id: 1002,
    entity_name: 'Material',
    record_id: 'N1-SB11',
    action: 'Update',
    field_name: 'current_stock_qty',
    old_value: '1100',
    new_value: '1250',
    changed_by: 'SYSTEM',
    changed_at: '2026-04-16T06:30:00Z',
    source: 'SYSTEM',
  },
  {
    audit_id: 1003,
    entity_name: 'ProductionPlanWeek',
    record_id: 'PLAN-2026-W15',
    action: 'Update',
    field_name: 'status',
    old_value: 'Draft',
    new_value: 'Active',
    changed_by: 'manager@hnm.vn',
    changed_at: '2026-04-08T10:30:00Z',
    source: 'USER',
  },
  {
    audit_id: 1004,
    entity_name: 'SKU',
    record_id: 'AVTV66102BUG33',
    action: 'Create',
    field_name: null,
    old_value: null,
    new_value: null,
    changed_by: 'admin@hnm.vn',
    changed_at: '2025-02-15T09:00:00Z',
    source: 'USER',
  },
  {
    audit_id: 1005,
    entity_name: 'Formula',
    record_id: 'G99',
    action: 'Update',
    field_name: 'status',
    old_value: 'Active',
    new_value: 'Deprecated',
    changed_by: 'manager@hnm.vn',
    changed_at: '2026-03-20T14:00:00Z',
    source: 'USER',
  },
  {
    audit_id: 1006,
    entity_name: 'BOM',
    record_id: 'BOM-001',
    action: 'Update',
    field_name: 'status',
    old_value: 'Draft',
    new_value: 'Active',
    changed_by: 'manager@hnm.vn',
    changed_at: '2025-02-28T16:00:00Z',
    source: 'USER',
  },
];
