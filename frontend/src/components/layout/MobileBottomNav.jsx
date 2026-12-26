import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  FileText,
  SearchCheck,
  History,
  ShieldCheck,
  BarChart3,
  Menu,
} from 'lucide-react';

const MOBILE_TABS = {
  student: [
    { label: 'Home', to: '/student/dashboard', icon: LayoutDashboard },
    { label: 'Submit', to: '/student/submit', icon: PlusCircle },
    { label: 'Complaints', to: '/student/complaints', icon: FileText },
    { label: 'Track', to: '/student/track', icon: SearchCheck },
  ],
  management: [
    { label: 'Home', to: '/management/dashboard', icon: LayoutDashboard },
    { label: 'Queue', to: '/management/complaints', icon: FileText },
    { label: 'History', to: '/management/history', icon: History },
  ],
  admin: [
    { label: 'Monitor', to: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Verify', to: '/admin/verification', icon: ShieldCheck, badgeKey: 'verification' },
    { label: 'Complaints', to: '/admin/complaints', icon: FileText },
    { label: 'Reports', to: '/admin/reports', icon: BarChart3 },
  ],
};

export function MobileBottomNav({ role = 'student', verificationCount = 0, onOpenMenu }) {
  const effectiveRole = role === 'staff' ? 'management' : role;
  const tabs = MOBILE_TABS[effectiveRole] || MOBILE_TABS.student;

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E2E8F8] bg-white/95 backdrop-blur-md md:hidden no-print"
    >
      <div
        className="grid h-16 items-center px-1"
        style={{ gridTemplateColumns: `repeat(${tabs.length + 1}, minmax(0, 1fr))` }}
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const badge = tab.badgeKey === 'verification' ? verificationCount : 0;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                `relative flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-[13px] font-semibold transition-colors ${
                  isActive ? 'text-[#2563EB]' : 'text-[#475569] active:bg-[#EEF2FF]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div
                    className={`relative flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                      isActive ? 'bg-[#EEF2FF] text-[#2563EB]' : ''
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px]" strokeWidth={isActive ? 2.3 : 1.9} />
                    {badge > 0 && (
                      <span className="absolute -top-0.5 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-violet-600 px-1 text-[9px] font-bold text-white ring-2 ring-white tabular-nums">
                        {badge > 9 ? '9+' : badge}
                      </span>
                    )}
                  </div>
                  <span className="truncate">{tab.label}</span>
                </>
              )}
            </NavLink>
          );
        })}

        <button
          type="button"
          onClick={onOpenMenu}
          className="flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-[12px] font-semibold text-slate-500 active:bg-slate-100"
        >
          <div className="flex h-7 w-11 items-center justify-center rounded-full">
            <Menu className="h-[18px] w-[18px]" strokeWidth={1.9} />
          </div>
          <span>More</span>
        </button>
      </div>
    </nav>
  );
}
