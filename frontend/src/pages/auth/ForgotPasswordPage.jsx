import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Hash,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  KeyRound,
} from 'lucide-react';
import { apiRequest } from '../../utils/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';

export function ForgotPasswordPage() {
  useDocumentTitle('Reset Password');
  const { toast } = useToast();

  const [form, setForm] = useState({
    registrationId: '',
    email: '',
    phone: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleChange = (field, raw) => {
    const val =
      field === 'phone' ? raw.replace(/\D/g, '').slice(0, 10) : raw;
    setForm((prev) => ({ ...prev, [field]: val }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!/^[A-Za-z0-9-]{4,24}$/.test(form.registrationId.trim())) {
      setError('Please enter a valid Registration ID (e.g., 252U1R****).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter your registered email address.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(form.phone.trim())) {
      setError('Please enter your 10-digit registered phone number.');
      return;
    }
    if (form.newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await apiRequest('/api/auth/student/reset-password', {
        method: 'POST',
        body: {
          registrationId: form.registrationId.trim().toUpperCase(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim(),
          newPassword: form.newPassword,
        },
        auth: false,
      });
      setDone(true);
      toast.success('Password updated!', 'You can now sign in with your new password.');
    } catch (err) {
      setError(err.message || 'Could not reset password. Please verify your details.');
    } finally {
      setLoading(false);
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
          {done ? (
            <div className="text-center space-y-4 py-2">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 border border-teal-100 text-teal-600">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h1 className="font-display text-2xl font-extrabold text-[#111827]">
                Password Reset Successful
              </h1>
              <p className="text-sm text-[#475569] leading-relaxed">
                Your new password has been securely encrypted and saved. You can now sign in to
                your Student Portal.
              </p>
              <Link
                to="/login?role=student"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-5 py-3 text-[16px] font-semibold text-white shadow-md shadow-indigo-500/20 hover:from-[#1D4ED8] hover:to-[#6D28D9]"
              >
                Return to Student Login
              </Link>
            </div>
          ) : (
            <>
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5]">
                  <KeyRound className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="font-display text-2xl font-extrabold text-[#111827]">
                    Reset Student Password
                  </h1>
                  <p className="text-[14px] text-[#475569] mt-0.5">
                    Verify your registered details to set a new password. Staff &amp; Admin
                    accounts can request a reset from the University Administrator.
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
                  <label htmlFor="reset-reg-id" className="label-text">
                    Registration ID
                  </label>
                  <div className="relative">
                    <Hash className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      id="reset-reg-id"
                      type="text"
                      value={form.registrationId}
                      onChange={(e) => handleChange('registrationId', e.target.value)}
                      placeholder="e.g., 252U1R****"
                      className="input-field pl-10 uppercase placeholder:normal-case"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reset-email" className="label-text">
                    Registered Email ID
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      id="reset-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      placeholder="student@gmail.com"
                      className="input-field pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reset-phone" className="label-text">
                    Registered Phone Number
                  </label>
                  <div className="input-field flex items-center gap-2.5 overflow-hidden" style={{ padding: 0 }}>
                    <span
                      className="flex items-center justify-center gap-1.5 self-stretch px-3.5 text-[15px] font-bold text-slate-700 bg-slate-50 shrink-0 select-none"
                      style={{ borderRight: '1px solid #E2E8F0' }}
                    >
                      <Phone className="h-4 w-4 text-slate-400" />
                      +91
                    </span>
                    <input
                      id="reset-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={form.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      placeholder="9876543210"
                      className="w-full bg-transparent pr-4 py-2.5 text-[16px] text-slate-900 placeholder:text-slate-400 outline-none"
                      style={{ border: 'none', outline: 'none' }}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="reset-new-password" className="label-text">
                      New Password
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        id="reset-new-password"
                        type={showPassword ? 'text' : 'password'}
                        value={form.newPassword}
                        onChange={(e) => handleChange('newPassword', e.target.value)}
                        placeholder="Min 6 chars"
                        className="input-field pl-10 pr-10"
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

                  <div>
                    <label htmlFor="reset-confirm-password" className="label-text">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        id="reset-confirm-password"
                        type={showPassword ? 'text' : 'password'}
                        value={form.confirmPassword}
                        onChange={(e) => handleChange('confirmPassword', e.target.value)}
                        placeholder="Re-enter"
                        className="input-field pl-10"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-5 py-3 text-[16px] font-semibold text-white shadow-md shadow-indigo-500/20 hover:from-[#1D4ED8] hover:to-[#6D28D9] disabled:opacity-60"
                >
                  {loading ? 'Resetting Password...' : 'Reset Password'}
                </button>
              </form>
            </>
          )}
        </div>

        <div className="text-center">
          <Link
            to="/login?role=student"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#475569] hover:text-[#2563EB]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Student Login
          </Link>
        </div>
      </div>
    </div>
  );
}
