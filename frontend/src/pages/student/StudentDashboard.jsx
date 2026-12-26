import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  Clock,
  RefreshCw,
  CheckCircle2,
  PlusCircle,
  Search,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useData } from '../../context/DataContext.jsx';
import { StatCard } from '../../components/ui/StatCard.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { ChartCard, StatusPieChart } from '../../components/charts/Charts.jsx';
import { StatusBadge, PriorityBadge } from '../../components/ui/Badges.jsx';
import { Camera } from 'lucide-react';
import { StatGridSkeleton, ChartSkeleton, TableSkeleton } from '../../components/ui/Skeleton.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { useSimulatedLoad } from '../../hooks/useSimulatedLoad.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { computeComplaintStats, getStatusDistribution } from '../../utils/complaintUtils.js';
import { formatDate, formatRelativeTime } from '../../utils/formatters.js';

export function StudentDashboard() {
  useDocumentTitle('Student Overview');
  const { currentUser } = useAuth();
  const { complaints, refreshData } = useData();
  const navigate = useNavigate();
  const loading = useSimulatedLoad(220);

  const [trackId, setTrackId] = useState('');

  // Auto-refresh live counts from MongoDB whenever Student Overview opens
  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Backend GET /api/complaints/mine already returns only this student's complaints
  const myComplaints = complaints;

  const stats = useMemo(() => computeComplaintStats(myComplaints), [myComplaints]);
  const statusData = useMemo(() => getStatusDistribution(myComplaints), [myComplaints]);

  const recentComplaints = useMemo(
    () =>
      [...myComplaints]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5),
    [myComplaints]
  );

  const recentActivity = useMemo(() => {
    const events = [];
    myComplaints.forEach((c) => {
      if (Array.isArray(c.timeline) && c.timeline.length > 0) {
        c.timeline.forEach((t) => {
          events.push({
            ...t,
            complaintId: c.id,
            complaintTitle: c.title,
          });
        });
      } else {
        events.push({
          id: `${c.id}-submitted`,
          complaintId: c.id,
          complaintTitle: c.title,
          status: c.status,
          actor: c.assignedStaffName || 'Submitted',
          remarks: c.title,
          timestamp: c.updatedAt || c.createdAt,
        });
      }
    });
    return events
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 5);
  }, [myComplaints]);

  const firstName = currentUser?.name?.split(' ')[0] || 'Student';

  const handleTrackSubmit = (e) => {
    e.preventDefault();
    if (!trackId.trim()) return;
    navigate(`/student/track?id=${encodeURIComponent(trackId.trim().toUpperCase())}`);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={`Welcome back, ${firstName}`}
        subtitle={`${currentUser?.department || 'Aurora Deemed to be University'} · ${
          currentUser?.studentId || currentUser?.id
        }${currentUser?.year ? ` · ${currentUser.year}` : ''}`}
        actions={
          <>
            <Link to="/student/track" className="btn-secondary">
              <Search className="h-5 w-5" />
              Track ID
            </Link>
            <Link to="/student/submit" className="btn-primary">
              <PlusCircle className="h-5 w-5" />
              Submit Complaint
            </Link>
          </>
        }
      />

      {loading ? (
        <>
          <StatGridSkeleton count={4} />
          <div className="grid gap-5 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <ChartSkeleton />
            </div>
            <div className="lg:col-span-2">
              <ChartSkeleton />
            </div>
          </div>
          <TableSkeleton rows={4} />
        </>
      ) : (
        <>
          {/* KPI Row */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Submitted"
              value={stats.total}
              subtitle="Across Academic & Campus"
              icon={FileText}
              accent="navy"
              onClick={() => navigate('/student/complaints')}
            />
            <StatCard
              title="Pending Review"
              value={stats.pending}
              subtitle="Submitted, Under Review, Assigned"
              icon={Clock}
              accent="indigo"
              onClick={() => navigate('/student/complaints?filter=pending')}
            />
            <StatCard
              title="In Progress"
              value={stats.inProgress}
              subtitle="Actively worked by staff"
              icon={RefreshCw}
              accent="amber"
              onClick={() => navigate('/student/complaints?filter=in_progress')}
            />
            <StatCard
              title="Verified & Closed"
              value={stats.verified}
              subtitle={`${stats.awaitingVerification} awaiting Admin check`}
              icon={CheckCircle2}
              accent="teal"
              onClick={() => navigate('/student/complaints?filter=resolved')}
            />
          </div>

          {/* Analytics + Recent Activity */}
          <div className="grid gap-5 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <ChartCard
                title="Complaint Status Distribution"
                subtitle="Live breakdown of your submitted complaints"
              >
                <StatusPieChart data={statusData} />
              </ChartCard>
            </div>

            <div className="lg:col-span-2 surface-card p-6 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-display text-[20px] sm:text-[22px] font-bold text-slate-900">
                    Recent Activity
                  </h3>
                  <p className="text-[15px] text-slate-500 mt-0.5">Latest updates on your tickets</p>
                </div>
              </div>

              {recentActivity.length === 0 ? (
                <EmptyState
                  compact
                  title="No activity yet"
                  description="Updates will appear here once you submit a complaint."
                />
              ) : (
                <div className="space-y-3.5 flex-1">
                  {recentActivity.map((act) => (
                    <Link
                      key={act.id}
                      to={`/student/complaints/${act.complaintId}`}
                      className="block rounded-xl border border-slate-100 bg-slate-50/70 p-4 transition-colors hover:border-slate-200 hover:bg-white"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[14px] font-bold text-navy-800">
                          {act.complaintId}
                        </span>
                        <span className="text-[13px] font-medium text-slate-400">
                          {formatRelativeTime(act.timestamp)}
                        </span>
                      </div>
                      <p className="mt-1 text-[16px] font-semibold text-slate-800 line-clamp-1">
                        {act.status} · {act.actor}
                      </p>
                      <p className="mt-0.5 text-[15px] text-slate-500 line-clamp-1">
                        {act.remarks}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Complaint Tracker Banner */}
          <div className="surface-card p-6 sm:p-7 bg-gradient-to-r from-navy-900 to-navy-800 border-navy-800 text-white">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div>
                <h3 className="font-display text-[22px] sm:text-[24px] font-bold">Quick Complaint Lookup</h3>
                <p className="mt-1 text-[16px] text-slate-300">
                  Enter any Complaint ID to jump straight to its live status timeline.
                </p>
              </div>
              <form onSubmit={handleTrackSubmit} className="flex w-full md:w-auto gap-3">
                <input
                  type="text"
                  value={trackId}
                  onChange={(e) => setTrackId(e.target.value)}
                  placeholder="e.g., UDK-2026-1001"
                  className="w-full md:w-72 rounded-lg border border-white/15 bg-white/10 px-4 py-3 text-[16px] text-white placeholder:text-slate-300 font-mono uppercase placeholder:font-sans placeholder:normal-case focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-400/20"
                />
                <button type="submit" className="btn-teal py-3 shrink-0">
                  Track
                </button>
              </form>
            </div>
          </div>

          {/* Recent Complaints Table */}
          <div className="surface-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h3 className="font-display text-[21px] sm:text-[23px] font-bold text-slate-900">
                  Recent Complaints
                </h3>
                <p className="text-[15px] text-slate-500 mt-0.5">
                  Your 5 most recently submitted requests
                </p>
              </div>
              <Link
                to="/student/complaints"
                className="inline-flex items-center gap-1.5 text-[15px] sm:text-[16px] font-semibold text-navy-800 hover:text-teal-700"
              >
                View all
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {recentComplaints.length === 0 ? (
              <EmptyState
                compact
                title="No complaints submitted yet"
                description="Have an academic or campus concern? Submit your first complaint to start tracking."
                action={
                  <Link to="/student/submit" className="btn-primary">
                    <PlusCircle className="h-4 w-4" />
                    Submit Complaint
                  </Link>
                }
              />
            ) : (
              <>
                {/* Mobile Complaint Cards */}
                <div className="divide-y divide-slate-100 md:hidden">
                  {recentComplaints.map((c) => (
                    <Link
                      key={c.id}
                      to={`/student/complaints/${c.id}`}
                      className="block p-5 space-y-2.5 hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[14px] font-bold text-navy-800">{c.id}</span>
                        <PriorityBadge priority={c.priority} />
                      </div>
                      <p className="font-display text-[17px] font-bold text-slate-900 line-clamp-2">
                        {c.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={c.status} />
                        {(c.resolutionProofs || []).length > 0 && (
                          <span className="inline-flex items-center gap-1 rounded bg-teal-50 border border-teal-200 px-2 py-0.5 text-[12px] font-semibold text-teal-800">
                            <Camera className="h-3.5 w-3.5" />
                            Proof Photo
                          </span>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/80 text-[13px] font-bold uppercase tracking-wider text-slate-500">
                        <th className="px-6 py-4">ID</th>
                        <th className="px-6 py-4">Title</th>
                        <th className="px-6 py-4 hidden sm:table-cell">Category</th>
                        <th className="px-6 py-4 hidden lg:table-cell">Submitted</th>
                        <th className="px-6 py-4">Priority</th>
                        <th className="px-6 py-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-[16px]">
                      {recentComplaints.map((c) => (
                        <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <Link
                              to={`/student/complaints/${c.id}`}
                              className="font-mono text-[15px] font-semibold text-navy-800 hover:text-teal-700"
                            >
                              {c.id}
                            </Link>
                          </td>
                          <td className="px-6 py-4 max-w-[340px]">
                            <Link
                              to={`/student/complaints/${c.id}`}
                              className="font-medium text-slate-900 hover:text-navy-800 line-clamp-1"
                            >
                              {c.title}
                            </Link>
                            {(c.resolutionProofs || []).length > 0 && (
                              <span className="mt-0.5 inline-flex items-center gap-1 text-[13px] font-semibold text-teal-700">
                                <Camera className="h-3.5 w-3.5" />
                                Resolution proof uploaded
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 hidden sm:table-cell whitespace-nowrap text-[15px] text-slate-600">
                            {c.category}
                          </td>
                          <td className="px-6 py-4 hidden lg:table-cell whitespace-nowrap text-[15px] text-slate-500 tabular-nums">
                            {formatDate(c.createdAt)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <PriorityBadge priority={c.priority} />
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <StatusBadge status={c.status} compact />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
