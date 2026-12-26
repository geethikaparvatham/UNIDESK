import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  ImagePlus,
  X,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { Modal } from '../ui/Modal.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { processProofImage } from '../../utils/imageUtils.js';
import { formatFileSize } from '../../utils/formatters.js';
import { generateDemoUploadPhoto } from '../../utils/proofSamples.js';

export function ResolutionProofModal({ open, onClose, complaint }) {
  const { submitResolutionProof } = useData();
  const { currentUser } = useAuth();
  const { toast } = useToast();

  const galleryRef = useRef(null);
  const cameraRef = useRef(null);

  const todayStr = new Date().toISOString().slice(0, 10);

  const [proof, setProof] = useState(null);
  const [proofFile, setProofFile] = useState(null);
  const [actionTaken, setActionTaken] = useState('');
  const [resolutionDate, setResolutionDate] = useState(todayStr);
  const [remarks, setRemarks] = useState('');
  const [studentMessage, setStudentMessage] = useState('');
  const [confirmStep, setConfirmStep] = useState(false);
  const [errors, setErrors] = useState({});
  const [processing, setProcessing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setProof(null);
      setProofFile(null);
      setActionTaken('');
      setResolutionDate(new Date().toISOString().slice(0, 10));
      setRemarks('');
      setStudentMessage('');
      setConfirmStep(false);
      setErrors({});
      setProcessing(false);
      setSubmitting(false);
    }
  }, [open, complaint]);

  const handleFilePicked = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProcessing(true);
    setErrors((p) => ({ ...p, proof: undefined }));
    try {
      const processed = await processProofImage(file);
      setProofFile(file);
      setProof({
        imageUrl: processed.dataUrl,
        fileName: processed.name,
        fileSize: processed.size,
      });
    } catch (err) {
      setErrors((p) => ({ ...p, proof: err.message }));
    } finally {
      setProcessing(false);
      e.target.value = '';
    }
  };

  const svgDataUrlToPngFile = (svgUrl, filename) =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width || 800;
        canvas.height = img.height || 500;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        canvas.toBlob((blob) => {
          if (!blob) return reject(new Error('Could not generate sample PNG file.'));
          resolve(new File([blob], filename, { type: 'image/png' }));
        }, 'image/png');
      };
      img.onerror = () => reject(new Error('Could not load sample inspection image.'));
      img.src = svgUrl;
    });

  const handleUseDemoSample = async () => {
    if (!complaint) return;
    setProcessing(true);
    setErrors((p) => ({ ...p, proof: undefined }));
    try {
      const url = generateDemoUploadPhoto(complaint.id, complaint.category);
      const fileName = `${complaint.id.toLowerCase()}-inspection-proof.png`;
      const pngFile = await svgDataUrlToPngFile(url, fileName);
      setProofFile(pngFile);
      setProof({
        imageUrl: url,
        fileName,
        fileSize: pngFile.size,
      });
    } catch (err) {
      setErrors((p) => ({ ...p, proof: err.message }));
    } finally {
      setProcessing(false);
    }
  };

  const validate = () => {
    const next = {};
    if (actionTaken.trim().length < 5) {
      next.actionTaken = 'Specify the concrete action taken.';
    }
    if (!resolutionDate) {
      next.resolutionDate = 'Select the date of resolution.';
    }
    if (remarks.trim().length < 15) {
      next.remarks = 'Provide a clear resolution description (at least 15 characters).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handlePreSubmit = (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Incomplete submission', 'Please attach a proof photo and complete all required fields.');
      return;
    }
    setConfirmStep(true);
  };

  const handleFinalSubmit = async () => {
    setSubmitting(true);
    const res = await submitResolutionProof(
      complaint.id,
      {
        file: proofFile,
        actionTaken,
        resolutionDate,
        remarks,
        studentMessage,
      },
      currentUser
    );
    setSubmitting(false);
    if (!res.ok) {
      setConfirmStep(false);
      setErrors({ proof: res.error });
      toast.error('Upload failed', res.error);
      return;
    }
    toast.success(
      'Complaint resolved & closed',
      `${complaint.id} has been resolved directly without admin escalation.`
    );
    onClose();
  };

  if (!complaint) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={confirmStep ? 'Confirm Resolution Submission' : 'Submit Resolution & Proof'}
      subtitle={`${complaint.id} · ${complaint.title}`}
      maxWidth="max-w-xl"
      footer={
        confirmStep ? (
          <>
            <button
              type="button"
              onClick={() => setConfirmStep(false)}
              className="btn-secondary w-full sm:w-auto"
            >
              Back & Edit
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleFinalSubmit}
              className="btn-teal w-full sm:w-auto disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" />
              {submitting ? 'Uploading Proof...' : 'Confirm & Submit for Verification'}
            </button>
          </>
        ) : (
          <>
            <button type="button" onClick={onClose} className="btn-secondary w-full sm:w-auto">
              Cancel
            </button>
            <button
              type="submit"
              form="resolution-proof-form"
              disabled={processing}
              className="btn-teal w-full sm:w-auto"
            >
              <CheckCircle2 className="h-4 w-4" />
              Review & Submit Resolution
            </button>
          </>
        )
      }
    >
      {confirmStep ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-4 text-xs text-teal-900">
            <p className="font-bold mb-1">Confirm resolution closure:</p>
            <p className="leading-relaxed">
              This will mark the complaint as <strong>Resolved & Closed</strong> directly and notify
              the student anonymously without requiring admin escalation.
            </p>
          </div>
          {proof?.imageUrl && (
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <img
                src={proof.imageUrl}
                alt="Proof confirmation preview"
                className="max-h-56 w-full object-contain bg-slate-100"
              />
            </div>
          )}
          <dl className="grid gap-3 sm:grid-cols-2 rounded-xl border border-slate-100 bg-slate-50 p-4 text-xs">
            <div>
              <dt className="text-slate-400 font-semibold">Action Taken</dt>
              <dd className="mt-0.5 font-semibold text-slate-800">{actionTaken}</dd>
            </div>
            <div>
              <dt className="text-slate-400 font-semibold">Date of Resolution</dt>
              <dd className="mt-0.5 font-semibold text-slate-800">{resolutionDate}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-slate-400 font-semibold">Resolution Description</dt>
              <dd className="mt-0.5 text-slate-700 leading-relaxed">{remarks}</dd>
            </div>
          </dl>
        </div>
      ) : (
        <form id="resolution-proof-form" onSubmit={handlePreSubmit} className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-xl border border-teal-200 bg-teal-50/70 px-3.5 py-2.5 text-xs text-teal-900">
            <ShieldCheck className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Direct Faculty Resolution:</strong> Add your action taken and resolution
              remarks. Attach an optional JPG, JPEG, or PNG photo if helpful. No admin escalation required.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="action-taken" className="label-text">
                Action Taken <span className="text-rose-500">*</span>
              </label>
              <input
                id="action-taken"
                type="text"
                value={actionTaken}
                onChange={(e) => {
                  setActionTaken(e.target.value);
                  if (errors.actionTaken) setErrors((p) => ({ ...p, actionTaken: undefined }));
                }}
                placeholder="e.g., Replaced faulty relay & tested"
                className={`input-field ${errors.actionTaken ? 'input-error' : ''}`}
              />
              {errors.actionTaken && (
                <p className="mt-1 text-xs text-rose-600">{errors.actionTaken}</p>
              )}
            </div>

            <div>
              <label htmlFor="resolution-date" className="label-text">
                Date of Resolution <span className="text-rose-500">*</span>
              </label>
              <input
                id="resolution-date"
                type="date"
                max={todayStr}
                value={resolutionDate}
                onChange={(e) => {
                  setResolutionDate(e.target.value);
                  if (errors.resolutionDate) setErrors((p) => ({ ...p, resolutionDate: undefined }));
                }}
                className={`input-field ${errors.resolutionDate ? 'input-error' : ''}`}
              />
              {errors.resolutionDate && (
                <p className="mt-1 text-xs text-rose-600">{errors.resolutionDate}</p>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="proof-remarks" className="label-text mb-0">
                Formal Resolution Message to Submitter <span className="text-rose-500">*</span>
              </label>
              <span className="text-[11px] text-slate-400 tabular-nums">{remarks.length}/600</span>
            </div>
            <textarea
              id="proof-remarks"
              rows={3}
              maxLength={600}
              value={remarks}
              onChange={(e) => {
                setRemarks(e.target.value);
                if (errors.remarks) setErrors((p) => ({ ...p, remarks: undefined }));
              }}
              placeholder="Write a clear formal message explaining how this complaint was resolved. The submitter will receive this as a notification when they log in..."
              className={`input-field resize-none ${errors.remarks ? 'input-error' : ''}`}
            />
            {errors.remarks && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.remarks}</p>
            )}
          </div>

          {/* Separate message delivered directly to the anonymous submitter as a notification */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="proof-student-message" className="label-text mb-0">
                Separate Message to Student{' '}
                <span className="text-slate-500 font-medium">(Optional · Notification)</span>
              </label>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {studentMessage.length}/500
              </span>
            </div>
            <textarea
              id="proof-student-message"
              rows={2}
              maxLength={500}
              value={studentMessage}
              onChange={(e) => setStudentMessage(e.target.value)}
              placeholder="Write a polite separate message sent straight to this Complaint ID. The student will see it as a notification..."
              className="input-field resize-none"
            />
          </div>

          {/* Mandatory Photo Upload */}
          <div>
            <label className="label-text">
              Resolution Photograph (Optional · JPG, JPEG, PNG)
            </label>
            <input
              ref={galleryRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png"
              onChange={handleFilePicked}
              className="sr-only"
            />
            <input
              ref={cameraRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png"
              capture="environment"
              onChange={handleFilePicked}
              className="sr-only"
            />

            {!proof ? (
              <div
                className={`rounded-xl border-2 border-dashed p-5 text-center ${
                  errors.proof ? 'border-rose-300 bg-rose-50/50' : 'border-slate-200 bg-slate-50/60'
                }`}
              >
                {processing ? (
                  <div className="py-5 flex flex-col items-center gap-2 text-sm text-slate-600">
                    <span className="h-6 w-6 rounded-full border-2 border-teal-200 border-t-teal-600 animate-spin" />
                    Optimizing photo preview...
                  </div>
                ) : (
                  <>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => galleryRef.current?.click()}
                        className="btn-secondary w-full py-3"
                      >
                        <ImagePlus className="h-4 w-4 text-navy-700" />
                        Choose from Gallery
                      </button>
                      <button
                        type="button"
                        onClick={() => cameraRef.current?.click()}
                        className="btn-primary w-full py-3"
                      >
                        <Camera className="h-4 w-4 text-teal-300" />
                        Take Photo (Camera)
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={handleUseDemoSample}
                      className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 hover:underline"
                    >
                      <Sparkles className="h-3 w-3" />
                      Use sample inspection photo (demo)
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-teal-200 bg-white">
                <div className="relative bg-slate-100">
                  <img
                    src={proof.imageUrl}
                    alt="Resolution proof preview"
                    className="max-h-56 w-full object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => setProof(null)}
                    className="absolute right-2.5 top-2.5 rounded-full bg-navy-900/85 p-1.5 text-white hover:bg-navy-900"
                    aria-label="Remove image"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-teal-50/40 px-3.5 py-2.5 text-xs">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800 truncate">{proof.fileName}</p>
                    <p className="text-[11px] text-teal-700">
                      Ready · {formatFileSize(proof.fileSize)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => galleryRef.current?.click()}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Replace
                    </button>
                    <button
                      type="button"
                      onClick={() => setProof(null)}
                      className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            )}
            {errors.proof && (
              <p className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-rose-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                {errors.proof}
              </p>
            )}
          </div>
        </form>
      )}
    </Modal>
  );
}
