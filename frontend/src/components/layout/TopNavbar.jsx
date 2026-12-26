import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  Bell,
  ChevronDown,
  User,
  Settings,
  LogOut,
  CheckCheck,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useData } from '../../context/DataContext.jsx';
import { Avatar } from '../ui/Avatar.jsx';
import { RoleBadge } from '../ui/Badges.jsx';
import { formatRelativeTime } from '../../utils/formatters.js';

const ROUTE_TITLES = {
  '/student/dashboard': 'Student Overview',
  '/student/submit': 'Submit Complaint',
  '/student/complaints': 'My Complaints',
  '/student/track': 'Track Complaint',
  '/student/notifications': 'Notifications',
  '/student/profile': 'My Profile',
  '/management/dashboard': 'Management Overview',
  '/management/complaints': 'All Complaints',
  '/management/academic': 'Academic Complaints',
  '/management/non-academic': 'Non-Academic Complaints',
  '/management/history': 'Resolution History',
  '/management/notifications': 'Notifications',
  '/management/profile': 'My Profile',
  '/admin/dashboard': 'Admin Monitoring',
  '/admin/verification': 'Proof Verification Queue',
  '/admin/complaints': 'All Student Complaints',
  '/admin/academic': 'Academic Complaints',
  '/admin/non-academic': 'Non-Academic Complaints',
  '/admin/performance': 'Management Performance',
  '/admin/staff': 'Management Team',
  '/admin/students': 'Student Submissions',
  '/admin/reports': 'Reports & Analytics',
  '/admin/notifications': 'Notifications',
  '/admin/settings': 'System Settings',
};

export function TopNavbar({ onOpenMobileMenu, onRequestLogout }) {
  const { currentUser } = useAuth();
  const { getUserNotifications, markNotificationRead, markAllNotificationsRead } = useData();
  const location = useLocation();
  const navigate = useNavigate();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const userNotifs = getUserNotifications(currentUser);
  const unreadCount = userNotifs.filter((n) => !n.read).length;
  const recentNotifs = userNotifs.slice(0, 5);

  let pageTitle = ROUTE_TITLES[location.pathname];
  if (!pageTitle) {
    if (location.pathname.includes('/complaints/')) {
      pageTitle = 'Complaint Details';
    } else {
      pageTitle = 'UniDesk Workspace';
    }
  }

  const effectiveRole =
    currentUser?.role === 'staff' ? 'management' : currentUser?.role || 'student';
  const basePath = `/${effectiveRole}`;
  const notifPath = `${basePath}/notifications`;
  const profilePath = currentUser?.role === 'admin' ? '/admin/settings' : `${basePath}/profile`;

  const handleNotifClick = (notif) => {
    markNotificationRead(notif.id);
    setNotifOpen(false);
    if (notif.complaintId) {
      navigate(`${basePath}/complaints/${notif.complaintId}`);
    }
  };

  return (
    <header className="sticky top-0 z-20 flex h-[84px] shrink-0 items-center justify-between gap-3 border-b border-[#E2E8F8] bg-white/95 px-4 sm:px-6 lg:px-10 backdrop-blur-md no-print">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-xl p-2 text-[#475569] transition-colors hover:bg-[#EEF2FF] hover:text-[#2563EB] lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-6 w-6" />
        </button>
        <p className="font-display text-[26px] sm:text-[30px] font-extrabold tracking-tight text-[#111827] truncate">
          {pageTitle}
        </p>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
        <Link
          to="/"
          className="hidden sm:inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[16px] sm:text-[17px] font-semibold text-[#475569] transition-colors hover:bg-[#EEF2FF] hover:text-[#2563EB]"
          title="View public site"
        >
          <ExternalLink className="h-5 w-5" />
          Public Site
        </Link>

        {/* Notifications popover */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((v) => !v);
              setProfileOpen(false);
            }}
            className="relative flex h-12 w-12 items-center justify-center rounded-xl border border-[#E2E8F8] bg-white text-[#475569] transition-colors hover:bg-[#EEF2FF] hover:text-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            aria-label={`Notifications (${unreadCount} unread)`}
          >
            <Bell className="h-6 w-6" strokeWidth={1.9} />
            {unreadCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-1.5 text-[12px] font-bold text-white ring-2 ring-white tabular-nums">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] max-w-sm rounded-xl border border-slate-200 bg-white shadow-elevated animate-scale-in overflow-hidden z-40">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <div>
                  <h3 className="font-display text-[17px] font-bold text-slate-900">Notifications</h3>
                  <p className="text-[13px] text-slate-500">{unreadCount} unread updates</p>
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      markAllNotificationsRead(currentUser.studentId || currentUser.id, currentUser.role)
                    }
                    className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-[13px] font-semibold text-teal-700 hover:bg-teal-50"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {recentNotifs.length === 0 ? (
                  <p className="px-4 py-8 text-center text-sm text-slate-500">
                    You’re all caught up.
                  </p>
                ) : (
                  recentNotifs.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => handleNotifClick(n)}
                      className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 ${
                        !n.read ? 'bg-teal-50/40' : ''
                      }`}
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          !n.read ? 'bg-teal-600' : 'bg-slate-200'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[15px] font-semibold text-slate-900 truncate">{n.title}</p>
                        <p className="mt-0.5 text-[14px] text-slate-600 line-clamp-2">{n.message}</p>
                        <p className="mt-1 text-[12px] font-medium text-slate-400">
                          {formatRelativeTime(n.createdAt)}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>

              <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-2.5">
                <Link
                  to={notifPath}
                  onClick={() => setNotifOpen(false)}
                  className="block text-center text-[15px] font-semibold text-navy-800 hover:text-teal-700"
                >
                  View all notifications
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Profile dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((v) => !v);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2 rounded-lg border border-transparent p-1 md:pr-2 transition-colors hover:border-slate-200 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          >
            <Avatar name={currentUser?.name} color={currentUser?.avatarColor} size="sm" />
            <div className="hidden md:block text-left leading-tight">
              <p className="text-[16px] sm:text-[17px] font-bold text-[#111827] max-w-[200px] truncate">
                {currentUser?.name}
              </p>
              <p className="text-[14px] font-medium text-[#4F46E5] capitalize">{currentUser?.role}</p>
            </div>
            <ChevronDown className="hidden md:block h-4 w-4 text-slate-400" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-60 rounded-xl border border-slate-200 bg-white shadow-elevated animate-scale-in overflow-hidden z-40">
              <div className="border-b border-slate-100 px-4 py-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[16px] font-semibold text-slate-900 truncate">
                    {currentUser?.name}
                  </p>
                  <RoleBadge role={currentUser?.role} />
                </div>
                <p className="mt-0.5 text-[14px] text-slate-500 truncate">{currentUser?.email}</p>
              </div>
              <div className="p-1.5">
                <Link
                  to={profilePath}
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[15px] text-slate-700 hover:bg-slate-100"
                >
                  {currentUser?.role === 'admin' ? (
                    <Settings className="h-4 w-4 text-slate-400" />
                  ) : (
                    <User className="h-4 w-4 text-slate-400" />
                  )}
                  {currentUser?.role === 'admin' ? 'System Settings' : 'My Profile'}
                </Link>
                <Link
                  to={notifPath}
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[15px] text-slate-700 hover:bg-slate-100"
                >
                  <Bell className="h-4 w-4 text-slate-400" />
                  Notifications
                  {unreadCount > 0 && (
                    <span className="ml-auto rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-700">
                      {unreadCount}
                    </span>
                  )}
                </Link>
              </div>
              <div className="border-t border-slate-100 p-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onRequestLogout?.();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-[15px] font-medium text-rose-600 hover:bg-rose-50"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
