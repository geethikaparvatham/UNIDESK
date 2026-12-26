import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  AlertCircle,
  Calendar,
  Building2,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { useData } from '../../context/DataContext.jsx';
import { StatusBadge, PriorityBadge, SectorBadge, ProofVerificationBadge } from '../ui/Badges.jsx';
import { ComplaintTimeline, StatusProgressStepper } from './ComplaintTimeline.jsx';
import { ImageLightbox } from '../ui/ImageLightbox.jsx';
import { formatDate, formatDateTime } from '../../utils/formatters.js';
import { getLatestProof } from '../../utils/complaintUtils.js';

export function TrackingLookup({
  isPublic = false,
  initialId = '',
  sampleIds = ['UDK-2026-1001', 'UDK-2026-1003', 'UDK-2026-1004', 'UDK-2026-1005'],
  detailBasePath = '/student/complaints',
}) {
  const { complaints, trackComplaintPublic } = useData();
  const [query, setQuery] = useState(initialId);
  const [activeId, setActiveId] = useState(initialId);
  const [searched, setSearched] = useState(Boolean(initialId));
  const [publicFound, setPublicFound] = useState(null);
  const [loading, setLoading] = useState(false);
  const [lightbox, setLightbox] = useState(null);

  const localFound = activeId
    ? complaints.find((c) => c.id.toLowerCase() === activeId.trim().toLowerCase())
    : null;
  const found = localFound || publicFound;
  const latestProof = found ? getLatestProof(found) : null;

  const runLookup = async (idToFind) => {
    const trimmed = idToFind.trim();
    setActiveId(trimmed);
    setSearched(true);
    setPublicFound(null);
    if (!trimmed) {
      return;
    }
    const localMatch = complaints.find((c) => c.id.toLowerCase() === trimmed.toLowerCase());
    if (isPublic || !localMatch) {
      setLoading(true);
      try {
        const result = await trackComplaintPublic(trimmed);
        setPublicFound(result || null);
      } catch {
        setPublicFound(null);
      } finally {
        setLoading(false);
      }
    }
  };

  React.useEffect(() => {
    if (initialId) {
      runLookup(initialId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialId, isPublic]);

  const handleSearch = (e) => {
    e?.preventDefault();
    runLookup(query);
  };

  const handleQuickSample = (id) => {
    setQuery(id);
    runLookup(id);
  };

  return (
    <div className="space-y-6">
      <div className="surface-card p-6">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter Complaint ID (e.g., UDK-2026-1001)"
              className="input-field pl-10 font-mono text-sm uppercase placeholder:font-sans placeholder:normal-case"
            />
          </div>
          <button type="submit" className="btn-primary sm:min-w-[140px]">
            <Search className="h-4 w-4" />
            Track Status
          </button>
        </form>

        {sampleIds.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500 font-medium">Try sample IDs:</span>
            {sampleIds.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => handleQuickSample(id)}
                className={`rounded-md border px-2.5 py-1 font-mono font-semibold transition-colors ${
                  activeId.toUpperCase() === id
                    ? 'border-teal-300 bg-teal-50 text-teal-800'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-white'
                }`}
              >
                {id}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading && (
        <div className="surface-card p-8 text-center text-sm text-slate-500">
          Looking up complaint status...
        </div>
      )}

      {searched && !loading && !found && (
        <div className="surface-card p-8 text-center animate-fade-in">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 mb-3">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h3 className="font-display text-base font-bold text-slate-900">
            No complaint found for “{activeId || '—'}”
          </h3>
          <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
            Double-check the ID format (for example, UDK-2026-1001) or select one of the sample
            IDs above.
          </p>
        </div>
      )}

      {found && (
          <div className="surface-card p-5 sm:p-7 space-y-6 animate-slide-up">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between border-b border-slate-100 pb-5">
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold text-navy-800 bg-navy-50 border border-navy-100 rounded-md px-2 py-0.5">
                  {found.id}
                </span>
                <SectorBadge sector={found.sector} />
                <PriorityBadge priority={found.priority} />
                <StatusBadge status={found.status} size="md" />
              </div>
              <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900">
                {found.title}
              </h3>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 text-slate-400" />
                  {found.department} · {found.category}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  Submitted {formatDate(found.createdAt)}
                </span>
              </div>
            </div>

            {!isPublic && (
              <Link
                to={`${detailBasePath}/${found.id}`}
                className="btn-secondary py-2 text-xs shrink-0"
              >
                Open Full Record
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>

          {isPublic && (
            <div className="flex items-center gap-2 rounded-lg border border-teal-100 bg-teal-50/60 px-3.5 py-2.5 text-xs text-teal-800">
              <ShieldCheck className="h-4 w-4 text-teal-600 shrink-0" />
              <span>
                Student personal details are masked in public tracking mode. Sign in to view full
                correspondence and attachments.
              </span>
            </div>
          )}

          <div>
            <p className="label-text mb-3">Resolution Progress</p>
            <StatusProgressStepper status={found.status} />
          </div>

          {latestProof && (
            <div className="rounded-xl border border-teal-200/80 bg-teal-50/30 p-4 grid sm:grid-cols-[180px_1fr] gap-4 items-center">
              <button
                type="button"
                onClick={() =>
                  setLightbox({
                    url: latestProof.imageUrl,
                    title: `${found.id} — Resolution Proof`,
                    subtitle: `Uploaded ${formatDateTime(latestProof.uploadedAt)}`,
                  })
                }
                className="overflow-hidden rounded-lg border border-slate-200 bg-white block"
              >
                <img
                  src={latestProof.imageUrl}
                  alt="Resolution proof"
                  className="h-28 w-full object-cover"
                />
              </button>
              <div className="space-y-1.5 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display font-bold text-slate-900">
                    Latest Resolution Proof
                  </span>
                  <ProofVerificationBadge status={latestProof.verificationStatus} />
                </div>
                <p className="text-slate-700 leading-relaxed">{latestProof.remarks}</p>
                <p className="text-[11px] text-slate-500">
                  Uploaded by {isPublic ? 'Management Team' : latestProof.uploadedByName} ·{' '}
                  {formatDateTime(latestProof.uploadedAt)}
                </p>
              </div>
            </div>
          )}

          <ImageLightbox
            open={Boolean(lightbox)}
            onClose={() => setLightbox(null)}
            imageUrl={lightbox?.url}
            title={lightbox?.title}
            subtitle={lightbox?.subtitle}
          />

          <div className="grid gap-4 sm:grid-cols-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-xs">
            <div>
              <p className="text-slate-400 font-medium">Assigned Coordinator</p>
              <p className="mt-1 font-semibold text-slate-800">
                {found.assignedStaffName || 'Pending Assignment'}
              </p>
            </div>
            <div>
              <p className="text-slate-400 font-medium">Last Updated</p>
              <p className="mt-1 font-semibold text-slate-800 tabular-nums">
                {formatDateTime(found.updatedAt)}
              </p>
            </div>
            <div>
              <p className="text-slate-400 font-medium">Current Stage</p>
              <p className="mt-1 font-semibold text-slate-800">{found.status}</p>
            </div>
          </div>

          <div>
            <p className="label-text mb-4">Activity Timeline</p>
            <ComplaintTimeline
              timeline={
                isPublic
                  ? found.timeline.map((t) => ({
                      ...t,
                      actor: t.role === 'Student' ? 'Student Submitter' : t.actor,
                    }))
                  : found.timeline
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}
