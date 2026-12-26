import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Building2,
  User,
  Mail,
  Paperclip,
  Printer,
  RefreshCw,
  UserPlus,
  Send,
  ShieldAlert,
  FileText,
  FileDown,
  Camera,
  ShieldCheck,
  ZoomIn,
  RotateCcw,
  MessageSquare,
} from 'lucide-react';
import { openComplaintPdf } from '../../utils/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import {
  StatusBadge,
  PriorityBadge,
  SectorBadge,
  ProofVerificationBadge,
} from '../../components/ui/Badges.jsx';
import { ImageLightbox } from '../../components/ui/ImageLightbox.jsx';
import {
  ComplaintTimeline,
  StatusProgressStepper,
} from '../../components/complaints/ComplaintTimeline.jsx';
import {
  UpdateStatusModal,
  AssignStaffModal,
  SendMessageModal,
} from '../../components/complaints/ComplaintModals.jsx';
import { ResolutionProofModal } from '../../components/complaints/ResolutionProofModal.jsx';
import { AdminVerificationModal } from '../../components/complaints/AdminVerificationModal.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import { COMPLAINT_PRIORITIES, STATUS } from '../../data/constants.js';
import {
  isComplaintAwaitingVerification,
  isComplaintVerifiedClosed,
} from '../../utils/complaintUtils.js';
import { formatDateTime, formatFileSize } from '../../utils/formatters.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';

export function ComplaintDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const {
    complaints,
    addComplaintRemark,
    updateComplaintPriority,
    studentReopenComplaint,
  } = useData();
  const { toast } = useToast();

  const complaint = complaints.find((c) => c.id === id);
  useDocumentTitle(complaint ? `${complaint.id} · Details` : 'Complaint Not Found');

  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [proofModalOpen, setProofModalOpen] = useState(false);
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [messageModalOpen, setMessageModalOpen] = useState(false);
  const [reopenModalOpen, setReopenModalOpen] = useState(false);
  const [reopenReason, setReopenReason] = useState('');
  const [reopenError, setReopenError] = useState('');
  const [lightbox, setLightbox] = useState(null);
  const [remark, setRemark] = useState('');

  const role = currentUser?.role;
  const isStaffRole = role === 'management' || role === 'staff';
  const backPath =
    role === 'admin'
      ? '/admin/complaints'
      : isStaffRole
      ? '/management/complaints'
      : '/student/complaints';

  if (!complaint) {
    return (
      <div className="surface-card p-8">
        <EmptyState
          icon={FileText}
          title="Complaint record not found"
          description={`We couldn't find any complaint with ID "${id}". It may have been removed or reset.`}
          action={
            <Link to={backPath} className="btn-primary">
              <ArrowLeft className="h-4 w-4" />
              Return to Complaints
            </Link>
          }
        />
      </div>
    );
  }

  // Backend /api/complaints/mine and /api/complaints/:id already enforce strict ownership
  // and omit studentId/studentEmail for anonymity. Only enforce locally if those fields exist.
  const hasExplicitOwnerFields =
    Boolean(complaint.studentId) ||
    (Boolean(complaint.studentEmail) && complaint.studentEmail !== 'Protected');
  const studentDenied =
    role === 'student' &&
    hasExplicitOwnerFields &&
    complaint.studentId !== (currentUser.studentId || currentUser.id) &&
    complaint.studentEmail?.toLowerCase() !== currentUser.email?.toLowerCase();

  if (studentDenied) {
    return (
      <div className="surface-card p-8">
        <EmptyState
          icon={ShieldAlert}
          title="Access Restricted"
          description="You only have permission to view complaints linked to your student account."
          action={
            <Link to={backPath} className="btn-primary">
              <ArrowLeft className="h-4 w-4" />
              Go Back
            </Link>
          }
        />
      </div>
    );
  }

  const proofs = [...(complaint.resolutionProofs || [])].reverse();
  const isAwaiting = isComplaintAwaitingVerification(complaint);
  const isVerified = isComplaintVerifiedClosed(complaint);
  const canResolveWithProof =
    (isStaffRole || role === 'admin') &&
    !isVerified &&
    !isAwaiting &&
    complaint.status !== STATUS.REJECTED;
  const canAdminVerify = role === 'admin' && isAwaiting;
  const canStudentReopen =
    role === 'student' &&
    (isVerified || isAwaiting || complaint.status === STATUS.REJECTED);

  const handleStudentReopen = async (e) => {
    e.preventDefault();
    const res = await studentReopenComplaint(complaint.id, reopenReason, currentUser);
    if (!res.ok) {
      setReopenError(res.error);
      return;
    }
    setReopenModalOpen(false);
    setReopenReason('');
    setReopenError('');
    toast.warning(
      'Complaint reopened',
      `${complaint.id} has been returned to Management and Admin for review.`
    );
  };

  const handleAddRemark = async (e) => {
    e.preventDefault();
    if (!remark.trim()) return;
    const res = await addComplaintRemark(complaint.id, remark, currentUser);
    if (!res.ok) {
      toast.error('Remark failed', res.error);
      return;
    }
    setRemark('');
    toast.success('Remark added', 'Your note has been recorded in the complaint timeline.');
  };

  const handlePriorityChange = async (nextPriority) => {
    if (nextPriority === complaint.priority) return;
    await updateComplaintPriority(complaint.id, nextPriority, currentUser);
    toast.info('Priority updated', `${complaint.id} changed to ${nextPriority} priority.`);
  };

  const handleOpenPdf = async (download = false) => {
    try {
      await openComplaintPdf(complaint.id, { download });
    } catch (err) {
      toast.error('PDF unavailable', err.message || 'Could not open complaint PDF.');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Action Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between no-print">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-900 self-start"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleOpenPdf(false)}
            className="btn-primary py-2 px-4 text-sm"
          >
            <FileText className="h-4 w-4" />
            View PDF
          </button>

          <button
            type="button"
            onClick={() => handleOpenPdf(true)}
            className="btn-secondary py-2 px-4 text-sm"
          >
            <FileDown className="h-4 w-4" />
            Download PDF
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="btn-secondary py-2 px-4 text-sm"
          >
            <Printer className="h-4 w-4" />
            Print
          </button>

          {role === 'admin' && (
            <button
              type="button"
              onClick={() => setAssignModalOpen(true)}
              className="btn-secondary py-2 text-xs"
            >
              <UserPlus className="h-3.5 w-3.5" />
              {complaint.assignedStaffId ? 'Reassign' : 'Assign'}
            </button>
          )}

          {(isStaffRole || role === 'admin') && (
            <button
              type="button"
              onClick={() => setMessageModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-800 transition-colors hover:bg-indigo-100"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Message Student
            </button>
          )}

          {(isStaffRole || role === 'admin') && (
            <button
              type="button"
              onClick={() => setStatusModalOpen(true)}
              className="btn-secondary py-2 text-xs"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Update Status
            </button>
          )}

          {canResolveWithProof && (
            <button
              type="button"
              onClick={() => setProofModalOpen(true)}
              className="btn-teal py-2 text-xs"
            >
              <Camera className="h-3.5 w-3.5" />
              {complaint.status === STATUS.REOPENED
                ? 'Upload New Proof'
                : 'Resolve with Proof'}
            </button>
          )}

          {canAdminVerify && (
            <button
              type="button"
              onClick={() => setVerifyModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-violet-700"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Verify Resolution
            </button>
          )}

          {canStudentReopen && (
            <button
              type="button"
              onClick={() => {
                setReopenReason('');
                setReopenError('');
                setReopenModalOpen(true);
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-orange-300 bg-orange-50 px-3.5 py-2 text-xs font-semibold text-orange-800 transition-colors hover:bg-orange-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Not Satisfied? Reopen
            </button>
          )}
        </div>
      </div>

      {/* Reopened Alert Banner */}
      {complaint.status === STATUS.REOPENED && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3.5 text-sm text-orange-900">
          <div className="flex items-start gap-2.5">
            <RotateCcw className="h-5 w-5 text-orange-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Returned to Management (Reopened)</p>
              <p className="text-xs text-orange-800 mt-0.5">
                Admin reviewed the previous submission and requested updated proof photo evidence
                before closing this complaint.
              </p>
            </div>
          </div>
          {canResolveWithProof && (
            <button
              type="button"
              onClick={() => setProofModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-orange-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-orange-700 shrink-0"
            >
              <Camera className="h-3.5 w-3.5" />
              Upload Updated Proof
            </button>
          )}
        </div>
      )}

      {/* Header Card */}
      <div className="surface-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-bold text-navy-900 bg-navy-50 border border-navy-100 rounded-md px-2.5 py-1">
            {complaint.id}
          </span>
          <SectorBadge sector={complaint.sector} />
          <PriorityBadge priority={complaint.priority} />
          <StatusBadge status={complaint.status} size="md" />
        </div>

        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            {complaint.title}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-slate-400" />
              {complaint.department} · {complaint.category}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              Submitted {formatDateTime(complaint.createdAt)}
            </span>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100">
          <p className="label-text mb-2">Lifecycle Progress</p>
          <StatusProgressStepper status={complaint.status} />
        </div>
      </div>

      {/* Body Grid */}
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6 min-w-0">
          {/* Resolution Proof Evidence Gallery */}
          {(proofs.length > 0 || canResolveWithProof) && (
            <div className="surface-card p-5 sm:p-6 space-y-4 border-teal-200/70">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
                    <Camera className="h-4 w-4 text-teal-600" />
                    Resolution Updates & Proof
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {proofs.length > 0
                      ? `${proofs.length} resolution ${proofs.length === 1 ? 'entry' : 'entries'} shared by concerned faculty`
                      : 'The concerned faculty can mark this complaint resolved directly with optional photo proof.'}
                  </p>
                </div>
                {canResolveWithProof && (
                  <button
                    type="button"
                    onClick={() => setProofModalOpen(true)}
                    className="btn-teal py-2 text-xs"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    Resolve Complaint
                  </button>
                )}
              </div>

              {proofs.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-7 text-center text-xs text-slate-500">
                  No resolution proof uploaded yet. Management can capture a photo from mobile
                  camera or choose a JPG/PNG from gallery.
                </div>
              ) : (
                <div className="space-y-4">
                  {proofs.map((proof, idx) => (
                    <div
                      key={proof.id}
                      className={`rounded-xl border overflow-hidden ${
                        proof.verificationStatus === 'Verified'
                          ? 'border-teal-200 bg-teal-50/20'
                          : proof.verificationStatus === 'Rejected'
                          ? 'border-rose-200 bg-rose-50/20'
                          : 'border-violet-200 bg-violet-50/20'
                      }`}
                    >
                      <div className="grid sm:grid-cols-[220px_1fr] gap-0">
                        <button
                          type="button"
                          onClick={() =>
                            setLightbox({
                              url: proof.imageUrl,
                              title: `${complaint.id} · Resolution Proof #${proofs.length - idx}`,
                              subtitle: `Uploaded by ${proof.uploadedByName} on ${formatDateTime(proof.uploadedAt)}`,
                            })
                          }
                          className="group relative bg-navy-950/5 min-h-[160px] flex items-center justify-center overflow-hidden"
                        >
                          <img
                            src={proof.imageUrl}
                            alt={proof.fileName}
                            className="h-44 w-full object-cover transition-transform group-hover:scale-[1.03]"
                          />
                          <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-md bg-navy-900/80 px-2 py-1 text-[10px] font-semibold text-white">
                            <ZoomIn className="h-3 w-3" />
                            Zoom
                          </span>
                        </button>

                        <div className="p-4 flex flex-col justify-between gap-3 bg-white">
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-bold text-slate-900">
                                Proof Submission #{proofs.length - idx}
                              </span>
                              <ProofVerificationBadge status={proof.verificationStatus} />
                            </div>
                            {(proof.actionTaken || proof.resolutionDate) && (
                              <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-600 bg-slate-50 rounded-md px-2.5 py-1.5 border border-slate-100">
                                {proof.actionTaken && (
                                  <span>
                                    <strong className="text-slate-700">Action:</strong>{' '}
                                    {proof.actionTaken}
                                  </span>
                                )}
                                {proof.resolutionDate && (
                                  <span>
                                    <strong className="text-slate-700">Resolved On:</strong>{' '}
                                    {proof.resolutionDate}
                                  </span>
                                )}
                              </div>
                            )}
                            <p className="text-xs leading-relaxed text-slate-700">
                              {proof.remarks}
                            </p>
                          </div>

                          <div className="space-y-2 pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span>
                                By <strong className="text-slate-700">{proof.uploadedByName}</strong>
                              </span>
                              <span className="tabular-nums">{formatDateTime(proof.uploadedAt)}</span>
                            </div>

                            {proof.verificationRemarks && (
                              <div
                                className={`rounded-lg p-2.5 text-xs ${
                                  proof.verificationStatus === 'Verified'
                                    ? 'bg-teal-50 text-teal-900 border border-teal-100'
                                    : 'bg-rose-50 text-rose-900 border border-rose-100'
                                }`}
                              >
                                <span className="font-bold block text-[10px] uppercase tracking-wider opacity-75 mb-0.5">
                                  Admin Review · {proof.verifiedByName}
                                </span>
                                {proof.verificationRemarks}
                              </div>
                            )}

                            {canAdminVerify && idx === 0 && (
                              <div className="pt-1">
                                <button
                                  type="button"
                                  onClick={() => setVerifyModalOpen(true)}
                                  className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-700"
                                >
                                  <ShieldCheck className="h-3.5 w-3.5" />
                                  Review & Verify This Proof
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Description & Attachment */}
          <div className="surface-card p-5 sm:p-6 space-y-5">
            <div>
              <h2 className="font-display text-sm font-bold text-slate-900 mb-2">
                Complaint Description
              </h2>
              <p className="text-sm leading-relaxed text-slate-700 whitespace-pre-wrap">
                {complaint.description}
              </p>
            </div>

            {complaint.attachment && (
              <div className="pt-4 border-t border-slate-100">
                <h3 className="label-text mb-2.5">Student Attachment</h3>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white border border-slate-200 text-navy-700 shrink-0">
                      <Paperclip className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">
                        {complaint.attachment.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatFileSize(complaint.attachment.size)} · {complaint.attachment.type}
                      </p>
                    </div>
                  </div>
                  {complaint.attachment.previewUrl && (
                    <img
                      src={complaint.attachment.previewUrl}
                      alt={complaint.attachment.name}
                      onClick={() =>
                        setLightbox({
                          url: complaint.attachment.previewUrl,
                          title: complaint.attachment.name,
                          subtitle: 'Student submitted attachment',
                        })
                      }
                      className="max-h-72 rounded-lg border border-slate-200 object-contain bg-white cursor-zoom-in"
                    />
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Add Remark */}
          <div className="surface-card p-5 sm:p-6 no-print">
            <h2 className="font-display text-sm font-bold text-slate-900 mb-3">
              {role === 'student' ? 'Add Follow-Up Note' : 'Post Official Remark'}
            </h2>
            <form onSubmit={handleAddRemark} className="space-y-3">
              <textarea
                rows={3}
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                placeholder={
                  role === 'student'
                    ? 'Add additional details or respond to a management update...'
                    : 'Share progress updates, inspection notes, or verification details...'
                }
                className="input-field resize-none"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!remark.trim()}
                  className="btn-teal py-2 text-xs w-full sm:w-auto"
                >
                  <Send className="h-3.5 w-3.5" />
                  Post Remark
                </button>
              </div>
            </form>
          </div>

          {/* Timeline */}
          <div className="surface-card p-5 sm:p-6">
            <div className="mb-5">
              <h2 className="font-display text-base font-bold text-slate-900">
                Complaint History & Timeline
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {complaint.timeline.length} chronological entries logged
              </p>
            </div>
            <ComplaintTimeline timeline={complaint.timeline} />
          </div>
        </div>

        {/* Metadata Sidebar */}
        <aside className="space-y-4">
          <div className="surface-card p-5 space-y-4">
            <h3 className="font-display text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
              Ticket Metadata
            </h3>
            <dl className="space-y-3.5 text-xs">
              <div>
                <dt className="text-slate-400 font-medium">Complaint ID</dt>
                <dd className="mt-0.5 font-mono font-bold text-slate-800">{complaint.id}</dd>
              </div>
              <div>
                <dt className="text-slate-400 font-medium">Sector & Category</dt>
                <dd className="mt-0.5 font-semibold text-slate-800">
                  {complaint.sector} · {complaint.category}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400 font-medium">Department</dt>
                <dd className="mt-0.5 font-semibold text-slate-800">{complaint.department}</dd>
              </div>
              <div>
                <dt className="text-slate-400 font-medium">Last Updated</dt>
                <dd className="mt-0.5 font-semibold text-slate-800 tabular-nums">
                  {formatDateTime(complaint.updatedAt)}
                </dd>
              </div>
              {complaint.resolvedAt && (
                <div>
                  <dt className="text-slate-400 font-medium">Proof Submitted</dt>
                  <dd className="mt-0.5 font-semibold text-teal-700 tabular-nums">
                    {formatDateTime(complaint.resolvedAt)}
                  </dd>
                </div>
              )}

              {role === 'admin' && (
                <div className="pt-2 border-t border-slate-100 no-print">
                  <label htmlFor="detail-priority" className="label-text">
                    Adjust Priority
                  </label>
                  <select
                    id="detail-priority"
                    value={complaint.priority}
                    onChange={(e) => handlePriorityChange(e.target.value)}
                    className="input-field py-2 text-xs"
                  >
                    {COMPLAINT_PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </dl>
          </div>

          <div className="surface-card p-5 space-y-3">
            <h3 className="font-display text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
              People Involved
            </h3>
            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <User className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-slate-400 font-medium">Submitted By</p>
                  {isStaffRole || role === 'admin' ? (
                    <p className="font-semibold text-slate-800">Anonymous Student</p>
                  ) : (
                    <>
                      <p className="font-semibold text-slate-800">{complaint.studentName}</p>
                      <p className="text-slate-500 font-mono">{complaint.studentId}</p>
                    </>
                  )}
                </div>
              </div>
              {role === 'student' && (
                <div className="flex items-start gap-2.5">
                  <Mail className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-slate-400 font-medium">Student Email</p>
                    <p className="font-medium text-slate-700 truncate">{complaint.studentEmail}</p>
                  </div>
                </div>
              )}
              <div className="pt-2 border-t border-slate-100 flex items-start gap-2.5">
                <UserPlus className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-slate-400 font-medium">Concerned Faculty / Sir</p>
                  <p className="font-semibold text-slate-800">
                    {complaint.assignedStaffName || 'Selected Faculty'}
                  </p>
                  {complaint.assignedStaffId && (
                    <p className="text-slate-500 font-mono">{complaint.assignedStaffId}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <UpdateStatusModal
        open={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
        complaint={complaint}
        onRequireProof={() => setProofModalOpen(true)}
      />
      <ResolutionProofModal
        open={proofModalOpen}
        onClose={() => setProofModalOpen(false)}
        complaint={complaint}
      />
      <AssignStaffModal
        open={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        complaint={complaint}
      />
      <AdminVerificationModal
        open={verifyModalOpen}
        onClose={() => setVerifyModalOpen(false)}
        complaint={complaint}
      />
      <ImageLightbox
        open={Boolean(lightbox)}
        onClose={() => setLightbox(null)}
        imageUrl={lightbox?.url}
        title={lightbox?.title}
        subtitle={lightbox?.subtitle}
      />
      <Modal
        open={reopenModalOpen}
        onClose={() => setReopenModalOpen(false)}
        title="Reopen Complaint"
        subtitle={`${complaint.id} · Tell us why you are not satisfied`}
        maxWidth="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setReopenModalOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="reopen-form"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-orange-700"
            >
              <RotateCcw className="h-4 w-4" />
              Reopen Complaint
            </button>
          </>
        }
      >
        <form id="reopen-form" onSubmit={handleStudentReopen} className="space-y-3">
          <p className="text-xs text-slate-600 leading-relaxed">
            Reopening notifies both Management and Admin to re-examine your issue and provide
            updated resolution proof.
          </p>
          <div>
            <label htmlFor="reopen-reason" className="label-text">
              Reason for Reopening <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="reopen-reason"
              rows={4}
              value={reopenReason}
              onChange={(e) => {
                setReopenReason(e.target.value);
                if (reopenError) setReopenError('');
              }}
              placeholder="Explain what remains unresolved or why the uploaded proof is unsatisfactory..."
              className={`input-field resize-none ${reopenError ? 'input-error' : ''}`}
            />
            {reopenError && (
              <p className="mt-1.5 text-xs font-medium text-rose-600">{reopenError}</p>
            )}
          </div>
        </form>
      </Modal>

      <SendMessageModal
        open={messageModalOpen}
        onClose={() => setMessageModalOpen(false)}
        complaint={complaint}
      />
    </div>
  );
}
