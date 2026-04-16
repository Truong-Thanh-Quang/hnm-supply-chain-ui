export interface SystemConfigDto {
  key: string;
  value: string;
  description: string;
  editable: boolean;
}

export const MOCK_SYSTEM_CONFIG: SystemConfigDto[] = [
  {
    key: 'cfg_sync_interval_minutes',
    value: '15',
    description: 'Chu kỳ batch sync Zoho (phút)',
    editable: true,
  },
  {
    key: 'cfg_daily_snapshot_time',
    value: '06:00',
    description: 'Giờ chốt tồn đầu ngày (ICT)',
    editable: true,
  },
  {
    key: 'cfg_sync_log_retention_days',
    value: '90',
    description: 'Lưu SyncLog bao lâu (ngày)',
    editable: true,
  },
  {
    key: 'cfg_max_retry_count',
    value: '5',
    description: 'Số lần retry sync tối đa',
    editable: true,
  },
  {
    key: 'cfg_default_loss_rate',
    value: '0.01',
    description: 'Tỷ lệ hao hụt mặc định (1%)',
    editable: true,
  },
  {
    key: 'cfg_app_version',
    value: '1.0.0',
    description: 'Phiên bản hệ thống',
    editable: false,
  },
  {
    key: 'cfg_zoho_org_id',
    value: 'xxxxxxxx',
    description: 'Zoho Organization ID',
    editable: true,
  },
];
