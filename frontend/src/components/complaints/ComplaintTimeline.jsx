import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FileCheck2,
  Search,
  XCircle,
  MessageSquare,
  ShieldCheck,
  RotateCcw,
  ZoomIn,
} from 'lucide-react';
import { StatusBadge } from '../ui/Badges.jsx';
import { ImageLightbox } from '../ui/ImageLightbox.jsx';
import { formatDateTime } from '../../utils/formatters.js';
import { getTrackingStepIndex } from '../../utils/complaintUtils.js';
import { STATUS } from '../../data/constants.js';

const STEPS = [
  { label: 'Submitted', icon: FileCheck2 },
  { label: 'Review', icon: Search },
  { label: 'In Progress', icon: Clock },
  { label: 'Proof Sent', icon: ShieldCheck },
  { label: 'Verified', icon: CheckCircle2 },
];

export function StatusProgressStepper({ status }) {
  const activeIndex = getTrackingStepIndex(status);
  const isRejected = status === STATUS.REJECTED;
  const isReopened = status === STATUS.REOPENED;

  return (
    <div className="w-full overflow-x-auto pb-1">
      <div
        className="grid min-w-[440px] gap-1 sm:gap-2 relative py-2"
        style={{ gridTemplateColumns: 'repeat(5, minmax(0, 1fr))' }}
      >
        {STEPS.map((step, idx) => {
          const isFinalStep = idx === STEPS.length - 1;
          const isWorkStep = idx === 2;
          const completed =
            idx < activeIndex ||
            (isFinalStep && (status === STATUS.VERIFIED_CLOSED || status === 'Resolved'));
          const current = idx === activeIndex && !completed;
          const rejectedHere = isFinalStep && isRejected;
          const reopenedHere = isWorkStep && isReopened;

          const Icon = rejectedHere ? XCircle : reopenedHere ? RotateCcw : step.icon;

          let circleCls = 'bg-white border-slate-200 text-slate-400';
          let labelCls = 'text-slate-400';
          if (rejectedHere) {
            circleCls = 'bg-rose-600 border-rose-600 text-white shadow-sm';
            labelCls = 'text-rose-700 font-semibold';
          } else if (reopenedHere) {
            circleCls = 'bg-orange-600 border-orange-600 text-white ring-4 ring-orange-600/15';
            labelCls = 'text-orange-700 font-bold';
          } else if (completed) {
            circleCls = 'bg-teal-600 border-teal-600 text-white';
            labelCls = 'text-slate-800 font-semibold';
          } else if (current) {
            circleCls = 'bg-navy-900 border-navy-900 text-white ring-4 ring-navy-900/10';
            labelCls = 'text-navy-900 font-bold';
          }

          return (
            <div key={step.label} className="relative flex flex-col items-center text-center">
              {idx > 0 && (
                <div
                  className={`absolute top-[18px] -left-1/2 w-full h-[2px] -z-0 ${
                    idx <= activeIndex
                      ? rejectedHere
                        ? 'bg-rose-300'
                        : reopenedHere
                        ? 'bg-orange-300'
                        : 'bg-teal-500'
                      : 'bg-slate-200'
                  }`}
                />
              )}
              <div
                className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all ${circleCls}`}
              >
                <Icon className="h-4 w-4" strokeWidth={2.2} />
              </div>
              <span className={`mt-2 text-[10px] sm:text-xs leading-tight ${labelCls}`}>
                {rejectedHere
                  ? 'Rejected'
                  : reopenedHere
                  ? 'Reopened'
                  : step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ComplaintTimeline({ timeline = [] }) {
  const [lightbox, setLightbox] = useState(null);

  const ordered = [...timeline].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  if (ordered.length === 0) {
    return (
      <div className="py-8 text-center text-sm text-slate-500">
        No timeline updates recorded yet.
      </div>
    );
  }

  return (
    <>
      <div className="relative space-y-5 pl-6 before:absolute before:left-[9px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-200">
        {ordered.map((entry, idx) => {
          const isLatest = idx === 0;
          const isRejected = entry.status === STATUS.REJECTED;
          const isReopened = entry.status === STATUS.REOPENED;
          const isVerified = entry.status === STATUS.VERIFIED_CLOSED;
          const isAwaiting = entry.status === STATUS.RESOLVED_AWAITING;

          const dotColor = isRejected
            ? 'bg-rose-500 ring-rose-100'
            : isReopened
            ? 'bg-orange-500 ring-orange-100'
            : isVerified
            ? 'bg-teal-600 ring-teal-100'
            : isAwaiting
            ? 'bg-violet-600 ring-violet-100'
            : isLatest
            ? 'bg-navy-900 ring-navy-100'
            : 'bg-slate-400 ring-slate-100';

          return (
            <div key={entry.id || idx} className="relative">
              <span
                className={`absolute -left-6 top-1.5 h-[14px] w-[14px] rounded-full border-2 border-white ring-4 ${dotColor}`}
              />
              <div className="rounded-xl border border-slate-200/80 bg-white p-4 transition-colors hover:border-slate-300">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={entry.status} />
                    <span className="text-xs font-semibold text-slate-800">{entry.actor}</span>
                    {entry.role && (
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                        {entry.role}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-medium text-slate-400 tabular-nums">
                    {formatDateTime(entry.timestamp)}
                  </span>
                </div>
                {entry.remarks && (
                  <div className="mt-2.5 flex items-start gap-2 text-sm leading-relaxed text-slate-600">
                    <MessageSquare className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-1" />
                    <p>{entry.remarks}</p>
                  </div>
                )}
                {entry.proofUrl && (
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() =>
                        setLightbox({
                          url: entry.proofUrl,
                          title: `Resolution Proof · ${entry.actor}`,
                          subtitle: formatDateTime(entry.timestamp),
                        })
                      }
                      className="group relative inline-flex overflow-hidden rounded-lg border border-slate-200 bg-slate-50 text-left hover:border-teal-300"
                    >
                      <img
                        src={entry.proofUrl}
                        alt="Uploaded resolution proof"
                        className="h-24 w-40 object-cover transition-transform group-hover:scale-[1.03]"
                      />
                      <span className="absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 rounded bg-navy-900/80 px-2 py-0.5 text-[10px] font-semibold text-white">
                        <ZoomIn className="h-3 w-3" />
                        View Proof
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <ImageLightbox
        open={Boolean(lightbox)}
        onClose={() => setLightbox(null)}
        imageUrl={lightbox?.url}
        title={lightbox?.title}
        subtitle={lightbox?.subtitle}
      />
    </>
  );
}
