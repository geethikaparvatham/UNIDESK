import React, { useEffect, useState } from 'react';
import { Modal } from '../ui/Modal.jsx';
import { DEPARTMENTS, YEARS_OF_STUDY } from '../../data/constants.js';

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
          phone: initialUser.phone || '',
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
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const payload = {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      department: form.department,
      phone: form.phone.trim(),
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
            <label className="label-text">Phone</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              placeholder="+1 (555) 284-XXXX"
              className="input-field"
            />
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
