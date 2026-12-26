import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  ShieldCheck,
  User,
  Briefcase,
  ArrowRight,
  ChevronDown,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

const NAV_LINKS = [
  { label: 'Home', hash: '#home' },
  { label: 'About', hash: '#about' },
  { label: 'Complaint Categories', hash: '#categories' },
  { label: 'How It Works', hash: '#how-it-works' },
  { label: 'Contact', hash: '#contact' },
];

const LOGIN_OPTIONS = [
  {
    key: 'student',
    label: 'Student Login',
    desc: 'Submit & track your complaints',
    to: '/login?role=student',
    icon: User,
    iconBg: '#EEF2FF',
    iconColor: '#2563EB',
  },
  {
    key: 'staff',
    label: 'Staff Login',
    desc: 'Resolve assigned complaints',
    to: '/staff-login',
    icon: Briefcase,
    iconBg: '#F3E8FF',
    iconColor: '#7C3AED',
  },
  {
    key: 'admin',
    label: 'Admin Login',
    desc: 'Review & oversee all records',
    to: '/login?role=admin',
    icon: ShieldCheck,
    iconBg: '#EEF2FF',
    iconColor: '#4F46E5',
  },
];

export function PublicNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loginMenuOpen, setLoginMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  const { isAuthenticated, currentUser, getDashboardPath } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Close menus on route change
  useEffect(() => {
    setMobileOpen(false);
    setLoginMenuOpen(false);
  }, [location.pathname, location.search]);

  // Close Login dropdown on outside click or Escape key
  useEffect(() => {
    if (!loginMenuOpen) return;
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setLoginMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setLoginMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [loginMenuOpen]);

  const handleAnchor = (hash) => {
    setMobileOpen(false);
    setLoginMenuOpen(false);
    if (location.pathname !== '/') {
      navigate(`/${hash}`);
      setTimeout(() => {
        document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 90);
    } else {
      document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      className="fixed top-0 inset-x-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/80"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        boxShadow: '0 2px 14px rgba(15, 23, 42, 0.06)',
      }}
    >
      <div className="portal-container flex items-center justify-between gap-4" style={{ height: '78px' }}>
        {/* Left: University Logo + UniDesk Branding */}
        <Link
          to="/"
          onClick={() => handleAnchor('#home')}
          className="flex items-center gap-3 shrink-0 focus:outline-none"
        >
          <img
            src="/images/aurora-wordmark.jpg"
            alt="Aurora Deemed to be University"
            className="w-auto object-contain shrink-0"
            style={{ height: '46px' }}
          />
          <span
            aria-hidden="true"
            className="hidden sm:block shrink-0"
            style={{ width: '1px', height: '30px', backgroundColor: '#CBD5E1' }}
          />
          <span className="hidden sm:flex flex-col leading-tight shrink-0">
            <span className="font-display text-[20px] font-extrabold tracking-tight text-[#111827]">
              Uni<span className="text-[#4F46E5]">Desk</span>
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Complaint Portal
            </span>
          </span>
        </Link>

        {/* Center: Clean Section Navigation Links (Desktop) */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-1"
        >
          {NAV_LINKS.map((item) => (
            <button
              key={item.hash}
              type="button"
              onClick={() => handleAnchor(item.hash)}
              className="rounded-lg px-2.5 py-2 text-[14px] font-semibold text-[#334155] transition-colors hover:bg-[#F5F7FF] hover:text-[#2563EB] whitespace-nowrap"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right: Login Dropdown + Register (Desktop) */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          {isAuthenticated ? (
            <Link
              to={getDashboardPath(currentUser.role)}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-4 py-2 text-[14px] font-semibold text-white shadow-md shadow-indigo-500/20 transition-all hover:from-[#1D4ED8] hover:to-[#6D28D9] whitespace-nowrap"
            >
              Open Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              {/* Login Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setLoginMenuOpen((v) => !v)}
                  aria-haspopup="menu"
                  aria-expanded={loginMenuOpen}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-[14px] font-semibold text-[#1E293B] shadow-sm transition-all hover:border-[#6366F1] hover:bg-[#F5F7FF] hover:text-[#2563EB] whitespace-nowrap"
                >
                  Login
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      loginMenuOpen ? 'rotate-180 text-[#2563EB]' : 'text-slate-400'
                    }`}
                  />
                </button>

                {loginMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 z-50 rounded-2xl border border-slate-200 bg-white p-2 animate-fade-in"
                    style={{
                      top: 'calc(100% + 10px)',
                      width: '270px',
                      boxShadow: '0 20px 45px -12px rgba(15, 23, 42, 0.18)',
                    }}
                  >
                    <p className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Select Portal Login
                    </p>
                    {LOGIN_OPTIONS.map((opt) => {
                      const Icon = opt.icon;
                      return (
                        <Link
                          key={opt.key}
                          to={opt.to}
                          role="menuitem"
                          onClick={() => setLoginMenuOpen(false)}
                          className="flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-[#F5F7FF] group"
                        >
                          <span
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg mt-0.5"
                            style={{ backgroundColor: opt.iconBg, color: opt.iconColor }}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-[14px] font-bold text-[#111827] group-hover:text-[#2563EB]">
                              {opt.label}
                            </span>
                            <span className="block text-[12px] text-[#64748B] mt-0.5">
                              {opt.desc}
                            </span>
                          </span>
                        </Link>
                      );
                    })}
                    <div
                      className="mt-1.5 pt-2 px-3 pb-1 text-[12px] text-[#64748B]"
                      style={{ borderTop: '1px solid #F1F5F9' }}
                    >
                      Staff & Admin accounts are managed by the university.
                    </div>
                  </div>
                )}
              </div>

              {/* Public Student Register Only */}
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-4 py-2 text-[14px] font-semibold text-white shadow-md shadow-indigo-500/20 transition-all hover:from-[#1D4ED8] hover:to-[#6D28D9] whitespace-nowrap"
              >
                <UserPlus className="h-4 w-4" />
                Register
              </Link>
            </>
          )}
        </div>

        {/* Tablet & Mobile Controls */}
        <div className="flex items-center gap-2 lg:hidden shrink-0">
          {!isAuthenticated ? (
            <Link
              to="/login?role=student"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-4 py-2 text-[14px] font-semibold text-white shadow-sm whitespace-nowrap"
            >
              Login
            </Link>
          ) : (
            <Link
              to={getDashboardPath(currentUser.role)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-4 py-2 text-[14px] font-semibold text-white shadow-sm whitespace-nowrap"
            >
              Dashboard
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-xl border border-slate-300 p-2 text-[#1E293B] hover:bg-slate-100"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div
          className="lg:hidden w-full border-t border-slate-200 bg-white px-5 py-5 shadow-elevated animate-fade-in"
          style={{ maxHeight: 'calc(100vh - 78px)', overflowY: 'auto' }}
        >
          <nav aria-label="Mobile navigation" className="grid gap-1 text-[16px] font-semibold pb-4 border-b border-slate-100">
            {NAV_LINKS.map((item) => (
              <button
                key={item.hash}
                type="button"
                onClick={() => handleAnchor(item.hash)}
                className="rounded-xl px-4 py-2.5 text-left text-slate-700 hover:bg-[#F5F7FF] hover:text-[#2563EB]"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {isAuthenticated ? (
            <div className="pt-4">
              <Link
                to={getDashboardPath(currentUser.role)}
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-5 py-3 text-[15px] font-semibold text-white"
              >
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="pt-4 space-y-3">
              <p className="px-1 text-[12px] font-bold uppercase tracking-wider text-slate-400">
                Portal Login
              </p>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {LOGIN_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  return (
                    <Link
                      key={opt.key}
                      to={opt.to}
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-[15px] font-semibold text-[#1E293B] hover:border-[#6366F1] hover:bg-[#F5F7FF] hover:text-[#2563EB]"
                    >
                      <Icon className="h-4 w-4" style={{ color: opt.iconColor }} />
                      {opt.label}
                    </Link>
                  );
                })}
              </div>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-5 py-3 text-[15px] font-semibold text-white shadow-sm"
              >
                <UserPlus className="h-4 w-4" />
                Student Register
              </Link>
              <p className="text-center text-[12px] text-slate-500">
                Public registration is available for students only.
              </p>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
