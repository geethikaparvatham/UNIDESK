import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, User, Hash, Mail, Phone, ArrowLeft, Eye, EyeOff, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';

export function RegisterPage() {
  useDocumentTitle('Student Registration');
  const navigate = useNavigate();
  const { register } = useAuth();
  const { toast } = useToast();

  const [form, setForm] = useState({
    systemId: '',
    fullName: '',
    email: '',
    contactNumber: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field, rawValue) => {
    let value = rawValue;
    if (field === 'fullName') {
      // Allow alphabets and spaces only (strip digits and special characters)
      value = rawValue.replace(/[^A-Za-z\s]/g, '');
    } else if (field === 'contactNumber') {
      // Allow digits only, capped at 10 digits (strip leading +91 when pasted)
      const digits = rawValue.replace(/\D/g, '');
      value = digits.length > 10 && digits.startsWith('91') ? digits.slice(2, 12) : digits.slice(0, 10);
    }
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (serverError) setServerError('');
  };

  const validate = () => {
    const next = {};
    if (!/^[A-Za-z0-9-]{4,24}$/.test(form.systemId.trim())) {
      next.systemId = 'Please enter a valid Registration ID (e.g., 252U1R****).';
    }
    if (form.fullName.trim().length < 3 || !/^[A-Za-z\s]+$/.test(form.fullName.trim())) {
      next.fullName = 'Full Name must contain alphabets only (minimum 3 letters, no numbers).';
    }
    if (!/^[a-zA-Z0-9._%+-]+@gmail\.com$/i.test(form.email.trim())) {
      next.email = 'Please enter a valid email address ending with @gmail.com.';
    }
    if (!/^[6-9]\d{9}$/.test(form.contactNumber.trim())) {
      next.contactNumber = 'Contact number must start with 9, 8, 7, or 6 and be exactly 10 digits.';
    }
    if (form.password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    if (form.password !== form.confirmPassword) {
      next.confirmPassword = 'Passwords do not match.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setServerError('');

    const res = await register(form);
    setSubmitting(false);
    if (!res.ok) {
      setServerError(res.error);
      toast.error('Registration failed', res.error);
      return;
    }
    toast.success(
      'Registration successful!',
      `Welcome, ${res.user.name}. Your account is permanently saved in MongoDB.`
    );
    navigate('/student/dashboard', { replace: true });
  };

  return (
    <div className="min-h-screen w-full bg-white flex flex-col">
      {/* Upper Full-Width Background Photograph Section with Dark Overlay */}
      <section className="relative w-full min-h-[430px] sm:min-h-[480px] lg:min-h-[510px] overflow-hidden bg-slate-900">
        <img
          src="/images/aurora-students.jpg"
          alt="Aurora Deemed to be University students and faculty"
          className="absolute inset-0 h-full w-full object-cover object-[center_22%]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(15,23,42,0.78) 0%, rgba(15,23,42,0.68) 55%, rgba(15,23,42,0.84) 100%)',
          }}
        />

        {/* Top Bar: Back to Home (Left) & User Login (Right) */}
        <div className="relative z-10 w-full px-4 sm:px-8 lg:px-12 pt-5 flex items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-white/15 px-4 sm:px-5 py-2.5 text-[15px] sm:text-[16px] font-semibold text-white backdrop-blur-md shadow-sm transition-all hover:bg-white hover:text-[#111827]"
          >
            <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
            Back to Home
          </Link>
          <Link
            to="/login?role=student"
            className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-white/15 px-4 sm:px-6 py-2.5 text-[15px] sm:text-[16px] font-semibold text-white backdrop-blur-md shadow-sm transition-all hover:bg-white hover:text-[#111827]"
          >
            <User className="h-4 w-4 sm:h-5 sm:w-5" />
            User Login
          </Link>
        </div>

        {/* Top-Center Aurora University Logo & Portal Heading */}
        <div className="relative z-10 flex flex-col items-center justify-center text-center px-4 pt-6 sm:pt-8 pb-36 sm:pb-44">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-2xl bg-white px-6 py-3 shadow-xl transition-transform hover:scale-[1.02]"
          >
            <img
              src="/images/aurora-wordmark.jpg"
              alt="Aurora Deemed to be University"
              className="h-11 sm:h-14 w-auto object-contain"
            />
          </Link>

          <h1 className="mt-6 font-display text-[30px] sm:text-[42px] lg:text-[48px] font-extrabold tracking-tight text-white leading-tight drop-shadow-sm max-w-3xl">
            Grievance Redressal Online Portal
          </h1>
          <p className="mt-2.5 text-[16px] sm:text-[18px] text-slate-200 max-w-xl">
            Aurora Deemed to be University · Official Student Registration
          </p>
        </div>

        {/* Decorative Wave Transition to Pure White Lower Section */}
        <div className="pointer-events-none absolute inset-x-0 bottom-[-1px] z-10 w-full leading-none">
          <svg
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            xmlns="http://www.w3.org/2000/svg"
            className="block w-full h-16 sm:h-24 lg:h-28"
            aria-hidden="true"
          >
            <path
              d="M0,48 C240,120 480,0 720,56 C960,112 1200,16 1440,64 L1440,120 L0,120 Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>
      </section>

      {/* Pure White Lower Section with Centered Overlapping Registration Card */}
      <main className="relative z-20 flex-1 w-full bg-white pb-16">
        <div className="mx-auto w-[calc(100%-2rem)] max-w-[540px] -mt-28 sm:-mt-32 lg:-mt-36">
          <div className="rounded-3xl border border-slate-200/90 bg-white p-7 sm:p-10 shadow-[0_24px_60px_-16px_rgba(15,23,42,0.18)]">
            <div className="text-center mb-7">
              <h2 className="font-display text-[26px] sm:text-[30px] font-extrabold text-[#111827] tracking-tight">
                Student Registration
              </h2>
              <p className="mt-1.5 text-[15px] sm:text-[16px] text-[#64748B]">
                Register your details to submit and track complaints.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {serverError && (
                <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[15px] font-medium text-rose-700">
                  <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                  <span>{serverError}</span>
                </div>
              )}

              {/* 1. Registration ID */}
              <div>
                <label htmlFor="reg-system-id" className="label-text">
                  Registration ID
                </label>
                <div className="relative">
                  <Hash className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <input
                    id="reg-system-id"
                    type="text"
                    value={form.systemId}
                    onChange={(e) => handleChange('systemId', e.target.value)}
                    placeholder="e.g., 252U1R****"
                    className={`input-field pl-11 uppercase placeholder:normal-case ${
                      errors.systemId ? 'input-error' : ''
                    }`}
                  />
                </div>
                {errors.systemId && (
                  <p className="mt-1.5 text-sm font-medium text-rose-600">{errors.systemId}</p>
                )}
              </div>

              {/* 2. Full Name */}
              <div>
                <label htmlFor="reg-full-name" className="label-text">
                  Full Name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <input
                    id="reg-full-name"
                    type="text"
                    value={form.fullName}
                    onChange={(e) => handleChange('fullName', e.target.value)}
                    placeholder="Enter your full name (alphabets only)"
                    className={`input-field pl-11 ${errors.fullName ? 'input-error' : ''}`}
                  />
                </div>
                {errors.fullName && (
                  <p className="mt-1.5 text-sm font-medium text-rose-600">{errors.fullName}</p>
                )}
              </div>

              {/* 3. Email ID */}
              <div>
                <label htmlFor="reg-email" className="label-text">
                  Email ID
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <input
                    id="reg-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="student@gmail.com"
                    className={`input-field pl-11 ${errors.email ? 'input-error' : ''}`}
                  />
                </div>
                {errors.email && (
                  <p className="mt-1.5 text-sm font-medium text-rose-600">{errors.email}</p>
                )}
              </div>

              {/* 4. Contact Number */}
              <div>
                <label htmlFor="reg-contact" className="label-text">
                  Contact Number
                </label>
                <div
                  className={`input-field flex items-center gap-2.5 overflow-hidden ${
                    errors.contactNumber ? 'input-error' : ''
                  }`}
                  style={{ padding: 0 }}
                >
                  <span
                    className="flex items-center justify-center gap-1.5 self-stretch px-3.5 text-[15px] font-bold text-slate-700 bg-slate-50 shrink-0 select-none"
                    style={{ borderRight: '1px solid #E2E8F0' }}
                  >
                    <Phone className="h-4 w-4 text-slate-400" />
                    +91
                  </span>
                  <input
                    id="reg-contact"
                    type="tel"
                    value={form.contactNumber}
                    onChange={(e) => handleChange('contactNumber', e.target.value)}
                    maxLength={10}
                    inputMode="numeric"
                    placeholder="9876543210"
                    className="w-full bg-transparent pr-4 py-2.5 text-[16px] text-slate-900 placeholder:text-slate-400 outline-none"
                    style={{ border: 'none', outline: 'none' }}
                  />
                </div>
                {errors.contactNumber && (
                  <p className="mt-1.5 text-sm font-medium text-rose-600">
                    {errors.contactNumber}
                  </p>
                )}
              </div>

              {/* 5. Password & Confirm Password */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="reg-password" className="label-text">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                      id="reg-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={form.password}
                      onChange={(e) => handleChange('password', e.target.value)}
                      placeholder="Min 6 characters"
                      className={`input-field pl-11 pr-11 ${errors.password ? 'input-error' : ''}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1.5 text-sm font-medium text-rose-600">{errors.password}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-confirm-password" className="label-text">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                      id="reg-confirm-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={form.confirmPassword}
                      onChange={(e) => handleChange('confirmPassword', e.target.value)}
                      placeholder="Re-enter password"
                      className={`input-field pl-11 ${
                        errors.confirmPassword ? 'input-error' : ''
                      }`}
                    />
                  </div>
                  {errors.confirmPassword && (
                    <p className="mt-1.5 text-sm font-medium text-rose-600">
                      {errors.confirmPassword}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-6 py-3.5 text-[17px] font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:from-[#1D4ED8] hover:to-[#6D28D9] disabled:opacity-60 mt-2"
              >
                {submitting ? 'Registering...' : 'Register'}
              </button>
            </form>

            <p className="mt-6 text-center text-[16px] text-[#475569]">
              Already Registered?{' '}
              <Link
                to="/login?role=student"
                className="font-bold text-[#2563EB] hover:text-[#1D4ED8] hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>

        <footer className="mt-12 text-center px-4 text-[15px] text-slate-500">
          © {new Date().getFullYear()} Aurora Deemed to be University · UniDesk Portal
        </footer>
      </main>
    </div>
  );
}
