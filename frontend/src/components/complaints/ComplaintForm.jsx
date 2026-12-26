import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Building2,
  UploadCloud,
  X,
  FileText,
  Check,
  CheckCircle2,
  ArrowRight,
  RotateCcw,
  Send,
  ShieldCheck,
  UserCheck,
  Camera,
  Clock,
  Paperclip,
} from 'lucide-react';
import { CameraCaptureModal } from '../ui/CameraCaptureModal.jsx';
import {
  CATEGORIES_BY_SECTOR,
  COMPLAINT_PRIORITIES,
  DEPARTMENTS,
} from '../../data/constants.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { ConfirmDialog, Modal } from '../ui/Modal.jsx';
import { formatFileSize } from '../../utils/formatters.js';

const MAX_DESC_CHARS = 1000;
const MAX_TITLE_CHARS = 120;
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB (matches Multer limit)

const formatShortDepartment = (dept) => {
  if (!dept) return '';
  if (dept.trim().toLowerCase() === 'computer science & engineering') {
    return 'CSE';
  }
  return dept;
};

export function ComplaintForm() {
  const { currentUser } = useAuth();
  const { createComplaint, facultyList, settings } = useData();
  const { toast } = useToast();
  const fileInputRef = useRef(null);
  const nativeCameraRef = useRef(null);

  const initialForm = {
    title: '',
    sector: 'Academic',
    category: CATEGORIES_BY_SECTOR.Academic[0],
    department: currentUser?.department || DEPARTMENTS[0],
    facultyId: '',
    description: '',
    priority: 'Medium',
    timeLimit: 'Within 7 Days',
  };

  const [form, setForm] = useState(initialForm);
  const [attachment, setAttachment] = useState(null);
  const [attachmentFile, setAttachmentFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const [cameraModalOpen, setCameraModalOpen] = useState(false);
  const [guidelinesModalOpen, setGuidelinesModalOpen] = useState(false);
  const [agreedGuidelines, setAgreedGuidelines] = useState(false);
  const [submittedComplaint, setSubmittedComplaint] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const availableCategories = CATEGORIES_BY_SECTOR[form.sector] || [];
  const filteredFaculty = facultyList.filter(
    (f) => !f.specialty || f.specialty === 'Both' || f.specialty === form.sector
  );
  const isDirty =
    form.title.trim() !== '' ||
    form.description.trim() !== '' ||
    attachment !== null;

  const handleSectorChange = (sector) => {
    setForm((prev) => ({
      ...prev,
      sector,
      category: CATEGORIES_BY_SECTOR[sector][0],
      facultyId: '',
    }));
    setErrors((prev) => ({ ...prev, category: undefined, facultyId: undefined }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_BYTES) {
      setErrors((prev) => ({
        ...prev,
        attachment: 'File exceeds the 5 MB limit. Please upload a smaller file.',
      }));
      e.target.value = '';
      return;
    }

    const allowed = [
      'image/png',
      'image/jpeg',
      'image/webp',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    if (!allowed.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        attachment: 'Unsupported format. Please upload PNG, JPG, WebP, PDF, DOC, or DOCX.',
      }));
      e.target.value = '';
      return;
    }

    setErrors((prev) => ({ ...prev, attachment: undefined }));
    setAttachmentFile(file);

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        setAttachment({
          name: file.name,
          size: file.size,
          type: file.type,
          previewUrl: typeof reader.result === 'string' ? reader.result : null,
        });
      };
      reader.readAsDataURL(file);
    } else {
      setAttachment({
        name: file.name,
        size: file.size,
        type: file.type,
        previewUrl: null,
      });
    }
  };

  const handleCameraCapture = (file, previewUrl) => {
    setErrors((prev) => ({ ...prev, attachment: undefined }));
    setAttachmentFile(file);
    setAttachment({
      name: file.name,
      size: file.size,
      type: file.type,
      previewUrl,
    });
    toast.success('Photo captured', 'Your camera photo has been attached to the complaint.');
  };

  const removeAttachment = () => {
    setAttachment(null);
    setAttachmentFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (nativeCameraRef.current) nativeCameraRef.current.value = '';
  };

  const validate = () => {
    const next = {};
    if (form.title.trim().length < 8) {
      next.title = 'Please enter a concise title (at least 8 characters).';
    }
    if (!form.category) {
      next.category = 'Please choose a complaint category.';
    }
    if (!form.department) {
      next.department = 'Please select the relevant department.';
    }
    if (form.description.trim().length < 25) {
      next.description = 'Please provide sufficient details (at least 25 characters).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  // Submit only after inline Terms and Conditions checkbox is checked
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!agreedGuidelines || isSubmitting) return;
    if (!validate()) {
      toast.error('Please review the form', 'Some fields need attention before submitting.');
      return;
    }
    setIsSubmitting(true);
    try {
      const created = await createComplaint({ ...form, file: attachmentFile }, currentUser);
      setGuidelinesModalOpen(false);
      setAgreedGuidelines(false);
      setSubmittedComplaint(created);
      toast.success('Submission received.');
    } catch (err) {
      toast.error('Submission failed', err.message || 'Could not submit your complaint.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm(initialForm);
    setAttachment(null);
    setAttachmentFile(null);
    setAgreedGuidelines(false);
    setErrors({});
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (nativeCameraRef.current) nativeCameraRef.current.value = '';
  };

  if (submittedComplaint) {
    const dashboardPath =
      currentUser?.role === 'staff' || currentUser?.role === 'management'
        ? '/management/dashboard'
        : '/student/dashboard';
    return (
      <div className="surface-card p-10 sm:p-14 text-center max-w-xl mx-auto animate-scale-in">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EEF2FF] border border-[#C7D2FE] text-[#2563EB] mb-6">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h2 className="font-display text-[32px] sm:text-[36px] font-extrabold text-[#111827] tracking-tight">
          Submission received.
        </h2>
        <div className="mt-5 rounded-xl border border-[#C7D2FE] bg-[#F5F7FF] p-4 text-left text-[15px] text-[#334155] space-y-1.5">
          <p>
            <strong>Complaint ID:</strong>{' '}
            <span className="font-mono font-bold text-[#1D4ED8]">{submittedComplaint.id}</span>
          </p>
          <p>
            <strong>Main Category:</strong> {submittedComplaint.sector} · {submittedComplaint.category}
          </p>
          <p>
            <strong>Status:</strong> {submittedComplaint.status}
          </p>
          {submittedComplaint.timeLimit && (
            <p>
              <strong>Time Limit:</strong> {submittedComplaint.timeLimit}
            </p>
          )}
          {submittedComplaint.dueDate && (
            <p>
              <strong>Due Date:</strong> {new Date(submittedComplaint.dueDate).toLocaleString()}
            </p>
          )}
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          <Link to={dashboardPath} className="btn-primary">
            Back to Dashboard
            <ArrowRight className="h-5 w-5" />
          </Link>
          <button
            type="button"
            onClick={() => {
              setSubmittedComplaint(null);
              handleReset();
            }}
            className="btn-secondary"
          >
            Submit Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-7" noValidate>
        {/* Sector Selector */}
        <div>
          <span className="label-text">
            Complaint Sector <span className="text-rose-500">*</span>
          </span>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              {
                id: 'Academic',
                title: 'Academic',
                desc: 'Faculty, exams, internal marks, timetable, courses & labs.',
                icon: BookOpen,
              },
              {
                id: 'Non-Academic',
                title: 'Non-Academic',
                desc: 'Hostel, transport, library, canteen, sanitation & campus infra.',
                icon: Building2,
              },
            ].map((item) => {
              const Icon = item.icon;
              const selected = form.sector === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSectorChange(item.id)}
                  className={`flex items-start gap-4 rounded-2xl border-2 p-5 text-left transition-all ${
                    selected
                      ? 'border-[#2563EB] bg-[#F5F7FF] shadow-md shadow-indigo-500/10'
                      : 'border-[#E2E8F8] bg-white hover:border-[#C7D2FE]'
                  }`}
                >
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                      selected
                        ? 'bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white shadow-sm'
                        : 'bg-[#EEF2FF] text-[#4F46E5]'
                    }`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <p className="font-display text-[20px] font-bold text-[#111827]">
                        {item.title}
                      </p>
                      {selected && (
                        <span className="rounded-full bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-3 py-0.5 text-[12px] font-bold text-white">
                          Selected
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-[16px] text-[#475569] leading-relaxed">{item.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Concerned Faculty / Staff (Optional Single Select) */}
        <div className="rounded-2xl border border-[#C7D2FE] bg-gradient-to-br from-[#F5F7FF] to-[#F8F5FF] p-6 space-y-3.5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-[#C7D2FE] text-[#2563EB] shadow-sm">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <label htmlFor="complaint-faculty" className="label-text mb-0 text-[#111827]">
                {form.sector === 'Academic'
                  ? 'Select Concerned Faculty Member'
                  : 'Select Concerned Staff Member'}{' '}
                <span className="text-slate-500 font-medium">(Optional)</span>
              </label>
              <p className="text-[15px] sm:text-[16px] text-[#475569] mt-0.5 leading-relaxed">
                Select a specific {form.sector === 'Academic' ? 'faculty' : 'staff'} member to handle your complaint directly, or leave this blank to send it to the concerned department queue. Your identity stays completely anonymous.
              </p>
            </div>
          </div>
          <select
            id="complaint-faculty"
            value={form.facultyId}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, facultyId: e.target.value }));
              if (errors.facultyId) setErrors((prev) => ({ ...prev, facultyId: undefined }));
            }}
            className="input-field bg-white"
          >
            <option value=""></option>
            {filteredFaculty.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
                {f.designation ? ` — ${f.designation}` : ''}
                {f.department ? ` (${formatShortDepartment(f.department)})` : ''}
              </option>
            ))}
          </select>
          {errors.facultyId && (
            <p className="text-[15px] font-semibold text-rose-600">{errors.facultyId}</p>
          )}
          <div className="flex items-center gap-2 text-[15px] font-semibold text-[#3730A3]">
            <ShieldCheck className="h-5 w-5 shrink-0 text-[#2563EB]" />
            Anonymous submission · Assigned directly to your chosen{' '}
            {form.sector === 'Academic' ? 'faculty' : 'staff'} member, or routed to the{' '}
            {form.sector.toLowerCase()} queue if left blank.
          </div>
        </div>

        {/* Title */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label htmlFor="complaint-title" className="label-text mb-0">
              Complaint Title <span className="text-rose-500">*</span>
            </label>
            <span className="text-[14px] font-semibold text-slate-500 tabular-nums">
              {form.title.length}/{MAX_TITLE_CHARS}
            </span>
          </div>
          <input
            id="complaint-title"
            type="text"
            maxLength={MAX_TITLE_CHARS}
            value={form.title}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, title: e.target.value }));
              if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
            }}
            placeholder="e.g., Discrepancy in CS302 mid-semester internal assessment marks"
            className={`input-field ${errors.title ? 'input-error' : ''}`}
          />
          {errors.title && <p className="mt-1.5 text-[15px] font-semibold text-rose-600">{errors.title}</p>}
        </div>

        {/* Category / Department / Priority / Time Limit */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="complaint-category" className="label-text">
              Category ({form.sector}) <span className="text-rose-500">*</span>
            </label>
            <select
              id="complaint-category"
              value={form.category}
              onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
              className="input-field"
            >
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="complaint-department" className="label-text">
              Department <span className="text-rose-500">*</span>
            </label>
            <select
              id="complaint-department"
              value={form.department}
              onChange={(e) => setForm((prev) => ({ ...prev, department: e.target.value }))}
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
            <label htmlFor="complaint-priority" className="label-text">
              Priority <span className="text-rose-500">*</span>
            </label>
            <select
              id="complaint-priority"
              value={form.priority}
              onChange={(e) => setForm((prev) => ({ ...prev, priority: e.target.value }))}
              className="input-field"
            >
              {COMPLAINT_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="complaint-time-limit" className="label-text">
              Time Limit <span className="text-rose-500">*</span>
            </label>
            <select
              id="complaint-time-limit"
              value={form.timeLimit}
              onChange={(e) => setForm((prev) => ({ ...prev, timeLimit: e.target.value }))}
              className="input-field"
            >
              <option value="Within 24 Hours">Within 24 Hours</option>
              <option value="Within 3 Days">Within 3 Days</option>
              <option value="Within 7 Days">Within 7 Days</option>
              <option value="Within 15 Days">Within 15 Days</option>
            </select>
          </div>
        </div>

        {/* Description */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label htmlFor="complaint-description" className="label-text mb-0">
              Detailed Description <span className="text-rose-500">*</span>
            </label>
            <span
              className={`text-[14px] font-semibold tabular-nums ${
                form.description.length >= MAX_DESC_CHARS - 50
                  ? 'text-amber-600'
                  : 'text-slate-500'
              }`}
            >
              {form.description.length}/{MAX_DESC_CHARS}
            </span>
          </div>
          <textarea
            id="complaint-description"
            rows={5}
            maxLength={MAX_DESC_CHARS}
            value={form.description}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, description: e.target.value }));
              if (errors.description) setErrors((prev) => ({ ...prev, description: undefined }));
            }}
            placeholder="Include exact location/room/course code, dates, people impacted, and any prior steps taken so our team can resolve this quickly..."
            className={`input-field resize-y ${errors.description ? 'input-error' : ''}`}
          />
          {errors.description && (
            <p className="mt-1.5 text-[15px] font-semibold text-rose-600">{errors.description}</p>
          )}
        </div>

        {/* Attachment & Camera Access */}
        <div>
          <label className="label-text">Supporting Attachment / Camera Photo (Optional)</label>
          <input
            ref={fileInputRef}
            id="complaint-file"
            type="file"
            accept=".png,.jpg,.jpeg,.webp,.pdf,.doc,.docx"
            onChange={handleFileChange}
            className="sr-only"
          />
          <input
            ref={nativeCameraRef}
            id="complaint-camera"
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileChange}
            className="sr-only"
          />

          {!attachment ? (
            <div
              className={`rounded-2xl border-2 border-dashed p-6 sm:p-7 text-center transition-colors ${
                errors.attachment
                  ? 'border-rose-300 bg-rose-50/40'
                  : 'border-[#C7D2FE] bg-[#F5F7FF]/70'
              }`}
            >
              <div className="grid gap-3.5 sm:grid-cols-2 max-w-2xl mx-auto">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-secondary w-full py-3.5"
                >
                  <UploadCloud className="h-5 w-5 text-[#2563EB]" />
                  Upload File / Gallery
                </button>
                <button
                  type="button"
                  onClick={() => setCameraModalOpen(true)}
                  className="btn-primary w-full py-3.5"
                >
                  <Camera className="h-5 w-5" />
                  Take Photo (Camera)
                </button>
              </div>
              <p className="mt-3.5 text-[15px] text-[#64748B]">
                Capture directly with laptop webcam or phone camera, or upload PNG, JPG, WebP, PDF, DOC, DOCX up to 5 MB.
              </p>
            </div>
          ) : (
            <div className="flex items-center gap-4 rounded-2xl border border-[#C7D2FE] bg-[#F5F7FF]/60 p-4">
              {attachment.previewUrl ? (
                <img
                  src={attachment.previewUrl}
                  alt={attachment.name}
                  className="h-20 w-20 rounded-xl object-cover border border-[#C7D2FE] bg-white shrink-0"
                />
              ) : (
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-[#C7D2FE] bg-white text-[#2563EB]">
                  <FileText className="h-8 w-8" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-[17px] font-bold text-[#111827] truncate">{attachment.name}</p>
                <p className="text-[15px] text-[#475569] mt-0.5">{formatFileSize(attachment.size)}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setCameraModalOpen(true)}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[#C7D2FE] bg-white px-3.5 py-2 text-[14px] font-semibold text-[#3730A3] hover:bg-[#EEF2FF]"
                  title="Retake with camera"
                >
                  <Camera className="h-4 w-4" />
                  Retake
                </button>
                <button
                  type="button"
                  onClick={removeAttachment}
                  className="rounded-xl p-2.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                  aria-label="Remove attachment"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}
          {errors.attachment && (
            <p className="mt-1.5 text-[15px] font-semibold text-rose-600">{errors.attachment}</p>
          )}
        </div>

        {/* Terms and Conditions Checkbox (Submit stays hidden until checked) */}
        <div
          className="rounded-2xl p-4 sm:p-5 transition-all"
          style={{
            border: agreedGuidelines ? '2px solid #4F46E5' : '2px solid #CBD5E1',
            background: agreedGuidelines ? '#F5F7FF' : '#FFFFFF',
          }}
        >
          <label
            htmlFor="complaint-terms"
            className="flex items-center gap-3.5 cursor-pointer select-none"
          >
            <input
              id="complaint-terms"
              type="checkbox"
              checked={agreedGuidelines}
              onChange={(e) => setAgreedGuidelines(e.target.checked)}
              className="sr-only"
            />
            <span
              aria-hidden="true"
              className="flex shrink-0 items-center justify-center transition-all"
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '6px',
                border: agreedGuidelines ? '2px solid #4F46E5' : '2px solid #475569',
                background: agreedGuidelines
                  ? 'linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)'
                  : '#FFFFFF',
                boxShadow: agreedGuidelines ? '0 2px 6px rgba(79, 70, 229, 0.35)' : 'none',
              }}
            >
              {agreedGuidelines && <Check className="h-4 w-4 text-white" strokeWidth={3} />}
            </span>
            <span className="text-[15px] sm:text-[16px] font-medium text-[#1E293B] leading-relaxed">
              I agree to the{' '}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setGuidelinesModalOpen(true);
                }}
                className="font-bold text-[#2563EB] hover:text-[#1D4ED8]"
                style={{ textDecoration: 'underline' }}
              >
                Terms and Conditions
              </button>{' '}
              and confirm that the complaint details provided are accurate.
            </span>
          </label>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            disabled={!isDirty || isSubmitting}
            onClick={() => setClearConfirmOpen(true)}
            className="btn-secondary"
          >
            <RotateCcw className="h-4 w-4" />
            Clear Form
          </button>

          {agreedGuidelines && (
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary min-w-[170px] animate-fade-in"
            >
              {isSubmitting ? (
                <>
                  <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Submit Complaint
                </>
              )}
            </button>
          )}
        </div>
      </form>

      <ConfirmDialog
        open={clearConfirmOpen}
        onClose={() => setClearConfirmOpen(false)}
        onConfirm={() => {
          handleReset();
          toast.info('Form cleared', 'All draft fields have been reset.');
        }}
        title="Clear complaint draft?"
        message="This will remove the title, description, and any attached file you have entered so far."
        confirmLabel="Clear Form"
        variant="warning"
      />

      <CameraCaptureModal
        open={cameraModalOpen}
        onClose={() => setCameraModalOpen(false)}
        onCapture={handleCameraCapture}
        onFallbackFile={() => nativeCameraRef.current?.click()}
      />

      {/* Terms and Conditions / Submission Guidelines Modal */}
      <Modal
        open={guidelinesModalOpen}
        onClose={() => setGuidelinesModalOpen(false)}
        title="Terms and Conditions"
        subtitle="Submission guidelines and privacy assurance."
        maxWidth="max-w-lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setGuidelinesModalOpen(false)}
              className="btn-secondary"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                setAgreedGuidelines(true);
                setGuidelinesModalOpen(false);
              }}
              className="btn-primary"
            >
              I Agree
            </button>
          </>
        }
      >
        <div className="space-y-5">
          <div className="space-y-4 text-[15px] text-[#475569]">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#2563EB]">
                <Clock className="h-4 w-4" />
              </div>
              <div>
                <p className="font-bold text-[15px] text-[#111827]">Direct Faculty / Staff Review</p>
                <p className="mt-0.5 leading-relaxed">
                  Sent directly to your chosen faculty or staff member, or routed to the concerned queue for prompt review.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5]">
                <Paperclip className="h-4 w-4" />
              </div>
              <div>
                <p className="font-bold text-[15px] text-[#111827]">Include Clear Evidence</p>
                <p className="mt-0.5 leading-relaxed">
                  Attaching evaluated answer rubrics, fee receipts, or facility photos helps resolve issues faster.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F5F3FF] text-[#7C3AED]">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <p className="font-bold text-[15px] text-[#111827]">100% Anonymous</p>
                <p className="mt-0.5 leading-relaxed">
                  Your name, Registration ID, and email are never revealed to the faculty or staff receiving your message.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#C7D2FE] bg-gradient-to-br from-[#EEF2FF] to-[#F5F3FF] p-4">
            <p className="font-display text-[15px] font-bold text-[#111827]">
              Need Immediate Help?
            </p>
            <p className="mt-1 text-[14px] text-[#334155] leading-relaxed">
              For urgent campus safety or emergency medical concerns, contact the{' '}
              <strong className="text-[#1D4ED8]">Complaint Helpdesk</strong> directly at{' '}
              <strong className="text-[#111827]">{settings.supportPhone}</strong>.
            </p>
          </div>
        </div>
      </Modal>
    </>
  );
}
