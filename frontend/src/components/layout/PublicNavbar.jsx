import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ShieldCheck, User, Briefcase, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

export function PublicNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selectedLogin, setSelectedLogin] = useState(null);
  const [hoveredLogin, setHoveredLogin] = useState(null);
  const { isAuthenticated, currentUser, getDashboardPath } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Derive active button from the current route (none forced on "/")
  const searchParams = new URLSearchParams(location.search);
  const roleParam = searchParams.get('role');
  const routeActiveLogin =
    location.pathname === '/admin-login' ||
    (location.pathname === '/login' && roleParam === 'admin')
      ? 'admin'
      : location.pathname === '/staff-login'
      ? 'staff'
      : location.pathname === '/login'
      ? 'student'
      : null;

  useEffect(() => {
    setSelectedLogin(routeActiveLogin);
  }, [routeActiveLogin]);

  const activeLogin = hoveredLogin ?? selectedLogin;

  const loginButtons = [
    { key: 'admin', label: 'Admin Login', to: '/login?role=admin', icon: ShieldCheck, iconColor: 'text-[#2563EB]' },
    { key: 'student', label: 'User Login', to: '/login?role=student', icon: User, iconColor: 'text-[#4F46E5]' },
    { key: 'staff', label: 'Staff Login', to: '/staff-login', icon: Briefcase, iconColor: 'text-[#4F46E5]' },
  ];

  const activeDesktopCls =
    'inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-6 xl:px-7 py-3 text-[17px] lg:text-[18px] font-semibold text-white shadow-md shadow-indigo-500/25 transition-all whitespace-nowrap';
  const inactiveDesktopCls =
    'inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 xl:px-7 py-3 text-[17px] lg:text-[18px] font-semibold text-[#1E293B] shadow-sm transition-all whitespace-nowrap';
  const activeMobileCls =
    'inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-4 py-3 text-[16px] font-semibold text-white shadow-sm transition-all';
  const inactiveMobileCls =
    'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-[16px] font-semibold text-[#1E293B] transition-all';

  const handleAnchor = (hash) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate(`/${hash}`);
      setTimeout(() => {
        document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.05)]">
      <div className="portal-container flex min-h-[90px] lg:min-h-[104px] items-center justify-between gap-4 py-3">
        {/* Left: Large Aurora Deemed to be University Logo Only */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center shrink-0 focus:outline-none"
        >
          <img
            src="/images/aurora-wordmark.jpg"
            alt="Aurora Deemed to be University"
            className="h-14 lg:h-[78px] w-auto object-contain shrink-0"
          />
        </Link>

        {/* Right: Larger Admin Login, User Login, Staff Login Buttons */}
        <div className="hidden lg:flex items-center gap-3.5 shrink-0">
          {isAuthenticated ? (
            <Link
              to={getDashboardPath(currentUser.role)}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-7 py-3 text-[16px] lg:text-[17px] font-semibold text-white shadow-md shadow-indigo-500/20 transition-all hover:from-[#1D4ED8] hover:to-[#6D28D9]"
            >
              Open Dashboard
              <ArrowRight className="h-5 w-5" />
            </Link>
          ) : (
            <>
              {loginButtons.map((btn) => {
                const Icon = btn.icon;
                const isActive = activeLogin === btn.key;
                return (
                  <Link
                    key={btn.key}
                    to={btn.to}
                    onClick={() => setSelectedLogin(btn.key)}
                    onMouseEnter={() => setHoveredLogin(btn.key)}
                    onMouseLeave={() => setHoveredLogin(null)}
                    onFocus={() => setHoveredLogin(btn.key)}
                    onBlur={() => setHoveredLogin(null)}
                    className={isActive ? activeDesktopCls : inactiveDesktopCls}
                  >
                    <Icon className={`h-5 w-5 ${isActive ? 'text-white' : btn.iconColor}`} />
                    {btn.label}
                  </Link>
                );
              })}
            </>
          )}
        </div>

        {/* Tablet & Mobile Controls */}
        <div className="flex items-center gap-2.5 lg:hidden shrink-0">
          {!isAuthenticated ? (
            <Link
              to="/login?role=student"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-5 py-2.5 text-[16px] font-semibold text-white shadow-sm"
            >
              User Login
            </Link>
          ) : (
            <Link
              to={getDashboardPath(currentUser.role)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-5 py-2.5 text-[16px] font-semibold text-white shadow-sm"
            >
              Dashboard
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-xl border border-slate-300 p-2.5 text-[#1E293B] hover:bg-slate-100"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div className="lg:hidden w-full border-t border-slate-200 bg-white px-5 py-5 shadow-elevated animate-fade-in">
          <div className="grid gap-3 sm:grid-cols-3 mb-4 pb-4 border-b border-slate-100">
            {isAuthenticated ? (
              <Link
                to={getDashboardPath(currentUser.role)}
                onClick={() => setMobileOpen(false)}
                className="sm:col-span-3 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-5 py-3 text-[16px] font-semibold text-white"
              >
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                {loginButtons.map((btn) => {
                  const Icon = btn.icon;
                  const isActive = activeLogin === btn.key;
                  return (
                    <Link
                      key={btn.key}
                      to={btn.to}
                      onClick={() => {
                        setSelectedLogin(btn.key);
                        setMobileOpen(false);
                      }}
                      className={isActive ? activeMobileCls : inactiveMobileCls}
                    >
                      <Icon className={`h-5 w-5 ${isActive ? 'text-white' : btn.iconColor}`} />
                      {btn.label}
                    </Link>
                  );
                })}
              </>
            )}
          </div>

          <nav className="grid gap-1 text-[17px] font-medium">
            {[
              { label: 'Home', action: () => handleAnchor('#home') },
              { label: 'About UniDesk', action: () => handleAnchor('#about') },
              { label: 'Notifications', action: () => handleAnchor('#notifications') },
              { label: 'Read FAQs', action: () => handleAnchor('#faqs') },
              { label: 'Contact Us', action: () => handleAnchor('#contact') },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.action}
                className="rounded-lg px-4 py-3 text-left text-slate-700 hover:bg-[#F4F6FF] hover:text-[#2563EB]"
              >
                {item.label}
              </button>
            ))}
            <Link
              to="/track"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-4 py-3 text-slate-700 hover:bg-[#F4F6FF] hover:text-[#2563EB]"
            >
              Track Complaint Status
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
