import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  CheckCircle2,
  RotateCcw,
  ZoomIn,
  Calendar,
  User,
  Eye,
} from 'lucide-react';
import { useData } from '../../context/DataContext.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { SectorBadge, PriorityBadge, ProofVerificationBadge } from '../../components/ui/Badges.jsx';
import { AdminVerificationModal } from '../../components/complaints/AdminVerificationModal.jsx';
import { ImageLightbox } from '../../components/ui/ImageLightbox.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import {
  getLatestProof,
  isComplaintAwaitingVerification,
  isComplaintVerifiedClosed,
  isComplaintReopened,
} from '../../utils/complaintUtils.js';
import { formatDateTime } from '../../utils/formatters.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';

export function AdminVerificationQueuePage() {
  useDocumentTitle('Proof Verification Queue');
  const { complaints } = useData();

  const [tab, setTab] = useState('pending');
  const [verifyTarget, setVerifyTarget] = useState(null);
  const [lightbox, setLightbox] = useState(null);

  const pendingList = useMemo(
    () => complaints.filter(isComplaintAwaitingVerification),
    [complaints]
  );
  const verifiedList = useMemo(
    () => complaints.filter(isComplaintVerifiedClosed),
    [complaints]
  );
  const reopenedList = useMemo(
    () => complaints.filter(isComplaintReopened),
    [complaints]
  );

  const visible =
    tab === 'verified' ? verifiedList : tab === 'reopened' ? reopenedList : pendingList;

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Resolution Proof Verification Queue"
        subtitle="Inspect photographic evidence submitted by Management. Approve to verify and close."
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'pending', label: `Awaiting Verification (${pendingList.length})` },
          { id: 'verified', label: `Verified & Closed (${verifiedList.length})` },
          { id: 'reopened', label: `Returned / Reopened (${reopenedList.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              tab === t.id
                ? 'bg-navy-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="surface-card">
          <EmptyState
            icon={tab === 'pending' ? CheckCircle2 : ShieldCheck}
            title={
              tab === 'pending'
                ? 'Verification queue is clear'
                : 'No records in this verification tab'
            }
            description={
              tab === 'pending'
                ? 'When Management uploads proof photos and resolves complaints, they will appear here for your approval.'
                : 'Try switching tabs above to view verified or returned complaints.'
            }
          />
        </div>
      ) : (
        <div className="grid gap-5">
          {visible.map((c) => {
            const proof = getLatestProof(c);
            return (
              <div
                key={c.id}
                className="surface-card overflow-hidden grid lg:grid-cols-[300px_1fr]"
              >
                {/* Proof Image Panel */}
                <div className="relative bg-navy-950/5 min-h-[200px] flex items-center justify-center">
                  {proof?.imageUrl ? (
                    <button
                      type="button"
                      onClick={() =>
                        setLightbox({
                          url: proof.imageUrl,
                          title: `${c.id} — Resolution Proof`,
                          subtitle: `Uploaded by ${proof.uploadedByName || 'Management Team'} · ${formatDateTime(proof.uploadedAt)}`,
                        })
                      }
                      className="group relative h-full w-full block"
                    >
                      <img
                        src={proof.imageUrl}
                        alt={proof.fileName}
                        className="h-56 lg:h-full w-full object-cover"
                      />
                      <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-lg bg-navy-900/85 px-2.5 py-1.5 text-xs font-semibold text-white">
                        <ZoomIn className="h-3.5 w-3.5" />
                        Zoom
                      </span>
                    </button>
                  ) : (
                    <div className="p-6 text-center text-xs text-slate-400">
                      Awaiting updated proof upload from Management.
                    </div>
                  )}
                </div>

                {/* Details Panel */}
                <div className="p-5 sm:p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-navy-900 bg-navy-50 border border-navy-100 rounded px-2 py-0.5">
                          {c.id}
                        </span>
                        <SectorBadge sector={c.sector} />
                        <PriorityBadge priority={c.priority} />
                      </div>
                      {proof && <ProofVerificationBadge status={proof.verificationStatus} />}
                    </div>

                    <div>
                      <Link
                        to={`/admin/complaints/${c.id}`}
                        className="font-display text-lg font-bold text-slate-900 hover:text-navy-800"
                      >
                        {c.title}
                      </Link>
                      <p className="mt-1 text-xs text-slate-500">
                        Submitted by: <strong>Anonymous Student</strong> · {c.department} ·{' '}
                        {c.category}
                      </p>
                    </div>

                    {proof && (
                      <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 space-y-2 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-slate-500">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                            <User className="h-3.5 w-3.5 text-teal-600" />
                            {proof.uploadedByName || 'Management Team'}
                            {proof.uploadedById ? ` (${proof.uploadedById})` : ''}
                          </span>
                          <span className="inline-flex items-center gap-1.5 tabular-nums">
                            <Calendar className="h-3.5 w-3.5 text-slate-400" />
                            {formatDateTime(proof.uploadedAt)}
                          </span>
                        </div>
                        <p className="text-slate-700 leading-relaxed">{proof.remarks}</p>
                        {proof.verificationRemarks && (
                          <div
                            className={`rounded-lg p-2.5 border ${
                              proof.verificationStatus === 'Verified'
                                ? 'bg-teal-50 border-teal-100 text-teal-900'
                                : 'bg-rose-50 border-rose-100 text-rose-900'
                            }`}
                          >
                            <span className="block text-[10px] font-bold uppercase tracking-wider opacity-75">
                              Admin Remark{proof.verifiedByName ? ` · ${proof.verifiedByName}` : ''}
                            </span>
                            {proof.verificationRemarks}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-slate-100">
                    <Link
                      to={`/admin/complaints/${c.id}`}
                      className="btn-secondary py-2 text-xs flex-1 sm:flex-none"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Full History
                    </Link>
                    {tab === 'pending' && (
                      <button
                        type="button"
                        onClick={() => setVerifyTarget(c)}
                        className="btn-teal py-2 text-xs flex-1 sm:flex-none"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Verify & Close
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AdminVerificationModal
        open={Boolean(verifyTarget)}
        onClose={() => setVerifyTarget(null)}
        complaint={verifyTarget}
      />
      <ImageLightbox
        open={Boolean(lightbox)}
        onClose={() => setLightbox(null)}
        imageUrl={lightbox?.url}
        title={lightbox?.title}
        subtitle={lightbox?.subtitle}
      />
    </div>
  );
}
