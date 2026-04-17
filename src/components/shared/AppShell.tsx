import { useMemo, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Database,
  Factory,
  ClipboardList,
  BarChart3,
  Settings,
  ChevronDown,
  Bell,
  HelpCircle,
  UserCircle2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ROUTES } from '@/lib/routes';

interface MenuItem {
  label: string;
  to: string;
}

interface MenuGroup {
  id: string;
  label: string;
  Icon: React.ElementType;
  iconFilled: boolean;
  iconAccent: 'indigo' | 'slate';
  items: MenuItem[];
  defaultExpanded?: boolean;
}

const MENU: MenuGroup[] = [
  {
    id: 'du-lieu-nen',
    label: 'DỮ LIỆU NỀN',
    Icon: Database,
    iconFilled: true,
    iconAccent: 'indigo',
    defaultExpanded: true,
    items: [
      { label: 'Thương nhân', to: ROUTES.merchants },
      { label: 'Đơn vị tính', to: ROUTES.uoms },
      { label: 'Nhà cung cấp', to: ROUTES.suppliers },
      { label: 'Thể tích', to: ROUTES.volumes },
      { label: 'Dòng sản phẩm', to: ROUTES.productLines },
      { label: 'Nguyên vật liệu', to: ROUTES.materials },
      { label: 'Công thức', to: ROUTES.formulas },
      { label: 'SKU', to: ROUTES.skus },
      { label: 'Định mức vật tư', to: ROUTES.boms },
    ],
  },
  {
    id: 'kh-san-xuat',
    label: 'KH SẢN XUẤT',
    Icon: Factory,
    iconFilled: false,
    iconAccent: 'slate',
    items: [
      { label: 'KH Tháng', to: ROUTES.plansMonths },
      { label: 'KH Tuần', to: ROUTES.plansWeeks },
    ],
  },
  {
    id: 'nhu-cau-nvl',
    label: 'NHU CẦU NVL',
    Icon: ClipboardList,
    iconFilled: false,
    iconAccent: 'slate',
    items: [{ label: 'Tính NVL', to: ROUTES.materialDemand }],
  },
  {
    id: 'bao-cao',
    label: 'BÁO CÁO',
    Icon: BarChart3,
    iconFilled: false,
    iconAccent: 'slate',
    items: [
      { label: 'Tổng quan Công thức', to: ROUTES.reportsFormulaOverview },
      { label: 'Báo cáo KHSX', to: ROUTES.reportsProductionPlan },
    ],
  },
  {
    id: 'he-thong',
    label: 'HỆ THỐNG',
    Icon: Settings,
    iconFilled: false,
    iconAccent: 'slate',
    items: [{ label: 'Nhật ký thay đổi', to: ROUTES.audit }],
  },
];

function Sidebar() {
  const { pathname } = useLocation();

  const initiallyExpanded = useMemo(() => {
    const set = new Set<string>();
    MENU.forEach((g) => {
      if (g.defaultExpanded) set.add(g.id);
      if (g.items.some((i) => pathname.startsWith(i.to))) set.add(g.id);
    });
    return set;
  }, [pathname]);

  const [expanded, setExpanded] = useState<Set<string>>(initiallyExpanded);

  const toggle = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <aside
      className="glass-sidebar fixed left-0 top-0 bottom-0 z-30 flex flex-col"
      style={{
        width: 'var(--sidebar-width)',
        padding: 'var(--sidebar-padding-y) var(--sidebar-padding-x)',
      }}
    >
      <div className="flex items-center gap-2.5 px-2 py-3 mb-2">
        <div
          className="flex items-center justify-center flex-shrink-0 rounded-lg"
          style={{
            width: 36,
            height: 36,
            background: 'var(--primary-container)',
            color: 'var(--primary)',
          }}
          aria-hidden
        >
          <Factory style={{ width: 20, height: 20 }} strokeWidth={2} />
        </div>
        <div className="flex flex-col leading-tight">
          <div
            className="text-base font-bold"
            style={{
              fontFamily: 'var(--font-display)',
              color: 'var(--on-surface)',
              letterSpacing: '-0.01em',
            }}
          >
            Hanoimilk
          </div>
          <div
            className="text-[11px]"
            style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}
          >
            Hệ thống cung ứng
          </div>
        </div>
      </div>

      <nav className="flex flex-col flex-1 overflow-y-auto" style={{ gap: 'var(--sidebar-group-gap)' }}>
        {MENU.map((group) => {
          const isOpen = expanded.has(group.id);
          const iconColor = group.iconAccent === 'indigo' ? 'var(--primary)' : 'var(--on-surface-muted)';
          return (
            <div key={group.id} className="flex flex-col">
              <button
                type="button"
                onClick={() => toggle(group.id)}
                className="flex items-center w-full rounded-lg px-3 text-left transition-colors"
                style={{
                  height: 'var(--sidebar-item-height)',
                  color: 'var(--sidebar-text-inactive)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--sidebar-hover-bg)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                }}
                aria-expanded={isOpen}
              >
                <group.Icon
                  className="flex-shrink-0"
                  style={{
                    width: 20,
                    height: 20,
                    marginRight: 12,
                    color: iconColor,
                    fill: group.iconFilled ? iconColor : 'none',
                    strokeWidth: group.iconFilled ? 0 : 2,
                  }}
                  aria-hidden
                />
                <span
                  className="flex-1 text-[14px] font-bold uppercase"
                  style={{ letterSpacing: '0.02em', fontFamily: 'var(--font-body)' }}
                >
                  {group.label}
                </span>
                <ChevronDown
                  className="flex-shrink-0 transition-transform"
                  style={{
                    width: 16,
                    height: 16,
                    color: 'var(--on-surface-muted)',
                    transform: isOpen ? 'rotate(0deg)' : 'rotate(-90deg)',
                  }}
                  aria-hidden
                />
              </button>

              {isOpen && (
                <div className="flex flex-col py-1">
                  {group.items.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end
                      className="flex items-center text-[14px] transition-colors"
                      style={({ isActive }) => ({
                        height: 'var(--sidebar-subitem-height)',
                        margin: '0 12px',
                        paddingLeft: 'calc(var(--sidebar-subitem-indent) - 12px)',
                        paddingRight: 12,
                        borderRadius: 8,
                        fontFamily: 'var(--font-body)',
                        fontWeight: isActive ? 500 : 400,
                        background: isActive ? 'var(--sidebar-active-bg)' : 'transparent',
                        color: isActive ? 'var(--sidebar-active-text)' : 'var(--sidebar-subitem-inactive)',
                      })}
                      onMouseEnter={(e) => {
                        if (!e.currentTarget.style.background.includes('sidebar-active-bg')) {
                          const cs = window.getComputedStyle(e.currentTarget);
                          const activeBg = getComputedStyle(document.documentElement).getPropertyValue('--sidebar-active-bg').trim();
                          if (!cs.backgroundColor || !cs.backgroundColor.includes(activeBg)) {
                            e.currentTarget.dataset.prevBg = e.currentTarget.style.background;
                            if (e.currentTarget.style.background === '' || e.currentTarget.style.background === 'transparent') {
                              e.currentTarget.style.background = 'var(--sidebar-hover-bg)';
                            }
                          }
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (e.currentTarget.dataset.prevBg !== undefined) {
                          e.currentTarget.style.background = e.currentTarget.dataset.prevBg;
                          delete e.currentTarget.dataset.prevBg;
                        }
                      }}
                    >
                      {item.label}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div
        className="flex items-center gap-2.5 px-2 py-3 mt-2"
        style={{ color: 'var(--on-surface)' }}
      >
        <UserCircle2
          className="flex-shrink-0"
          style={{ width: 36, height: 36, color: 'var(--on-surface-muted)' }}
        />
        <div className="flex flex-col leading-tight min-w-0">
          <div className="text-sm font-medium truncate" style={{ fontFamily: 'var(--font-body)' }}>
            Quản trị viên
          </div>
          <div
            className="text-xs truncate"
            style={{ color: 'var(--on-surface-muted)', fontFamily: 'var(--font-body)' }}
          >
            admin@hanoimilk.com
          </div>
        </div>
      </div>
    </aside>
  );
}

function Topbar() {
  const { pathname } = useLocation();
  const currentLabel = useMemo(() => {
    for (const group of MENU) {
      const match = group.items.find((i) => pathname.startsWith(i.to));
      if (match) return match.label;
    }
    return null;
  }, [pathname]);

  return (
    <header
      className="sticky top-0 z-20 flex items-center gap-3 px-8"
      style={{
        height: 'var(--topbar-height)',
        background: 'var(--topbar-bg)',
      }}
    >
      <div className="flex items-center gap-3" style={{ fontFamily: 'var(--font-body)' }}>
        <span
          className="text-sm font-semibold"
          style={{ color: 'var(--on-surface)', letterSpacing: '-0.01em' }}
        >
          Hanoimilk SCM
        </span>
        {currentLabel && (
          <>
            <span
              aria-hidden
              style={{ width: 1, height: 18, background: 'var(--outline-variant)' }}
            />
            <span
              className="text-sm font-medium"
              style={{
                color: 'var(--primary)',
                borderBottom: '2px solid var(--primary)',
                paddingBottom: 2,
              }}
            >
              {currentLabel}
            </span>
          </>
        )}
      </div>

      <div className="ml-auto flex items-center gap-1">
        <button
          className="inline-flex items-center justify-center w-9 h-9 rounded-full transition-colors"
          style={{ color: 'var(--on-surface-variant)' }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-container-high)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          aria-label="Thông báo"
        >
          <Bell className="w-5 h-5" />
        </button>
        <button
          className="inline-flex items-center justify-center w-9 h-9 rounded-full transition-colors"
          style={{ color: 'var(--on-surface-variant)' }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-container-high)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          aria-label="Cài đặt"
        >
          <Settings className="w-5 h-5" />
        </button>
        <button
          className="inline-flex items-center justify-center w-9 h-9 rounded-full transition-colors"
          style={{ color: 'var(--on-surface-variant)' }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-container-high)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          aria-label="Trợ giúp"
        >
          <HelpCircle className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}

export interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className={cn('min-h-screen')} style={{ background: 'transparent' }}>
      <Sidebar />
      <div style={{ marginLeft: 'var(--sidebar-width)' }}>
        <Topbar />
        <main
          className="mx-auto"
          style={{
            padding: 'var(--content-padding-y) var(--content-padding-x)',
            maxWidth: 1440,
          }}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
