# D10+D16 — BATCH 5b + 6 + 7 (FINAL BATCHES)

3 batch cuối gộp 1 file vì scope nhỏ. Tổng: **8 screens**.

---

# ═══════════════════════════════════════════
# BATCH 5b — MIGRATION IMPORT WIZARD (1 screen)
# ═══════════════════════════════════════════

## D10: Scope

| # | Page ID | Page | Layout | Complexity |
|---|---------|------|--------|-----------|
| 1 | S02 | MigrationImportWizard | 4-step wizard | Medium |

**Logic (SR-F202):** Import CSV multi-entity. Dependency order: Merchant → ProductLine → Volume → UoM → Material → Supplier → Formula → SKU → BOM.

## D16: Prompt

```
Tạo MigrationImportWizard — 4-step wizard import dữ liệu từ CSV.

Sidebar active: (không có menu item — truy cập qua /migration, chỉ ItAdmin)
Breadcrumb: Trang chủ > Hệ thống > Import dữ liệu
PageHeader: "Import dữ liệu từ CSV"

═══ STEP INDICATOR ═══

4 steps horizontal: [1. Chọn entity] → [2. Tải file] → [3. Xem trước] → [4. Hoàn tất]

═══ STEP 1 — CHỌN ENTITY ═══

FormSection card, title "Chọn loại dữ liệu"

Grid 3 cột cards (clickable):
  Merchant (13 TN) | ProductLine (6 dòng) | Volume (18+)
  UoM (15+) | Material (200+) | Supplier (20-50)
  Formula + Lines (50+) | SKU (361) | BOM + Lines (361)

Each card (bg surface-container-lowest rounded-xl padding 16 cursor-pointer hover shadow-cloud-sm):
  Icon top (Database/Beaker/Package/etc) color primary 24px
  Title text-sm font-semibold: entity name VN
  Description text-xs muted: "~N records"
  Badge dependency: nếu có prerequisites chưa import → badge warning "Cần import Merchant trước"

Selected card: border 2px primary, bg primary-fixed

Footer: [Tiếp theo →] primary (disabled until selection)

═══ STEP 2 — TẢI FILE ═══

FormSection card:
  Upload zone: drag-drop hoặc click. Accept .csv max 5MB.
  Template download: "[Tải template {entity}.csv]" ghost primary link
  Format hint (bg surface-container-low rounded padding 12):
    Cột bắt buộc theo entity selected. VD Material: material_code | material_name | category | unit | safety_stock

Footer: [← Quay lại] + [Tiếp theo →]

═══ STEP 3 — XEM TRƯỚC ═══

Summary: "{N} dòng · {M} hợp lệ · {E} lỗi"

Nếu lỗi: error banner + table preview với row lỗi highlight error-container.
Nếu OK: table preview 10 dòng đầu + "[Xem tất cả N dòng]" expand.

Validation rules mock: unique check, required fields, FK references.

Footer: [← Quay lại] + [Import {M} dòng] primary (disabled nếu lỗi > 0)

═══ STEP 4 — HOÀN TẤT ═══

Success state centered:
  Icon CheckCircle success 48
  Title "Import thành công!"
  Description "{M} {entity} đã được tạo."
  Buttons: [Xem danh sách] primary + [Import thêm] secondary (reset wizard)
```

---

# ═══════════════════════════════════════════
# BATCH 6 — DASHBOARDS + REPORTS (3 screens)
# ═══════════════════════════════════════════

## D10: Scope

| # | Page ID | Page | Layout | Complexity |
|---|---------|------|--------|-----------|
| 1 | S03 | DashboardPage | Grid metric cards + charts | Medium |
| 2 | S04 | ReportFormulaPage | Summary table + chart | Medium |
| 3 | S05 | ReportPlanPage | Summary table + export | Medium |

## D10: Sample Data

```typescript
// src/mocks/dashboard.ts

export const MOCK_DASHBOARD = {
  metrics: {
    total_skus: 361,
    active_skus: 348,
    total_materials: 87,
    low_stock_count: 5,
    active_formulas: 35,
    active_boms: 340,
    plans_this_month: 4,
    sync_success_rate: 98.5,
  },
  sku_by_merchant: [
    { merchant: 'HNM', count: 120 },
    { merchant: 'MDB', count: 65 },
    { merchant: 'AVT', count: 42 },
    { merchant: 'NTT', count: 38 },
    { merchant: 'BLT', count: 30 },
    { merchant: 'Others', count: 66 },
  ],
  material_by_category: [
    { category: 'NL_Chinh', count: 25, label: 'NL chính' },
    { category: 'Phu_Gia', count: 18, label: 'Phụ gia' },
    { category: 'Bao_Bi', count: 44, label: 'Bao bì' },
  ],
  low_stock_materials: [
    { material_code: 'N1-SB12', material_name: 'Sữa bột gầy', current: 250, safety: 300, gap: -50 },
    { material_code: 'N2-PG02', material_name: 'Hương liệu vanilla', current: 8, safety: 10, gap: -2 },
    { material_code: 'N3-OH01', material_name: 'Ống hút giấy', current: 15000, safety: 30000, gap: -15000 },
    { material_code: 'N1-CA01', material_name: 'Cacao bột', current: 0, safety: 100, gap: -100 },
    { material_code: 'N2-VT01', material_name: 'Vitamin D3 premix', current: 12, safety: 15, gap: -3 },
  ],
};
```

## D16: Prompt 1 — DashboardPage (S03)

```
Tạo DashboardPage — tổng quan hệ thống.

Sidebar active: (không có item cụ thể — highlight group "BÁO CÁO" nếu cần, hoặc không highlight)
Route: /reports/dashboard
Breadcrumb: Trang chủ > Tổng quan
PageHeader: "Tổng quan hệ thống" + text-sm muted: "Cập nhật: {now}"

═══ ROW 1 — METRIC CARDS (grid 4 cột gap 16) ═══

4 cards (bg surface-container-lowest rounded-xl padding 20):

Card 1: icon Package primary
  Label "SKU hoạt động" text-xs muted uppercase
  Value "{active_skus}" font-display text-[36px] font-bold
  Subtitle "/ {total_skus} tổng" text-sm muted

Card 2: icon Layers primary
  Label "NVL"
  Value "{total_materials}"
  Badge alert: "{low_stock_count} dưới tồn an toàn" (bg error-container text error text-xs rounded padding 2 8)

Card 3: icon Beaker primary
  Label "Công thức Active"
  Value "{active_formulas}"

Card 4: icon FileCheck primary
  Label "BOM Active"
  Value "{active_boms}"
  Subtitle "/ {total_skus} SKU" muted

═══ ROW 2 — CHARTS (grid 2 cột gap 16) ═══

Chart 1 (bg surface-container-lowest rounded-xl padding 20):
  Title "SKU theo Thương nhân" text-lg font-semibold font-display
  Bar chart horizontal (dùng recharts hoặc div bars):
    6 bars: HNM 120, MDB 65, AVT 42, NTT 38, BLT 30, Others 66
    Bar color: primary gradient

Chart 2:
  Title "NVL theo Nhóm"
  Donut/Pie chart 3 segments: NL chính 25 (blue), Phụ gia 18 (violet), Bao bì 44 (orange)
  Legend below

═══ ROW 3 — LOW STOCK TABLE ═══

FormSection card, title "NVL dưới tồn an toàn" + Badge "{low_stock_count}" error

Table zebra-less 5 cột:
  | Mã NVL | Tên | Tồn hiện tại | Tồn an toàn | Thiếu |

  Cột "Thiếu": text error font-bold (negative number)
  Row click → navigate /materials/{code}

Data: MOCK_DASHBOARD.low_stock_materials (5 rows)
```

## D16: Prompt 2 — ReportFormulaPage (S04)

```
Tạo ReportFormulaPage — tổng quan Công thức + SKU.

Sidebar active: "Tổng quan Công thức"
Route: /reports/formula-overview
Breadcrumb: Trang chủ > Báo cáo > Tổng quan Công thức
PageHeader: "Tổng quan Công thức & SKU"

═══ SUMMARY CARDS (grid 3 cột) ═══

Card 1: "Tổng Công thức" → {count} (breakdown: Active/Draft/Deprecated)
Card 2: "Tổng SKU" → {count} (breakdown: Active/Draft/Discontinued)
Card 3: "Tỷ lệ BOM hoàn thiện" → "{pct}%" (SKU có BOM / tổng SKU Active)

═══ TABLE — Formula × SKU count ═══

Table zebra-less:
  | Thương nhân | Số CT Active | Số CT Draft | Số SKU Active | Số SKU chưa BOM |

  Group by merchant. Footer tổng.

Data: aggregate từ mock formulas + skus.

Button [Xuất Excel] secondary top-right.
```

## D16: Prompt 3 — ReportPlanPage (S05)

```
Tạo ReportPlanPage — báo cáo tổng hợp KHSX.

Sidebar active: "Báo cáo KHSX"
Route: /reports/plan
Breadcrumb: Trang chủ > Báo cáo > Báo cáo KHSX
PageHeader: "Báo cáo Kế hoạch Sản xuất" + [Xuất Excel] secondary

═══ FILTER ═══

DateRange: "Từ ngày" + "Đến ngày" (default: tháng hiện tại)
Select "Group by": Thương nhân / SKU / Tuần

═══ TABLE ═══

Dynamic columns theo group by:

Group by Thương nhân:
  | Thương nhân | Số KH Tuần | Tổng SKU lines | Tổng sản lượng (tấn) |

Group by SKU:
  | SKU | Tên SP | Thương nhân | Tổng sản lượng (tấn) | Số tuần xuất hiện |

Group by Tuần:
  | Tuần | Trạng thái | Số SKU | Tổng sản lượng (tấn) | Variance vs Tháng |

Footer tổng. Data aggregate từ mock production plans.
```

---

# ═══════════════════════════════════════════
# BATCH 7 — GOVERNANCE + AUTH (5 screens)
# ═══════════════════════════════════════════

## D10: Scope

| # | Page ID | Page | Layout | Complexity |
|---|---------|------|--------|-----------|
| 1 | L12 | AuditTrailListPage | List Page with filters | Medium |
| 2 | L13 | SystemConfigListPage | Key-value table editable | Low |
| 3 | L14 | SyncLogListPage | List Page read-only | Low |
| 4 | — | LoginPage | Full-page centered | Low |
| 5 | — | ErrorPages (403/404/500) | Full-page centered | Low |

## D10: Sample Data

```typescript
// src/mocks/audit.ts

export const MOCK_AUDIT_TRAILS = [
  { audit_id: 1001, entity_name: 'Material', record_id: 'N1-SB11', action: 'Update', field_name: 'safety_stock', old_value: '400', new_value: '500', changed_by: 'manager@hnm.vn', changed_at: '2026-04-16T06:30:00Z', source: 'USER' },
  { audit_id: 1002, entity_name: 'Material', record_id: 'N1-SB11', action: 'Update', field_name: 'current_stock_qty', old_value: '1100', new_value: '1250', changed_by: 'SYSTEM', changed_at: '2026-04-16T06:30:00Z', source: 'SYSTEM' },
  { audit_id: 1003, entity_name: 'ProductionPlanWeek', record_id: 'PLAN-2026-W15', action: 'Update', field_name: 'status', old_value: 'Draft', new_value: 'Active', changed_by: 'manager@hnm.vn', changed_at: '2026-04-08T10:30:00Z', source: 'USER' },
  { audit_id: 1004, entity_name: 'SKU', record_id: 'AVTV66102BUG33', action: 'Create', field_name: null, old_value: null, new_value: null, changed_by: 'admin@hnm.vn', changed_at: '2025-02-15T09:00:00Z', source: 'USER' },
  { audit_id: 1005, entity_name: 'Formula', record_id: 'G99', action: 'Update', field_name: 'status', old_value: 'Active', new_value: 'Deprecated', changed_by: 'manager@hnm.vn', changed_at: '2026-03-20T14:00:00Z', source: 'USER' },
  { audit_id: 1006, entity_name: 'BOM', record_id: 'BOM-001', action: 'Update', field_name: 'status', old_value: 'Draft', new_value: 'Active', changed_by: 'manager@hnm.vn', changed_at: '2025-02-28T16:00:00Z', source: 'USER' },
];

// src/mocks/system-config.ts

export const MOCK_SYSTEM_CONFIG = [
  { key: 'cfg_sync_interval_minutes', value: '15', description: 'Chu kỳ batch sync Zoho (phút)', editable: true },
  { key: 'cfg_daily_snapshot_time', value: '06:00', description: 'Giờ chốt tồn đầu ngày (ICT)', editable: true },
  { key: 'cfg_sync_log_retention_days', value: '90', description: 'Lưu SyncLog bao lâu (ngày)', editable: true },
  { key: 'cfg_max_retry_count', value: '5', description: 'Số lần retry sync tối đa', editable: true },
  { key: 'cfg_default_loss_rate', value: '0.01', description: 'Tỷ lệ hao hụt mặc định (1%)', editable: true },
  { key: 'cfg_app_version', value: '1.0.0', description: 'Phiên bản hệ thống', editable: false },
  { key: 'cfg_zoho_org_id', value: 'xxxxxxxx', description: 'Zoho Organization ID', editable: true },
];

// src/mocks/sync-logs.ts

export const MOCK_SYNC_LOGS = [
  { sync_id: 5001, entity_name: 'Material', record_id: 'N1-SB11', direction: 'PULL', status: 'SUCCESS', response_code: 200, duration_ms: 320, retry_count: 0, created_at: '2026-04-16T06:30:00Z' },
  { sync_id: 5002, entity_name: 'Material', record_id: 'N1-SB12', direction: 'PULL', status: 'SUCCESS', response_code: 200, duration_ms: 280, retry_count: 0, created_at: '2026-04-16T06:30:01Z' },
  { sync_id: 5003, entity_name: 'Material', record_id: 'N2-PG01', direction: 'PUSH', status: 'FAILED', response_code: 500, duration_ms: 5200, retry_count: 5, created_at: '2026-04-15T14:00:00Z' },
  { sync_id: 5004, entity_name: 'Material', record_id: 'N2-PG01', direction: 'PUSH', status: 'SUCCESS', response_code: 200, duration_ms: 450, retry_count: 0, created_at: '2026-04-15T15:00:00Z' },
];
```

## D16: Prompt 1 — AuditTrailListPage (L12)

```
Tạo AuditTrailListPage — nhật ký thay đổi, read-only.

Sidebar active: "Nhật ký thay đổi"
Route: /audit
Breadcrumb: Trang chủ > Nhật ký thay đổi
PageHeader: "Nhật ký thay đổi"

FILTER BAR:
  Select "Entity" min-w 160 (16 entity names)
  Select "Action" min-w 120 (Create / Update / Delete)
  Select "Source" min-w 120 (USER / SYSTEM)
  UnderlineInput "Người thực hiện" placeholder "email..."
  DateRange: "Từ ngày" + "Đến ngày"

TABLE zebra-less 8 cột:
  | # | Entity | Record | Action | Trường | Cũ | Mới | Người | Thời gian | Nguồn |

  Cột "Action": badge nhỏ:
    Create → bg success-container text success
    Update → bg info-container text info
    Delete → bg error-container text error
  Cột "Cũ/Mới": max-w 200 truncate, tooltip full value
  Cột "Nguồn": "USER" hoặc "SYSTEM" badge muted
  Cột "Thời gian": format DD/MM/YYYY HH:mm (ICT)

  Read-only — no row actions, no edit.

Data: MOCK_AUDIT_TRAILS. Sort default: changed_at DESC.
Pagination: 50/page.
```

## D16: Prompt 2 — SystemConfigListPage (L13)

```
Tạo SystemConfigListPage — cấu hình hệ thống key-value. Chỉ ItAdmin edit.

Sidebar active: (trong group HỆ THỐNG)
Route: /system/config
Breadcrumb: Trang chủ > Hệ thống > Cấu hình
PageHeader: "Cấu hình hệ thống"

TABLE zebra-less 4 cột (bg surface-container-lowest rounded-xl):
  | Tham số | Giá trị | Mô tả | Thao tác |

  Cột "Tham số": font-mono text-sm
  Cột "Giá trị":
    editable=true: UnderlineInput inline (click to edit, blur to save)
    editable=false: text readonly bg surface-container opacity 60
  Cột "Mô tả": text-sm muted
  Cột "Thao tác": editable=true → Button [Lưu] ghost primary (visible after change)

Data: MOCK_SYSTEM_CONFIG (7 rows).
On save: Toast success "Đã cập nhật {key}".

Warning banner top (bg warning-container border-l-3 warning padding 12):
  "Thay đổi cấu hình có thể ảnh hưởng hoạt động hệ thống. Cần xác nhận trước khi lưu."
```

## D16: Prompt 3 — SyncLogListPage (L14)

```
Tạo SyncLogListPage — nhật ký đồng bộ Zoho, read-only.

Route: /system/sync-log
Breadcrumb: Trang chủ > Hệ thống > Nhật ký đồng bộ
PageHeader: "Nhật ký đồng bộ Zoho"

FILTER:
  Select "Entity" (Material / Merchant / SKU)
  Select "Direction" (PUSH / PULL)
  Select "Status" (SUCCESS / FAILED / SKIP)
  DateRange

TABLE zebra-less 8 cột:
  | # | Entity | Record | Hướng | Status | Response | Duration | Retry | Thời gian |

  Cột "Hướng": PUSH → badge "↑ PUSH" info / PULL → badge "↓ PULL" muted
  Cột "Status":
    SUCCESS → GlowStatusBadge variant custom (bg success-container text success)
    FAILED → bg error-container text error
    SKIP → bg surface-container-high text muted
  Cột "Duration": "{duration_ms}ms" right-aligned. > 5000 → text warning
  Cột "Retry": retry_count. > 0 → text warning

Data: MOCK_SYNC_LOGS. Pagination 50/page. Sort: created_at DESC.
```

## D16: Prompt 4 — LoginPage

```
Tạo LoginPage — full-page centered, Google Workspace SSO.

Route: /login (NO AppShell — full page)

Centered card (max-w 400 bg surface-container-lowest rounded-xl padding 32 shadow-cloud-lg):

  Logo "HNM" font-display text-[36px] font-bold color primary center
  Subtitle "Chuỗi cung ứng" text-sm muted center margin-bottom 32

  Button [Đăng nhập bằng Google] full-width:
    bg surface-container-lowest border ghost hover surface-container-high
    padding 12 rounded-lg flex items-center justify-center gap 12
    Google icon SVG 20px (4 colors) + text "Đăng nhập bằng Google" font-medium

  Caption text-xs muted center margin-top 24:
    "Sử dụng tài khoản Google Workspace (@hnm.vn)"

  Footer text-xs muted center margin-top 40:
    "© 2026 Hanoimilk · Supply Chain Digital Foundation v1.0"

onClick: mock → console.log('Google SSO login') → navigate /
```

## D16: Prompt 5 — Error Pages (403/404/500)

```
Tạo 3 error pages — full-page centered, no AppShell.

═══ 403 FORBIDDEN ═══
Route: /403
  Icon ShieldAlert error 48
  Title font-display 28 bold: "Không có quyền truy cập"
  Description text-sm muted: "Tài khoản của bạn không được phép xem trang này."
  Button [Về trang chủ] primary

═══ 404 NOT FOUND ═══
Route: /404
  Icon Search muted 48
  Title: "Không tìm thấy trang"
  Description: "Trang bạn tìm không tồn tại hoặc đã bị di chuyển."
  Button [Về trang chủ] primary

═══ 500 ERROR ═══
Route: /500
  Icon AlertTriangle error 48
  Title: "Lỗi hệ thống"
  Description: "Đã xảy ra lỗi. Vui lòng thử lại sau hoặc liên hệ IT Admin."
  Buttons: [Thử lại] primary + [Về trang chủ] secondary

All pages: bg app-gradient, card centered max-w 480 padding 40.
```

---

## BUILD ORDER TỔNG HỢP

```
Batch 5b: MigrationImportWizard → route /migration
Batch 6:  DashboardPage → /reports/dashboard
          ReportFormulaPage → /reports/formula-overview
          ReportPlanPage → /reports/plan
Batch 7:  AuditTrailListPage → /audit
          SystemConfigListPage → /system/config
          SyncLogListPage → /system/sync-log
          LoginPage → /login
          ErrorPages → /403, /404, /500
```

Tất cả dùng mock data, CSS variables từ tokens.css, shared components đã build.
