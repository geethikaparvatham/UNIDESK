import React, { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  GraduationCap,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  Hash,
  Lock,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { AdminLoginPage } from './AdminLoginPage.jsx';

export function LoginPage() {
  useDocumentTitle('Student Login');
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const requestedRole = searchParams.get('role');
  const redirectFrom = location.state?.from;
  const isTrackRedirect = redirectFrom?.pathname === '/track';
  const isSubmitRedirect = redirectFrom?.pathname === '/student/submit';
  const postLoginPath = isTrackRedirect
    ? `/student/track${redirectFrom.search || ''}`
    : isSubmitRedirect
    ? '/student/submit'
    : '/student/dashboard';
  const { login, demoLogin, rememberedRegId } = useAuth();
  const { toast } = useToast();

  const [registrationId, setRegistrationId] = useState(rememberedRegId || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(Boolean(rememberedRegId));
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (requestedRole === 'admin') {
    return <AdminLoginPage />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const identifier = registrationId.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier);
    const isRegId = /^[A-Za-z0-9-]{4,24}$/.test(identifier);
    if (!isEmail && !isRegId) {
      setError('Please enter a valid Registration ID (e.g., 252U1R****) or email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    const res = await login(identifier, password, rememberMe, 'student');
    setLoading(false);
    if (!res.ok) {
      setError(res.error);
      toast.error('Sign in failed', res.error);
      return;
    }

    toast.success(`Welcome back, ${res.user.name.split(' ')[0]}!`, 'Signed in to Student Portal.');
    navigate(postLoginPath, { replace: true });
  };

  const handleDemoStudent = async () => {
    setError('');
    setRegistrationId('STU-2024-0142');
    setPassword('');
    setLoading(true);
    const res = await demoLogin('student');
    setLoading(false);
    if (res.ok) {
      toast.success('Signed in as Student', `Viewing ${res.user.name}’s workspace.`);
      navigate(postLoginPath, { replace: true });
    } else {
      setError(res.error);
      toast.error('Demo login failed', res.error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F3F6FF] via-[#F7F5FF] to-[#EBF0FF] flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg space-y-6">
        <div className="flex flex-col items-center text-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-sm"
          >
            <img
              src="/images/aurora-wordmark.jpg"
              alt="Aurora Deemed to be University"
              className="h-10 w-auto object-contain"
            />
            <span className="h-7 w-px bg-slate-200" />
            <span className="font-display text-xl font-extrabold text-[#111827]">
              Uni
              <span className="bg-gradient-to-r from-[#2563EB] to-[#7C3AED] bg-clip-text text-transparent">
                Desk
              </span>
            </span>
          </Link>
        </div>

        <div className="rounded-2xl border border-[#C7D2FE] bg-white p-7 sm:p-8 shadow-[0_18px_45px_-16px_rgba(37,99,235,0.18)] space-y-5">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5]">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-extrabold text-[#111827]">Student Login</h1>
              <p className="text-[15px] text-[#475569] mt-0.5">
                Sign in to access your UniDesk Student Portal.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {(isTrackRedirect || isSubmitRedirect) && (
              <div className="rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] px-3.5 py-2.5 text-sm font-medium text-[#3730A3]">
                {isTrackRedirect
                  ? 'Please sign in to view and track your complaint progress.'
                  : 'Please sign in to lodge a complaint.'}
              </div>
            )}
            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="student-reg-id" className="label-text">
                Registration ID or Email
              </label>
              <div className="relative">
                <Hash className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="student-reg-id"
                  type="text"
                  autoComplete="username"
                  value={registrationId}
                  onChange={(e) => {
                    setRegistrationId(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="e.g., 252U1R**** or student@gmail.com"
                  className="input-field pl-10 py-3 text-[15px]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="student-password" className="label-text mb-0">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="student-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter your password"
                  className="input-field pl-10 pr-10 py-3 text-[15px]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-sm text-[#475569] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
              />
              Remember Me
            </label>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-5 py-3 text-[16px] font-semibold text-white shadow-md shadow-indigo-500/20 hover:from-[#1D4ED8] hover:to-[#6D28D9] disabled:opacity-60"
            >
              {loading ? 'Signing In...' : 'Student Sign In'}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 space-y-3">
            <button
              type="button"
              disabled={loading}
              onClick={handleDemoStudent}
              className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] px-4 py-3 text-left transition-colors hover:bg-[#E0E7FF]"
            >
              <div>
                <p className="text-[15px] font-bold text-[#3730A3]">One-Click Demo Student Login</p>
                <p className="text-xs text-[#4F46E5]">Aarav Sharma · STU-2024-0142</p>
              </div>
              {loading ? (
                <span className="h-4 w-4 rounded-full border-2 border-indigo-300 border-t-indigo-700 animate-spin" />
              ) : (
                <CheckCircle2 className="h-5 w-5 text-[#4F46E5] shrink-0" />
              )}
            </button>

            <p className="text-center text-sm text-[#475569]">
              New student?{' '}
              <Link to="/register" className="font-semibold text-[#2563EB] hover:underline">
                Create New Account
              </Link>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-[#475569] px-1">
          <Link to="/" className="inline-flex items-center gap-1.5 font-medium hover:text-[#2563EB]">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <div className="flex items-center gap-4">
            <Link
              to="/staff-login"
              state={location.state}
              className="font-semibold text-[#2563EB] hover:underline"
            >
              Staff Login
            </Link>
            <Link
              to="/login?role=admin"
              state={location.state}
              className="font-semibold text-[#7C3AED] hover:underline"
            >
              Admin Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
