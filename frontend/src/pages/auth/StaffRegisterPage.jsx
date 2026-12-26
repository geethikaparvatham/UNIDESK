import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Briefcase,
  AlertCircle,
  ArrowLeft,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { DEPARTMENTS } from '../../data/constants.js';

export function StaffRegisterPage() {
  useDocumentTitle('Staff Registration');
  const navigate = useNavigate();
  const { registerStaff } = useAuth();
  const { toast } = useToast();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    department: DEPARTMENTS[0],
    designation: 'Assistant Professor',
    specialty: 'Academic',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (field, rawValue) => {
    let value = rawValue;
    if (field === 'fullName') {
      value = rawValue.replace(/[^A-Za-z.\s]/g, '');
    }
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.fullName.trim().length < 3 || !/^[A-Za-z.\s]+$/.test(form.fullName.trim())) {
      setError('Full Name must contain only alphabets, spaces, or periods (min 3 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.designation.trim().length < 2) {
      setError('Please enter your designation (e.g., Assistant Professor, HOD).');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    const res = await registerStaff(form);
    setLoading(false);

    if (!res.ok) {
      setError(res.error);
      toast.error('Registration failed', res.error);
      return;
    }

    toast.success(
      'Staff account created!',
      `Welcome, ${res.user.name} (${res.user.id}). Students can now select you directly.`
    );
    navigate('/management/dashboard', { replace: true });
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

        {/* Top Bar: Back to Home (Left) & Staff Login (Right) */}
        <div className="relative z-10 w-full px-4 sm:px-8 lg:px-12 pt-5 flex items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-white/15 px-4 sm:px-5 py-2.5 text-[15px] sm:text-[16px] font-semibold text-white backdrop-blur-md shadow-sm transition-all hover:bg-white hover:text-[#111827]"
          >
            <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
            Back to Home
          </Link>
          <Link
            to="/staff-login"
            className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-white/15 px-4 sm:px-6 py-2.5 text-[15px] sm:text-[16px] font-semibold text-white backdrop-blur-md shadow-sm transition-all hover:bg-white hover:text-[#111827]"
          >
            <User className="h-4 w-4 sm:h-5 sm:w-5" />
            Staff Login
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
            Aurora Deemed to be University · Official Staff Registration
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
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5]">
                <Briefcase className="h-6 w-6" />
              </div>
              <h2 className="font-display text-[26px] sm:text-[30px] font-extrabold text-[#111827] tracking-tight">
                Staff Registration
              </h2>
              <p className="mt-1.5 text-[15px] sm:text-[16px] text-[#64748B]">
                Register as faculty/staff to receive and resolve student complaints sent privately to you.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {error && (
                <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[15px] font-medium text-rose-700">
                  <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label htmlFor="staff-reg-name" className="label-text">
                  Full Name
                </label>
                <input
                  id="staff-reg-name"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => handleChange('fullName', e.target.value)}
                  placeholder="e.g., Dr. Ravi Kumar"
                  className="input-field"
                />
              </div>

              <div>
                <label htmlFor="staff-reg-email" className="label-text">
                  Staff Email Address
                </label>
                <input
                  id="staff-reg-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="e.g., ravi.kumar@aurora.edu.in"
                  className="input-field"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="staff-reg-dept" className="label-text">
                    Department
                  </label>
                  <select
                    id="staff-reg-dept"
                    value={form.department}
                    onChange={(e) => handleChange('department', e.target.value)}
                    className="input-field"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="staff-reg-specialty" className="label-text">
                    Sector
                  </label>
                  <select
                    id="staff-reg-specialty"
                    value={form.specialty}
                    onChange={(e) => handleChange('specialty', e.target.value)}
                    className="input-field"
                  >
                    <option value="Academic">Academic</option>
                    <option value="Non-Academic">Non-Academic</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="staff-reg-designation" className="label-text">
                  Designation
                </label>
                <input
                  id="staff-reg-designation"
                  type="text"
                  value={form.designation}
                  onChange={(e) => handleChange('designation', e.target.value)}
                  placeholder="e.g., Assistant Professor, HOD, Faculty Advisor"
                  className="input-field"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="staff-reg-pass" className="label-text">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="staff-reg-pass"
                      type={showPassword ? 'text' : 'password'}
                      value={form.password}
                      onChange={(e) => handleChange('password', e.target.value)}
                      placeholder="Min 6 characters"
                      className="input-field pr-11"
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
                </div>
                <div>
                  <label htmlFor="staff-reg-confirm" className="label-text">
                    Confirm Password
                  </label>
                  <input
                    id="staff-reg-confirm"
                    type={showPassword ? 'text' : 'password'}
                    value={form.confirmPassword}
                    onChange={(e) => handleChange('confirmPassword', e.target.value)}
                    placeholder="Re-enter password"
                    className="input-field"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-6 py-3.5 text-[17px] font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:from-[#1D4ED8] hover:to-[#6D28D9] disabled:opacity-60 mt-2"
              >
                {loading ? 'Creating Account...' : 'Create Staff Account'}
              </button>
            </form>

            <p className="mt-6 text-center text-[16px] text-[#475569]">
              Already have a staff account?{' '}
              <Link
                to="/staff-login"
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
