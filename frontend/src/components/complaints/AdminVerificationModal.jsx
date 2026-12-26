import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  ZoomIn,
  Calendar,
  User,
  AlertCircle,
} from 'lucide-react';
import { Modal } from '../ui/Modal.jsx';
import { StatusBadge, PriorityBadge, SectorBadge } from '../ui/Badges.jsx';
import { ImageLightbox } from '../ui/ImageLightbox.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getLatestProof } from '../../utils/complaintUtils.js';
import { formatDateTime } from '../../utils/formatters.js';

export function AdminVerificationModal({ open, onClose, complaint }) {
  const { verifyResolution, rejectAndReopenResolution } = useData();
  const { currentUser } = useAuth();
  const { toast } = useToast();

  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState('');
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    if (open) {
      setRemarks('');
      setError('');
      setLightboxOpen(false);
    }
  }, [open, complaint]);

  if (!complaint) return null;
  const proof = getLatestProof(complaint);

  const handleVerify = async () => {
    const res = await verifyResolution(complaint.id, remarks, currentUser);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    toast.success(
      'Resolution verified & closed',
      `${complaint.id} has been verified and officially closed.`
    );
    onClose();
  };

  const handleReject = async () => {
    if (remarks.trim().length < 8) {
      setError(
        'Please enter remarks explaining why the proof is insufficient before returning to Management.'
      );
      return;
    }
    const res = await rejectAndReopenResolution(complaint.id, remarks, currentUser);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    toast.warning(
      'Complaint reopened',
      `${complaint.id} returned to Management for new resolution proof.`
    );
    onClose();
  };

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title="Verify Resolution Proof"
        subtitle={`${complaint.id} · Submitted by Anonymous Student`}
        maxWidth="max-w-2xl"
        footer={
          <div className="flex w-full flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5">
            <button type="button" onClick={onClose} className="btn-secondary w-full sm:w-auto">
              Close
            </button>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={handleReject}
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-orange-300 bg-orange-50 px-4 py-2.5 text-sm font-semibold text-orange-800 transition-colors hover:bg-orange-100"
              >
                <RotateCcw className="h-4 w-4" />
                Return for Updated Proof
              </button>
              <button
                type="button"
                onClick={handleVerify}
                className="btn-teal w-full sm:w-auto"
              >
                <CheckCircle2 className="h-4 w-4" />
                Verify & Close
              </button>
            </div>
          </div>
        }
      >
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <SectorBadge sector={complaint.sector} />
            <PriorityBadge priority={complaint.priority} />
            <StatusBadge status={complaint.status} />
          </div>

          <div>
            <h3 className="font-display text-base font-bold text-slate-900">{complaint.title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">{complaint.description}</p>
          </div>

          {proof ? (
            <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
              <div className="relative group bg-navy-950/5">
                <img
                  src={proof.imageUrl}
                  alt={proof.fileName}
                  className="max-h-72 w-full object-contain cursor-zoom-in"
                  onClick={() => setLightboxOpen(true)}
                />
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg bg-navy-900/85 px-3 py-1.5 text-xs font-semibold text-white shadow hover:bg-navy-900"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                  Zoom Photo
                </button>
              </div>
              <div className="p-4 bg-white border-t border-slate-200 space-y-2.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 text-slate-500">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                    <User className="h-3.5 w-3.5 text-teal-600" />
                    {proof.uploadedByName} ({proof.uploadedById})
                  </span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    {formatDateTime(proof.uploadedAt)}
                  </span>
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-100 p-3 text-slate-700 leading-relaxed">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Management Resolution Remarks
                  </span>
                  {proof.remarks}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              No resolution proof photo found. Return this complaint to Management.
            </div>
          )}

          <div>
            <label htmlFor="admin-verify-remarks" className="label-text">
              Admin Verification Remarks{' '}
              <span className="text-slate-400 font-normal normal-case">
                (required if returning for updated proof)
              </span>
            </label>
            <textarea
              id="admin-verify-remarks"
              rows={3}
              value={remarks}
              onChange={(e) => {
                setRemarks(e.target.value);
                if (error) setError('');
              }}
              placeholder="Confirm why proof is accepted, or specify what additional evidence Management must provide..."
              className={`input-field resize-none ${error ? 'input-error' : ''}`}
            />
            {error && (
              <p className="mt-1.5 text-xs font-medium text-rose-600 flex items-start gap-1">
                <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                {error}
              </p>
            )}
          </div>
        </div>
      </Modal>

      <ImageLightbox
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        imageUrl={proof?.imageUrl}
        title={`${complaint.id} — Resolution Proof`}
        subtitle={proof ? `${proof.fileName} · Uploaded by ${proof.uploadedByName}` : ''}
      />
    </>
  );
}
