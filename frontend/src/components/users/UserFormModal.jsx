import React, { useEffect, useState } from 'react';
import { Modal } from '../ui/Modal.jsx';
import { DEPARTMENTS, YEARS_OF_STUDY } from '../../data/constants.js';

const sanitizeIndianPhone = (raw) => {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length > 10 && digits.startsWith('91')) {
    return digits.slice(2, 12);
  }
  return digits.slice(0, 10);
};

export function UserFormModal({ open, onClose, role = 'management', initialUser = null, onSave }) {
  const isEditing = Boolean(initialUser);
  const isStaff = role === 'management' || role === 'staff';

  const [form, setForm] = useState({
    name: '',
    email: '',
    department: DEPARTMENTS[0],
    designation: '',
    specialty: 'Academic',
    year: YEARS_OF_STUDY[0],
    studentId: '',
    phone: '',
    office: '',
    hostel: 'Day Scholar',
    status: 'Active',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) {
      if (initialUser) {
        setForm({
          name: initialUser.name || '',
          email: initialUser.email || '',
          department: initialUser.department || DEPARTMENTS[0],
          designation: initialUser.designation || '',
          specialty: initialUser.specialty || 'Academic',
          year: initialUser.year || YEARS_OF_STUDY[0],
          studentId: initialUser.studentId || initialUser.id || '',
          phone: sanitizeIndianPhone(initialUser.phone),
          office: initialUser.office || '',
          hostel: initialUser.hostel || 'Day Scholar',
          status: initialUser.status || 'Active',
        });
      } else {
        setForm({
          name: '',
          email: '',
          department: DEPARTMENTS[0],
          designation: '',
          specialty: 'Academic',
          year: YEARS_OF_STUDY[0],
          studentId: '',
          phone: '',
          office: '',
          hostel: 'Day Scholar',
          status: 'Active',
        });
      }
      setErrors({});
    }
  }, [open, initialUser, isStaff]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.name.trim()) next.name = 'Full name is required.';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      next.email = 'Enter a valid university email address.';
    }
    if (isStaff && !form.designation.trim()) {
      next.designation = 'Designation is required for staff coordinators.';
    }
    const cleanPhone = sanitizeIndianPhone(form.phone);
    if ((!isStaff || cleanPhone) && !/^[6-9]\d{9}$/.test(cleanPhone)) {
      next.phone = 'Phone number must start with 9, 8, 7, or 6 and be exactly 10 digits.';
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const payload = {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      department: form.department,
      phone: cleanPhone,
      status: form.status,
      ...(isStaff
        ? {
            role: 'management',
            designation: form.designation.trim(),
            specialty: form.specialty,
            office: form.office.trim(),
            password: initialUser?.password || 'Management@123',
          }
        : {
            role: 'student',
            year: form.year,
            hostel: form.hostel.trim() || 'Day Scholar',
            ...(form.studentId.trim() ? { studentId: form.studentId.trim().toUpperCase() } : {}),
            password: initialUser?.password || 'Student@123',
          }),
    };

    onSave(payload, initialUser?.id);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? `Edit ${isStaff ? 'Staff Member' : 'Student'}` : `Add New ${isStaff ? 'Staff Member' : 'Student'}`}
      subtitle={
        isEditing
          ? `Updating profile for ${initialUser.id}`
          : `Default demo password: ${isStaff ? 'Management@123' : 'Student@123'}`
      }
      maxWidth="max-w-xl"
      footer={
        <>
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" form="user-form" className="btn-primary">
            {isEditing ? 'Save Changes' : `Create ${isStaff ? 'Staff' : 'Student'}`}
          </button>
        </>
      }
    >
      <form id="user-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder={isStaff ? 'Dr. Jordan Patel' : 'Riya Sharma'}
              className={`input-field ${errors.name ? 'input-error' : ''}`}
            />
            {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
          </div>

          <div>
            <label className="label-text">
              University Email <span className="text-rose-500">*</span>
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              placeholder="name@unidesk.edu"
              className={`input-field ${errors.email ? 'input-error' : ''}`}
            />
            {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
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

          {isStaff ? (
            <div>
              <label className="label-text">Primary Sector</label>
              <select
                value={form.specialty}
                onChange={(e) => setForm((p) => ({ ...p, specialty: e.target.value }))}
                className="input-field"
              >
                <option value="Academic">Academic</option>
                <option value="Non-Academic">Non-Academic</option>
              </select>
            </div>
          ) : (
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
          )}
        </div>

        {isStaff ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">
                Designation <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.designation}
                onChange={(e) => setForm((p) => ({ ...p, designation: e.target.value }))}
                placeholder="e.g., Examination Coordinator"
                className={`input-field ${errors.designation ? 'input-error' : ''}`}
              />
              {errors.designation && (
                <p className="mt-1 text-xs text-rose-600">{errors.designation}</p>
              )}
            </div>
            <div>
              <label className="label-text">Office Location</label>
              <input
                type="text"
                value={form.office}
                onChange={(e) => setForm((p) => ({ ...p, office: e.target.value }))}
                placeholder="Tech Tower, Room 304"
                className="input-field"
              />
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Student ID</label>
              <input
                type="text"
                disabled={isEditing}
                value={form.studentId}
                onChange={(e) => setForm((p) => ({ ...p, studentId: e.target.value }))}
                placeholder="Auto-generated if blank"
                className="input-field font-mono"
              />
            </div>
            <div>
              <label className="label-text">Hostel / Residence</label>
              <input
                type="text"
                value={form.hostel}
                onChange={(e) => setForm((p) => ({ ...p, hostel: e.target.value }))}
                placeholder="Day Scholar"
                className="input-field"
              />
            </div>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="user-form-phone" className="label-text">
              Phone Number
            </label>
            <div
              className={`input-field flex items-center gap-2.5 overflow-hidden ${
                errors.phone ? 'input-error' : ''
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
                id="user-form-phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={form.phone}
                onChange={(e) => {
                  const nextPhone = sanitizeIndianPhone(e.target.value);
                  setForm((p) => ({ ...p, phone: nextPhone }));
                  if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
                }}
                placeholder="9876543210"
                className="w-full bg-transparent pr-4 py-2.5 text-[16px] text-slate-900 placeholder:text-slate-400 outline-none"
                style={{ border: 'none', outline: 'none' }}
              />
            </div>
            {errors.phone && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.phone}</p>}
          </div>
          <div>
            <label className="label-text">Account Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              className="input-field"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>
      </form>
    </Modal>
  );
}
