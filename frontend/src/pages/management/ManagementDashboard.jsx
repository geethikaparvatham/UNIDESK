import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Inbox,
  Sparkles,
  Clock,
  RefreshCw,
  ShieldAlert,
  CheckCircle2,
  Camera,
  RotateCcw,
  ArrowRight,
  Eye,
  MessageSquare,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useData } from '../../context/DataContext.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { StatCard } from '../../components/ui/StatCard.jsx';
import {
  ChartCard,
  PriorityDistributionChart,
  StatusPieChart,
} from '../../components/charts/Charts.jsx';
import { StatusBadge, PriorityBadge, SectorBadge } from '../../components/ui/Badges.jsx';
import { SendMessageModal, UpdateStatusModal } from '../../components/complaints/ComplaintModals.jsx';
import { ResolutionProofModal } from '../../components/complaints/ResolutionProofModal.jsx';
import { StatGridSkeleton, ChartSkeleton, TableSkeleton } from '../../components/ui/Skeleton.jsx';
import { useSimulatedLoad } from '../../hooks/useSimulatedLoad.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import {
  computeComplaintStats,
  getPriorityDistribution,
  getStatusDistribution,
} from '../../utils/complaintUtils.js';
import { STATUS } from '../../data/constants.js';
import { formatDate } from '../../utils/formatters.js';

export function ManagementDashboard() {
  useDocumentTitle('Management Overview');
  const { currentUser } = useAuth();
  const { complaints, refreshData } = useData();
  const navigate = useNavigate();
  const loading = useSimulatedLoad(220);

  const [sectorTab, setSectorTab] = useState('All');
  const [statusTarget, setStatusTarget] = useState(null);
  const [proofTarget, setProofTarget] = useState(null);
  const [messageTarget, setMessageTarget] = useState(null);

  useEffect(() => {
    refreshData({ silent: true });
  }, [refreshData]);

  // Management receives ALL complaints submitted by students
  const stats = useMemo(() => computeComplaintStats(complaints), [complaints]);
  const priorityData = useMemo(() => getPriorityDistribution(complaints), [complaints]);
  const statusData = useMemo(() => getStatusDistribution(complaints), [complaints]);

  const reopenedComplaints = useMemo(
    () => complaints.filter((c) => c.status === STATUS.REOPENED),
    [complaints]
  );

  const recentFiltered = useMemo(() => {
    const base =
      sectorTab === 'All' ? complaints : complaints.filter((c) => c.sector === sectorTab);
    return [...base]
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 6);
  }, [complaints, sectorTab]);

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={`Faculty Workspace · ${currentUser?.name}`}
        subtitle="Live anonymous complaints across the university (auto-refreshing every 5 seconds). Submitter identity is kept completely anonymous."
        actions={
          <Link to="/management/complaints" className="btn-primary">
            <Inbox className="h-4 w-4" />
            Inbox ({complaints.length})
          </Link>
        }
      />

      {!loading && reopenedComplaints.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-orange-200 bg-orange-50/90 px-4 py-3.5 text-sm text-orange-900">
          <div className="flex items-start sm:items-center gap-2.5">
            <RotateCcw className="h-5 w-5 text-orange-600 shrink-0 mt-0.5 sm:mt-0" />
            <span>
              <strong>{reopenedComplaints.length} reopened</strong>{' '}
              {reopenedComplaints.length === 1 ? 'complaint needs' : 'complaints need'} your follow-up directly.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setProofTarget(reopenedComplaints[0])}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-orange-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-orange-700 shrink-0"
          >
            <Camera className="h-3.5 w-3.5" />
            Resolve ({reopenedComplaints[0].id})
          </button>
        </div>
      )}

      {loading ? (
        <>
          <StatGridSkeleton count={4} />
          <div className="grid gap-5 lg:grid-cols-2">
            <ChartSkeleton />
            <ChartSkeleton />
          </div>
          <TableSkeleton rows={5} />
        </>
      ) : (
        <>
          {/* 6 Required Management KPIs */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              title="Total Received"
              value={stats.total}
              subtitle={`${stats.academic} Academic · ${stats.nonAcademic} Non-Academic`}
              icon={Inbox}
              accent="navy"
              onClick={() => navigate('/management/complaints')}
            />
            <StatCard
              title="New Complaints"
              value={stats.newCount}
              subtitle="Freshly submitted awaiting triage"
              icon={Sparkles}
              accent="sky"
              onClick={() => navigate('/management/complaints?filter=new')}
            />
            <StatCard
              title="Pending Action"
              value={stats.pending}
              subtitle={`Includes ${stats.reopened} reopened by Admin`}
              icon={Clock}
              accent="indigo"
              onClick={() => navigate('/management/complaints?filter=pending')}
            />
            <StatCard
              title="In Progress"
              value={stats.inProgress}
              subtitle="Active investigation & field work"
              icon={RefreshCw}
              accent="amber"
              onClick={() => navigate('/management/complaints?filter=in_progress')}
            />
            <StatCard
              title="Awaiting Verification"
              value={stats.awaitingVerification}
              subtitle="Proof uploaded, under Admin review"
              icon={ShieldAlert}
              accent="indigo"
              onClick={() => navigate('/management/complaints?filter=awaiting')}
            />
            <StatCard
              title="Verified & Closed"
              value={stats.verified}
              subtitle="Approved by Admin with proof"
              icon={CheckCircle2}
              accent="teal"
              onClick={() => navigate('/management/complaints?filter=resolved')}
            />
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <ChartCard
              title="Status Breakdown"
              subtitle="Live pipeline across all received student complaints"
            >
              <StatusPieChart data={statusData} />
            </ChartCard>
            <ChartCard
              title="Priority Distribution"
              subtitle="Urgency levels across incoming complaints"
            >
              <PriorityDistributionChart data={priorityData} />
            </ChartCard>
          </div>

          {/* Recent Received Complaints with Sector Switcher */}
          <div className="surface-card overflow-hidden">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h3 className="font-display text-[21px] sm:text-[23px] font-bold text-slate-900">
                  Incoming Anonymous Complaints
                </h3>
                <p className="text-[15px] text-slate-500 mt-0.5">
                  Review complaints addressed to you and resolve directly — no admin escalation required
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold">
                  {['All', 'Academic', 'Non-Academic'].map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setSectorTab(tab)}
                      className={`rounded-md px-2.5 py-1 transition-colors ${
                        sectorTab === tab
                          ? 'bg-navy-900 text-white'
                          : 'text-slate-600 hover:text-navy-900'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
                <Link
                  to="/management/complaints"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-navy-800 hover:text-teal-700 ml-1"
                >
                  View all
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Mobile Cards */}
            <div className="divide-y divide-slate-100 md:hidden">
              {recentFiltered.map((c) => {
                const canResolve =
                  c.status !== STATUS.VERIFIED_CLOSED &&
                  c.status !== 'Resolved' &&
                  c.status !== STATUS.RESOLVED_AWAITING &&
                  c.status !== STATUS.REJECTED;
                return (
                  <div key={c.id} className="p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-navy-800">{c.id}</span>
                      <PriorityBadge priority={c.priority} />
                    </div>
                    <Link
                      to={`/management/complaints/${c.id}`}
                      className="block font-display text-sm font-bold text-slate-900"
                    >
                      {c.title}
                    </Link>
                    <div className="flex flex-wrap gap-1.5">
                      <StatusBadge status={c.status} />
                      <SectorBadge sector={c.sector} />
                    </div>
                    <div className="flex gap-2 pt-1">
                      <Link
                        to={`/management/complaints/${c.id}`}
                        className="btn-secondary flex-1 py-2 text-xs"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Details
                      </Link>
                      {canResolve && (
                        <button
                          type="button"
                          onClick={() => setProofTarget(c)}
                          className="btn-teal flex-1 py-2 text-xs"
                        >
                          <Camera className="h-3.5 w-3.5" />
                          Resolve w/ Proof
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setMessageTarget(c)}
                        className="btn-secondary flex-1 py-2 text-xs"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        Message
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/80 text-[13px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3">ID</th>
                    <th className="px-5 py-3">Title</th>
                    <th className="px-5 py-3">Sector</th>
                    <th className="px-5 py-3 hidden lg:table-cell">Submitted</th>
                    <th className="px-5 py-3">Priority</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[16px]">
                  {recentFiltered.map((c) => {
                    const canResolve =
                      c.status !== STATUS.VERIFIED_CLOSED &&
                      c.status !== 'Resolved' &&
                      c.status !== STATUS.RESOLVED_AWAITING &&
                      c.status !== STATUS.REJECTED;
                    return (
                      <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <Link
                            to={`/management/complaints/${c.id}`}
                            className="font-mono text-[15px] font-semibold text-navy-800 hover:text-teal-700"
                          >
                            {c.id}
                          </Link>
                        </td>
                        <td className="px-5 py-3.5 max-w-[260px]">
                          <Link
                            to={`/management/complaints/${c.id}`}
                            className="font-medium text-slate-900 hover:text-navy-800 line-clamp-1"
                          >
                            {c.title}
                          </Link>
                          <p className="text-[14px] text-slate-500">Anonymous Student</p>
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <SectorBadge sector={c.sector} />
                        </td>
                        <td className="px-5 py-3.5 hidden lg:table-cell whitespace-nowrap text-[15px] text-slate-500 tabular-nums">
                          {formatDate(c.createdAt)}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <PriorityBadge priority={c.priority} />
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <StatusBadge status={c.status} compact />
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            {canResolve && (
                              <button
                                type="button"
                                onClick={() => setProofTarget(c)}
                                className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100"
                              >
                                <Camera className="h-3.5 w-3.5" />
                                Resolve
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setMessageTarget(c)}
                              className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-800 hover:bg-indigo-100"
                              title="Send separate formal message to student"
                            >
                              <MessageSquare className="h-3.5 w-3.5" />
                              Message
                            </button>
                            <button
                              type="button"
                              onClick={() => setStatusTarget(c)}
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50"
                              title="Update status"
                              aria-label={`Update status for ${c.id}`}
                            >
                              <RefreshCw className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <UpdateStatusModal
        open={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        complaint={statusTarget}
        onRequireProof={(c) => setProofTarget(c)}
      />
      <ResolutionProofModal
        open={Boolean(proofTarget)}
        onClose={() => setProofTarget(null)}
        complaint={proofTarget}
      />
      <SendMessageModal
        open={Boolean(messageTarget)}
        onClose={() => setMessageTarget(null)}
        complaint={messageTarget}
      />
    </div>
  );
}
