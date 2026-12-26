import React from 'react';
import { BookOpen, Building2, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { PRIORITY_COLORS, STATUS_COLORS } from '../../data/constants.js';

export function StatusBadge({ status, size = 'sm', compact = false }) {
  const style = STATUS_COLORS[status] || STATUS_COLORS.Submitted;
  const sizeClass = size === 'md' ? 'px-3.5 py-1.5 text-[14px]' : 'px-3 py-1 text-[13px]';
  const label = compact ? style.short || status : status;
  return (
    <span
      title={status}
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap ${style.bg} ${style.text} ${style.border} ${sizeClass}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${style.dot}`} />
      {label}
    </span>
  );
}

export function PriorityBadge({ priority, showDot = true }) {
  const style = PRIORITY_COLORS[priority] || PRIORITY_COLORS.Medium;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[13px] font-semibold whitespace-nowrap ${style.bg} ${style.text} ${style.border}`}
    >
      {showDot && <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />}
      {priority}
    </span>
  );
}

export function SectorBadge({ sector }) {
  const isAcademic = sector === 'Academic';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[13px] font-medium whitespace-nowrap ${
        isAcademic
          ? 'bg-navy-50 text-navy-800 border border-navy-100'
          : 'bg-teal-50 text-teal-800 border border-teal-100'
      }`}
    >
      {isAcademic ? (
        <BookOpen className="h-3 w-3 text-navy-600" />
      ) : (
        <Building2 className="h-3 w-3 text-teal-600" />
      )}
      {sector}
    </span>
  );
}

export function RoleBadge({ role }) {
  const styles = {
    admin: 'bg-navy-900 text-white',
    management: 'bg-teal-50 text-teal-800 border border-teal-200',
    staff: 'bg-teal-50 text-teal-800 border border-teal-200',
    student: 'bg-slate-100 text-slate-700 border border-slate-200',
  };
  const label = role ? role.charAt(0).toUpperCase() + role.slice(1) : 'User';
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-[13px] font-semibold ${
        styles[role] || styles.student
      }`}
    >
      {label}
    </span>
  );
}

export function ProofVerificationBadge({ status = 'Pending' }) {
  if (status === 'Verified') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-800 whitespace-nowrap">
        <CheckCircle2 className="h-3 w-3 text-teal-600" />
        Verified by Admin
      </span>
    );
  }
  if (status === 'Rejected') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 whitespace-nowrap">
        <XCircle className="h-3 w-3 text-rose-600" />
        Proof Rejected
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 text-[11px] font-semibold text-violet-800 whitespace-nowrap">
      <Clock className="h-3 w-3 text-violet-600" />
      Awaiting Verification
    </span>
  );
}
