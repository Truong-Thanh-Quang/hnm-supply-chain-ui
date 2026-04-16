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
      className="glass-sidebar fixed left-0 top-0 bottom-0 z-30 overflow-y-auto"
      style={{
        width: 'var(--sidebar-width)',
        padding: 'var(--sidebar-padding-y) var(--sidebar-padding-x)',
      }}
    >
      <div className="px-3 py-3 mb-2">
        <div
          className="text-base font-semibold"
          style={{
            fontFamily: 'var(--font-display)',
            color: 'var(--on-surface)',
            letterSpacing: '-0.01em',
          }}
        >
          HNM Supply Chain
        </div>
        <div className="text-[11px] uppercase" style={{ color: 'var(--on-surface-muted)', letterSpacing: '0.08em' }}>
          Kinetic Architect
        </div>
      </div>

      <nav className="flex flex-col" style={{ gap: 'var(--sidebar-group-gap)' }}>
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
    </aside>
  );
}

function Topbar() {
  return (
    <header
      className="sticky top-0 z-20 flex items-center justify-end gap-3 px-8"
      style={{
        height: 'var(--topbar-height)',
        background: 'var(--topbar-bg)',
      }}
    >
      <button
        className="inline-flex items-center justify-center w-9 h-9 rounded-full transition-colors"
        style={{ color: 'var(--on-surface-variant)' }}
        aria-label="Thông báo"
      >
        <Bell className="w-5 h-5" />
      </button>
      <div className="flex items-center gap-2" style={{ color: 'var(--on-surface)' }}>
        <UserCircle2 className="w-7 h-7" style={{ color: 'var(--on-surface-muted)' }} />
        <div className="text-sm leading-tight">
          <div className="font-medium">KHCU Manager</div>
          <div className="text-xs" style={{ color: 'var(--on-surface-muted)' }}>
            mock@hnm.local
          </div>
        </div>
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
