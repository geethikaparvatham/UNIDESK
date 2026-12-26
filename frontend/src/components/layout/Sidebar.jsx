import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  FileText,
  SearchCheck,
  Bell,
  User,
  LogOut,
  CheckCircle2,
  BookOpen,
  Building2,
  Users,
  GraduationCap,
  BarChart3,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  ShieldCheck,
  History,
  Award,
} from 'lucide-react';
import { Logo } from '../ui/Logo.jsx';

const NAV_CONFIG = {
  student: [
    { label: 'Overview', to: '/student/dashboard', icon: LayoutDashboard },
    { label: 'Submit Complaint', to: '/student/submit', icon: PlusCircle },
    { label: 'My Complaints', to: '/student/complaints', icon: FileText },
    { label: 'Track Complaint', to: '/student/track', icon: SearchCheck },
    { label: 'Notifications', to: '/student/notifications', icon: Bell, badgeKey: 'unread' },
    { label: 'Profile', to: '/student/profile', icon: User },
  ],
  management: [
    { label: 'Overview', to: '/management/dashboard', icon: LayoutDashboard },
    { label: 'All Complaints', to: '/management/complaints', icon: FileText },
    { label: 'Academic Sector', to: '/management/academic', icon: BookOpen },
    { label: 'Non-Academic', to: '/management/non-academic', icon: Building2 },
    { label: 'Resolution History', to: '/management/history', icon: History },
    { label: 'Notifications', to: '/management/notifications', icon: Bell, badgeKey: 'unread' },
    { label: 'Profile', to: '/management/profile', icon: User },
  ],
  admin: [
    { label: 'Monitoring Overview', to: '/admin/dashboard', icon: LayoutDashboard },
    {
      label: 'Verification Queue',
      to: '/admin/verification',
      icon: ShieldCheck,
      badgeKey: 'verification',
    },
    { label: 'All Complaints', to: '/admin/complaints', icon: FileText },
    { label: 'Academic Sector', to: '/admin/academic', icon: BookOpen },
    { label: 'Non-Academic', to: '/admin/non-academic', icon: Building2 },
    { label: 'Management Perf.', to: '/admin/performance', icon: Award },
    { label: 'Management Team', to: '/admin/staff', icon: Users },
    { label: 'Student Submissions', to: '/admin/students', icon: GraduationCap },
    { label: 'Reports & Analytics', to: '/admin/reports', icon: BarChart3 },
    { label: 'Notifications', to: '/admin/notifications', icon: Bell, badgeKey: 'unread' },
    { label: 'Settings', to: '/admin/settings', icon: Settings },
  ],
};

export function Sidebar({
  role = 'student',
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  unreadCount = 0,
  verificationCount = 0,
  onRequestLogout,
}) {
  const effectiveRole = role === 'staff' ? 'management' : role;
  const items = NAV_CONFIG[effectiveRole] || NAV_CONFIG.student;
  const portalLabel =
    effectiveRole === 'admin'
      ? 'Admin Monitoring'
      : effectiveRole === 'management'
      ? 'Faculty Portal'
      : 'Student Portal';

  const getBadge = (key) => {
    if (key === 'unread') {
      return {
        count: unreadCount,
        cls: 'bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white shadow-sm',
      };
    }
    if (key === 'verification') {
      return { count: verificationCount, cls: 'bg-[#7C3AED] text-white shadow-sm' };
    }
    return { count: 0, cls: '' };
  };

  const renderContent = (isMobile = false) => (
    <div className="flex h-full flex-col bg-white border-r border-[#E2E8F8] text-[#334155] shadow-[4px_0_28px_-14px_rgba(37,99,235,0.12)] select-none">
      {/* Header */}
      <div
        className={`flex h-[84px] shrink-0 items-center border-b border-[#E2E8F8] ${
          collapsed && !isMobile ? 'justify-center px-2' : 'justify-between px-6'
        }`}
      >
        <NavLink to="/" onClick={onCloseMobile} className="focus:outline-none">
          <Logo variant="light" compact={collapsed && !isMobile} />
        </NavLink>
        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-xl p-2 text-slate-500 hover:bg-[#EEF2FF] hover:text-[#2563EB]"
            aria-label="Close navigation menu"
          >
            <X className="h-6 w-6" />
          </button>
        ) : (
          !collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-[#EEF2FF] hover:text-[#2563EB]"
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <PanelLeftClose className="h-5 w-5" />
            </button>
          )
        )}
      </div>

      {/* Role tag */}
      {(!collapsed || isMobile) && (
        <div className="px-6 pt-6 pb-2.5 flex items-center justify-between">
          <p className="text-[13px] font-extrabold uppercase tracking-[0.14em] text-[#4F46E5]">
            {portalLabel}
          </p>
          {role === 'admin' && (
            <CheckCircle2 className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
          )}
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-4 py-2 space-y-1.5">
        {items.map((item) => {
          const Icon = item.icon;
          const badge = getBadge(item.badgeKey);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onCloseMobile}
              title={collapsed && !isMobile ? item.label : undefined}
              className={({ isActive }) =>
                `group relative flex items-center rounded-xl text-[18px] sm:text-[19px] font-semibold transition-all duration-150 ${
                  collapsed && !isMobile ? 'justify-center p-3.5' : 'gap-4 px-4 py-3.5'
                } ${
                  isActive
                    ? 'bg-[#EEF2FF] text-[#1D4ED8] border border-[#C7D2FE]/80 shadow-sm'
                    : 'text-[#334155] border border-transparent hover:bg-[#F5F7FF] hover:text-[#111827]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute left-0 top-2.5 bottom-2.5 w-[4px] rounded-r-full bg-gradient-to-b from-[#2563EB] to-[#7C3AED]" />
                  )}
                  <Icon
                    className={`h-6 w-6 shrink-0 ${
                      isActive ? 'text-[#2563EB]' : 'text-slate-400 group-hover:text-[#4F46E5]'
                    }`}
                    strokeWidth={isActive ? 2.25 : 1.95}
                  />
                  {(!collapsed || isMobile) && (
                    <span className="truncate flex-1">{item.label}</span>
                  )}
                  {badge.count > 0 && (!collapsed || isMobile) && (
                    <span
                      className={`ml-auto inline-flex h-7 min-w-7 items-center justify-center rounded-full px-2.5 text-[13px] font-bold tabular-nums ${badge.cls}`}
                    >
                      {badge.count > 9 ? '9+' : badge.count}
                    </span>
                  )}
                  {badge.count > 0 && collapsed && !isMobile && (
                    <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-[#2563EB] ring-2 ring-white" />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Expand toggle & Logout */}
      <div className="shrink-0 border-t border-[#E2E8F8] p-4 space-y-1.5">
        {collapsed && !isMobile && (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="flex w-full items-center justify-center rounded-xl p-3 text-slate-500 transition-colors hover:bg-[#EEF2FF] hover:text-[#2563EB]"
            aria-label="Expand sidebar"
            title="Expand sidebar"
          >
            <PanelLeftOpen className="h-5 w-5" />
          </button>
        )}
        <button
          type="button"
          onClick={onRequestLogout}
          title={collapsed && !isMobile ? 'Logout' : undefined}
          className={`flex w-full items-center rounded-xl text-[18px] sm:text-[19px] font-semibold text-[#475569] transition-colors hover:bg-rose-50 hover:text-rose-600 ${
            collapsed && !isMobile ? 'justify-center p-3.5' : 'gap-4 px-4 py-3.5'
          }`}
        >
          <LogOut className="h-6 w-6 shrink-0 text-slate-400" strokeWidth={1.95} />
          {(!collapsed || isMobile) && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 transition-all duration-200 no-print ${
          collapsed ? 'lg:w-[88px]' : 'lg:w-[330px]'
        }`}
      >
        {renderContent(false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden no-print" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-[2px] animate-fade-in"
            onClick={onCloseMobile}
          />
          <aside className="fixed inset-y-0 left-0 w-[320px] max-w-[88vw] shadow-modal animate-slide-in-right">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
