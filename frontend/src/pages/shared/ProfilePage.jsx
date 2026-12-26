import React, { useState } from 'react';
import { Save, KeyRound, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { Avatar } from '../../components/ui/Avatar.jsx';
import { RoleBadge } from '../../components/ui/Badges.jsx';
import { AVATAR_PALETTES, COURSES, DEPARTMENTS, YEARS_OF_STUDY } from '../../data/constants.js';
import { formatDate } from '../../utils/formatters.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';

const sanitizeIndianPhone = (raw) => {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length > 10 && digits.startsWith('91')) {
    return digits.slice(2, 12);
  }
  return digits.slice(0, 10);
};

export function ProfilePage() {
  useDocumentTitle('My Profile');
  const { currentUser, updateProfile, updatePassword } = useAuth();
  const { toast } = useToast();

  const [form, setForm] = useState({
    name: currentUser?.name || '',
    phone: sanitizeIndianPhone(currentUser?.phone),
    department: currentUser?.department || DEPARTMENTS[0],
    course: currentUser?.course || COURSES[0],
    year: currentUser?.year || YEARS_OF_STUDY[0],
    hostel: currentUser?.hostel || '',
    office: currentUser?.office || '',
    designation: currentUser?.designation || '',
    bio: currentUser?.bio || '',
    avatarColor: currentUser?.avatarColor || AVATAR_PALETTES[0],
  });

  const [pwdForm, setPwdForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [pwdError, setPwdError] = useState('');

  const [phoneError, setPhoneError] = useState('');

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setPhoneError('');
    if (!form.name.trim()) {
      toast.error('Name required', 'Full name cannot be empty.');
      return;
    }
    const cleanPhone = sanitizeIndianPhone(form.phone);
    if ((currentUser?.role === 'student' || cleanPhone) && !/^[6-9]\d{9}$/.test(cleanPhone)) {
      const msg = 'Phone number must start with 9, 8, 7, or 6 and be exactly 10 digits.';
      setPhoneError(msg);
      toast.error('Invalid phone number', msg);
      return;
    }
    const res = await updateProfile({
      name: form.name.trim(),
      phone: cleanPhone,
      department: form.department,
      bio: form.bio.trim(),
      avatarColor: form.avatarColor,
      ...(currentUser.role === 'student'
        ? { course: form.course, year: form.year, hostel: form.hostel.trim() }
        : { office: form.office.trim(), designation: form.designation.trim() }),
    });
    if (!res.ok) {
      toast.error('Update failed', res.error);
      return;
    }
    toast.success('Profile saved', 'Your account details have been updated in MongoDB.');
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setPwdError('');
    if (!pwdForm.currentPassword) {
      setPwdError('Please enter your current password.');
      return;
    }
    if (pwdForm.newPassword.length < 6) {
      setPwdError('New password must be at least 6 characters long.');
      return;
    }
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      setPwdError('New passwords do not match.');
      return;
    }
    const res = await updatePassword(pwdForm.currentPassword, pwdForm.newPassword);
    if (!res.ok) {
      setPwdError(res.error);
      return;
    }
    setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    toast.success('Password updated', 'Your new password is now saved securely in MongoDB.');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="My Profile"
        subtitle="Manage your personal information, university contact details, and account security."
      />

      <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
        {/* Left Summary Card */}
        <div className="surface-card p-6 h-fit space-y-5">
          <div className="flex flex-col items-center text-center">
            <Avatar name={form.name || currentUser?.name} color={form.avatarColor} size="xl" />
            <h2 className="mt-4 font-display text-[22px] font-bold text-slate-900">
              {currentUser?.name}
            </h2>
            <p className="text-[15px] text-slate-500 mt-1">{currentUser?.email}</p>
            <div className="mt-2.5 flex items-center gap-2">
              <RoleBadge role={currentUser?.role} />
              <span className="font-mono text-[11px] font-semibold text-slate-500 bg-slate-100 rounded px-2 py-0.5">
                {currentUser?.studentId || currentUser?.id}
              </span>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <p className="label-text text-center mb-2.5">Avatar Accent</p>
            <div className="flex items-center justify-center gap-2">
              {AVATAR_PALETTES.map((palette) => {
                const selected = form.avatarColor === palette;
                return (
                  <button
                    key={palette}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, avatarColor: palette }))}
                    className={`flex h-7 w-7 items-center justify-center rounded-full ${palette} transition-transform ${
                      selected ? 'ring-2 ring-offset-2 ring-teal-600 scale-105' : 'opacity-75 hover:opacity-100'
                    }`}
                    aria-label={`Select avatar color ${palette}`}
                  >
                    {selected && <Check className="h-3.5 w-3.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          <dl className="border-t border-slate-100 pt-4 space-y-3 text-[15px]">
            <div className="flex justify-between gap-2">
              <dt className="text-slate-400">Account Status</dt>
              <dd className="font-semibold text-teal-700">{currentUser?.status || 'Active'}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-400">Member Since</dt>
              <dd className="font-semibold text-slate-700">{formatDate(currentUser?.joinedAt)}</dd>
            </div>
          </dl>
        </div>

        {/* Right Edit Forms */}
        <div className="space-y-6">
          <form onSubmit={handleSaveProfile} className="surface-card p-6 space-y-4">
            <h3 className="font-display text-[20px] font-bold text-slate-900 border-b border-slate-100 pb-3">
              Personal Information
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Full Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">University Email</label>
                <input
                  type="email"
                  disabled
                  value={currentUser?.email || ''}
                  className="input-field"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Department</label>
                <select
                  value={form.department}
                  onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
                  className="input-field"
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="profile-phone" className="label-text">
                  Phone Number
                </label>
                <div
                  className={`input-field flex items-center gap-2.5 p-0 overflow-hidden ${
                    phoneError ? 'input-error' : ''
                  }`}
                  style={{ padding: 0 }}
                >
                  <span
                    className="flex items-center justify-center self-stretch px-3.5 text-[15px] font-bold text-slate-700 bg-slate-50 shrink-0 select-none"
                    style={{ borderRight: '1px solid #E2E8F0' }}
                  >
                    +91
                  </span>
                  <input
                    id="profile-phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={form.phone}
                    onChange={(e) => {
                      const nextPhone = sanitizeIndianPhone(e.target.value);
                      setForm((p) => ({ ...p, phone: nextPhone }));
                      if (phoneError) setPhoneError('');
                    }}
                    placeholder="9876543210"
                    className="w-full bg-transparent pr-4 py-2.5 text-[16px] text-slate-900 placeholder:text-slate-400 outline-none"
                    style={{ border: 'none', outline: 'none' }}
                  />
                </div>
                {phoneError && (
                  <p className="mt-1.5 text-[13px] font-semibold text-rose-600">{phoneError}</p>
                )}
              </div>
            </div>

            {currentUser?.role === 'student' ? (
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="label-text">Course / Program</label>
                  <select
                    value={form.course}
                    onChange={(e) => setForm((p) => ({ ...p, course: e.target.value }))}
                    className="input-field"
                  >
                    {COURSES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label-text">Year of Study</label>
                  <select
                    value={form.year}
                    onChange={(e) => setForm((p) => ({ ...p, year: e.target.value }))}
                    className="input-field"
                  >
                    {YEARS_OF_STUDY.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label-text">Hostel / Residence</label>
                  <input
                    type="text"
                    value={form.hostel}
                    onChange={(e) => setForm((p) => ({ ...p, hostel: e.target.value }))}
                    placeholder="Oakwood Hall, Room B-314"
                    className="input-field"
                  />
                </div>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text">Designation</label>
                  <input
                    type="text"
                    value={form.designation}
                    onChange={(e) => setForm((p) => ({ ...p, designation: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Office Location</label>
                  <input
                    type="text"
                    value={form.office}
                    onChange={(e) => setForm((p) => ({ ...p, office: e.target.value }))}
                    className="input-field"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="label-text">Short Bio</label>
              <textarea
                rows={3}
                value={form.bio}
                onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
                placeholder="Brief note about your role, research, or campus involvement..."
                className="input-field resize-none"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button type="submit" className="btn-primary">
                <Save className="h-4 w-4" />
                Save Profile Changes
              </button>
            </div>
          </form>

          {/* Security Form */}
          <form onSubmit={handleUpdatePassword} className="surface-card p-6 space-y-4">
            <h3 className="font-display text-[20px] font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-teal-600" />
              Change Password
            </h3>

            {pwdError && (
              <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {pwdError}
              </p>
            )}

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="label-text">Current Password</label>
                <input
                  type="password"
                  value={pwdForm.currentPassword}
                  onChange={(e) => setPwdForm((p) => ({ ...p, currentPassword: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">New Password</label>
                <input
                  type="password"
                  value={pwdForm.newPassword}
                  onChange={(e) => setPwdForm((p) => ({ ...p, newPassword: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Confirm Password</label>
                <input
                  type="password"
                  value={pwdForm.confirmPassword}
                  onChange={(e) => setPwdForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                  className="input-field"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button type="submit" className="btn-secondary">
                Update Password
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
