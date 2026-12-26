import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, Briefcase, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';

export function StaffLoginPage() {
  useDocumentTitle('Staff Login');
  const navigate = useNavigate();
  const location = useLocation();
  const redirectFrom = location.state?.from;
  const isTrackRedirect = redirectFrom?.pathname === '/track';
  const isSubmitRedirect = redirectFrom?.pathname === '/student/submit';
  const trackRedirectPath = `/track${redirectFrom?.search || ''}`;
  const { login, demoLogin, getDashboardPath } = useAuth();
  const { toast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid university staff email address.');
      return;
    }
    if (!password) {
      setError('Please enter your staff password.');
      return;
    }
    setLoading(true);
    const res = await login(email, password, true, 'management');
    setLoading(false);
    if (!res.ok) {
      setError(res.error);
      toast.error('Staff login failed', res.error);
      return;
    }
    if (res.user.role !== 'staff' && res.user.role !== 'management' && res.user.role !== 'admin') {
      setError('Please use User Login for student accounts.');
      return;
    }
    toast.success(`Welcome, ${res.user.name}`, 'Signed into Staff & Management Portal.');
    navigate(
      isTrackRedirect
        ? trackRedirectPath
        : isSubmitRedirect && res.user.role !== 'admin'
        ? '/management/submit'
        : getDashboardPath(res.user.role),
      { replace: true }
    );
  };

  const handleDemoStaff = async () => {
    setError('');
    setEmail('dr.meera.nair@unidesk.edu');
    setPassword('Management@123');
    setLoading(true);
    const res = await demoLogin('management');
    setLoading(false);
    if (res.ok) {
      toast.success('Signed in as Staff', `Viewing ${res.user.name}’s workspace.`);
      navigate(isTrackRedirect ? trackRedirectPath : '/management/dashboard', { replace: true });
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
              Uni<span className="bg-gradient-to-r from-[#2563EB] to-[#7C3AED] bg-clip-text text-transparent">Desk</span>
            </span>
          </Link>
        </div>

        <div className="rounded-2xl border border-[#C7D2FE] bg-white p-7 sm:p-8 shadow-[0_18px_45px_-16px_rgba(37,99,235,0.18)] space-y-5">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5]">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-extrabold text-[#111827]">Staff Login</h1>
              <p className="text-[15px] text-[#475569] mt-0.5">
                Access complaints sent directly to you, post remarks, and resolve issues anonymously.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="staff-email" className="label-text">
                Staff University Email
              </label>
              <input
                id="staff-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder="dr.meera.nair@unidesk.edu"
                className="input-field py-3 text-[15px]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="staff-password" className="label-text mb-0">
                  Password
                </label>
                <Link to="/forgot-password" className="text-xs font-semibold text-[#2563EB] hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="staff-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter staff password"
                  className="input-field py-3 pr-10 text-[15px]"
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

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-5 py-3 text-[16px] font-semibold text-white shadow-md shadow-indigo-500/20 hover:from-[#1D4ED8] hover:to-[#6D28D9] disabled:opacity-60"
            >
              {loading ? 'Signing In...' : 'Sign In to Staff Portal'}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 space-y-2.5">
            <button
              type="button"
              disabled={loading}
              onClick={handleDemoStaff}
              className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] px-4 py-3 text-left transition-colors hover:bg-[#E0E7FF]"
            >
              <div>
                <p className="text-[15px] font-bold text-[#3730A3]">One-Click Demo Staff Login</p>
                <p className="text-xs text-[#4F46E5]">Dr. Meera Nair · dr.meera.nair@unidesk.edu</p>
              </div>
              {loading ? (
                <span className="h-4 w-4 rounded-full border-2 border-indigo-300 border-t-indigo-700 animate-spin" />
              ) : (
                <CheckCircle2 className="h-5 w-5 text-[#4F46E5] shrink-0" />
              )}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-[#475569] px-1">
          <Link to="/" className="inline-flex items-center gap-1.5 font-medium hover:text-[#2563EB]">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <div className="flex items-center gap-4">
            <Link
              to="/login?role=student"
              state={location.state}
              className="font-semibold text-[#2563EB] hover:underline"
            >
              User Login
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
