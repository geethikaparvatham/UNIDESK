import {
  PRIORITY_ORDER,
  STATUS,
  STATUS_COLORS,
  MONTHLY_BASE_SERIES,
} from '../data/constants.js';

export const NEW_STATUSES = [STATUS.SUBMITTED, 'Pending'];
export const PENDING_STATUSES = [
  'Pending',
  STATUS.SUBMITTED,
  STATUS.UNDER_REVIEW,
  STATUS.ASSIGNED,
  STATUS.REOPENED,
];
export const ACTIVE_STATUSES = [STATUS.IN_PROGRESS];
export const AWAITING_VERIFICATION_STATUSES = [STATUS.RESOLVED_AWAITING];
export const VERIFIED_STATUSES = [STATUS.VERIFIED_CLOSED, 'Resolved'];
export const RESOLVED_ANY_STATUSES = [STATUS.RESOLVED_AWAITING, STATUS.VERIFIED_CLOSED, 'Resolved'];

export function isPendingStatus(status) {
  return PENDING_STATUSES.includes(status);
}

export function isAwaitingVerification(status) {
  return status === STATUS.RESOLVED_AWAITING;
}

export function isVerifiedStatus(status) {
  return VERIFIED_STATUSES.includes(status);
}

export function isResolvedOrVerified(status) {
  return RESOLVED_ANY_STATUSES.includes(status);
}

export function getLatestProof(complaint) {
  if (!complaint?.resolutionProofs || complaint.resolutionProofs.length === 0) return null;
  return complaint.resolutionProofs[complaint.resolutionProofs.length - 1];
}

// Accurate workflow helpers matching both MongoDB statuses and proof verification states
export function isComplaintAwaitingVerification(c) {
  if (!c) return false;
  if (c.status === STATUS.RESOLVED_AWAITING) return true;
  const latest = getLatestProof(c);
  return c.status === 'Resolved' && Boolean(latest) && latest.verificationStatus === 'Pending';
}

export function isComplaintVerifiedClosed(c) {
  if (!c) return false;
  if (c.status === STATUS.VERIFIED_CLOSED) return true;
  return c.status === 'Resolved' && !isComplaintAwaitingVerification(c);
}

export function isComplaintReopened(c) {
  if (!c) return false;
  if (c.status === STATUS.REOPENED) return true;
  const latest = getLatestProof(c);
  return c.status === 'In Progress' && Boolean(latest) && latest.verificationStatus === 'Rejected';
}

export function computeComplaintStats(complaints = []) {
  const total = complaints.length;
  const academic = complaints.filter((c) => c.sector === 'Academic').length;
  const nonAcademic = complaints.filter((c) => c.sector === 'Non-Academic').length;
  const newCount = complaints.filter((c) => NEW_STATUSES.includes(c.status)).length;
  const pending = complaints.filter((c) => isPendingStatus(c.status)).length;
  const inProgress = complaints.filter((c) => c.status === STATUS.IN_PROGRESS).length;
  const awaitingVerification = complaints.filter(isComplaintAwaitingVerification).length;
  const verified = complaints.filter(isComplaintVerifiedClosed).length;
  const reopened = complaints.filter(isComplaintReopened).length;
  const rejected = complaints.filter((c) => c.status === STATUS.REJECTED).length;
  const resolvedTotal = awaitingVerification + verified;

  const resolutionRate = total > 0 ? Math.round((resolvedTotal / total) * 100) : 0;
  const verificationRate =
    resolvedTotal > 0 ? Math.round((verified / resolvedTotal) * 100) : 0;

  const completedItems = complaints.filter(
    (c) => isResolvedOrVerified(c.status) && c.resolvedAt
  );
  let avgResolutionDays = 0;
  if (completedItems.length > 0) {
    const totalDays = completedItems.reduce((sum, item) => {
      const start = new Date(item.createdAt).getTime();
      const end = new Date(item.resolvedAt).getTime();
      const diff = Math.max(0.4, (end - start) / (1000 * 60 * 60 * 24));
      return sum + diff;
    }, 0);
    avgResolutionDays = Number((totalDays / completedItems.length).toFixed(1));
  }

  return {
    total,
    academic,
    nonAcademic,
    newCount,
    pending,
    inProgress,
    awaitingVerification,
    verified,
    resolved: resolvedTotal,
    reopened,
    rejected,
    resolutionRate,
    verificationRate,
    avgResolutionDays,
  };
}

export function getStatusDistribution(complaints = []) {
  return Object.keys(STATUS_COLORS)
    .map((status) => ({
      name: STATUS_COLORS[status]?.short || status,
      fullName: status,
      value: complaints.filter((c) => c.status === status).length,
      color: STATUS_COLORS[status]?.hex || '#64748B',
    }))
    .filter((item) => item.value > 0);
}

export function getPriorityDistribution(complaints = []) {
  const colors = {
    Low: '#64748B',
    Medium: '#0284C7',
    High: '#D97706',
    Critical: '#E11D48',
  };
  return ['Low', 'Medium', 'High', 'Critical'].map((priority) => ({
    name: priority,
    count: complaints.filter((c) => c.priority === priority).length,
    color: colors[priority],
  }));
}

export function getDepartmentDistribution(complaints = []) {
  const map = new Map();
  complaints.forEach((c) => {
    const shortDept = c.department
      .replace('Computer Science & Engineering', 'CSE')
      .replace('CSE - Core Agentic AI', 'Agentic AI')
      .replace('CSE - Core', 'CSE Core')
      .replace('CSE - Agentic AI', 'Agentic AI')
      .replace('CSE - Gen AI', 'Gen AI')
      .replace('CSE - AIML', 'AIML')
      .replace('CSE - Data Science', 'Data Sci.');
    if (!map.has(shortDept)) {
      map.set(shortDept, {
        department: shortDept,
        fullName: c.department,
        Academic: 0,
        'Non-Academic': 0,
        total: 0,
      });
    }
    const entry = map.get(shortDept);
    entry[c.sector] += 1;
    entry.total += 1;
  });
  return Array.from(map.values()).sort((a, b) => b.total - a.total);
}

export function getSectorMonthlySeries(complaints = []) {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const liveByMonth = new Map();
  complaints.forEach((c) => {
    const d = new Date(c.createdAt);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    if (!liveByMonth.has(key)) liveByMonth.set(key, { academic: 0, nonAcademic: 0, verified: 0 });
    const entry = liveByMonth.get(key);
    if (c.sector === 'Academic') entry.academic += 1;
    else entry.nonAcademic += 1;
    if (isVerifiedStatus(c.status)) entry.verified += 1;
  });

  return MONTHLY_BASE_SERIES.map((item, idx) => {
    if (idx === MONTHLY_BASE_SERIES.length - 1) {
      const live = liveByMonth.get(`${currentYear}-${currentMonth}`) || {
        academic: 0,
        nonAcademic: 0,
        verified: 0,
      };
      return {
        month: item.month,
        Academic: item.Academic + live.academic,
        'Non-Academic': item['Non-Academic'] + live.nonAcademic,
        Verified: item.Verified + live.verified,
      };
    }
    return item;
  });
}

export function getSectorComparison(complaints = []) {
  const acad = complaints.filter((c) => c.sector === 'Academic');
  const nonAcad = complaints.filter((c) => c.sector === 'Non-Academic');
  return [
    {
      sector: 'Academic',
      Pending: acad.filter((c) => isPendingStatus(c.status) || c.status === STATUS.IN_PROGRESS).length,
      'Awaiting Verif.': acad.filter(isComplaintAwaitingVerification).length,
      Verified: acad.filter(isComplaintVerifiedClosed).length,
      Reopened: acad.filter(isComplaintReopened).length,
      total: acad.length,
    },
    {
      sector: 'Non-Academic',
      Pending: nonAcad.filter((c) => isPendingStatus(c.status) || c.status === STATUS.IN_PROGRESS).length,
      'Awaiting Verif.': nonAcad.filter(isComplaintAwaitingVerification).length,
      Verified: nonAcad.filter(isComplaintVerifiedClosed).length,
      Reopened: nonAcad.filter(isComplaintReopened).length,
      total: nonAcad.length,
    },
  ];
}

export function getManagementPerformance(complaints = [], managementList = []) {
  return managementList
    .map((member) => {
      const handled = complaints.filter(
        (c) =>
          c.assignedStaffId === member.id ||
          (c.resolutionProofs || []).some((p) => p.uploadedById === member.id)
      );
      const proofs = complaints.flatMap((c) =>
        (c.resolutionProofs || []).filter((p) => p.uploadedById === member.id)
      );
      const verified = handled.filter(isComplaintVerifiedClosed).length;
      const awaiting = handled.filter(isComplaintAwaitingVerification).length;
      const reopened = proofs.filter((p) => p.verificationStatus === 'Rejected').length;
      const active = handled.filter(
        (c) =>
          c.status === STATUS.IN_PROGRESS ||
          c.status === STATUS.ASSIGNED ||
          c.status === STATUS.REOPENED
      ).length;

      const resolvedWithProof = proofs.filter((p) => p.verificationStatus === 'Verified').length;
      const approvalRate =
        verified + reopened > 0
          ? Math.round((verified / (verified + reopened)) * 100)
          : handled.length > 0 && awaiting > 0
          ? 100
          : 0;

      return {
        ...member,
        totalHandled: handled.length,
        active,
        awaiting,
        verified,
        reopened,
        proofsSubmitted: proofs.length,
        verifiedProofs: resolvedWithProof,
        approvalRate,
      };
    })
    .sort((a, b) => b.verified - a.verified || b.totalHandled - a.totalHandled);
}

export function sortComplaints(list, sortKey, sortDir = 'desc') {
  const copy = [...list];
  const dir = sortDir === 'asc' ? 1 : -1;
  copy.sort((a, b) => {
    switch (sortKey) {
      case 'id':
        return a.id.localeCompare(b.id) * dir;
      case 'title':
        return a.title.localeCompare(b.title) * dir;
      case 'sector':
        return a.sector.localeCompare(b.sector) * dir;
      case 'category':
        return a.category.localeCompare(b.category) * dir;
      case 'priority':
        return ((PRIORITY_ORDER[a.priority] || 0) - (PRIORITY_ORDER[b.priority] || 0)) * dir;
      case 'status':
        return a.status.localeCompare(b.status) * dir;
      case 'createdAt':
      default:
        return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * dir;
    }
  });
  return copy;
}

export function getTrackingStepIndex(status) {
  switch (status) {
    case 'Pending':
    case STATUS.SUBMITTED:
      return 0;
    case STATUS.UNDER_REVIEW:
    case STATUS.ASSIGNED:
      return 1;
    case STATUS.IN_PROGRESS:
    case STATUS.REOPENED:
      return 2;
    case STATUS.RESOLVED_AWAITING:
      return 3;
    case 'Resolved':
    case STATUS.VERIFIED_CLOSED:
    case STATUS.REJECTED:
      return 4;
    default:
      return 0;
  }
}

export const FILTER_LABELS = {
  new: 'New Complaints',
  pending: 'Pending Review',
  in_progress: 'In Progress',
  awaiting: 'Awaiting Verification',
  resolved: 'Verified & Closed',
  reopened: 'Reopened',
  rejected: 'Rejected',
};

export function filterComplaintsByKey(complaints = [], filterKey = '') {
  switch (filterKey) {
    case 'new':
      return complaints.filter((c) => NEW_STATUSES.includes(c.status));
    case 'pending':
      return complaints.filter((c) => isPendingStatus(c.status));
    case 'in_progress':
      return complaints.filter((c) => c.status === STATUS.IN_PROGRESS);
    case 'awaiting':
      return complaints.filter(isComplaintAwaitingVerification);
    case 'resolved':
      return complaints.filter(isComplaintVerifiedClosed);
    case 'reopened':
      return complaints.filter(isComplaintReopened);
    case 'rejected':
      return complaints.filter((c) => c.status === STATUS.REJECTED);
    default:
      return complaints;
  }
}
