import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  Inbox,
  Clock,
  ShieldAlert,
  CheckCircle2,
  RotateCcw,
  TrendingUp,
  Timer,
  ArrowRight,
  Download,
  ShieldCheck,
  ZoomIn,
} from 'lucide-react';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { StatCard } from '../../components/ui/StatCard.jsx';
import {
  ChartCard,
  SectorBarChart,
  MonthlyTrendChart,
  StatusPieChart,
  DepartmentBarChart,
} from '../../components/charts/Charts.jsx';
import { Avatar } from '../../components/ui/Avatar.jsx';
import { SectorBadge, PriorityBadge } from '../../components/ui/Badges.jsx';
import { AdminVerificationModal } from '../../components/complaints/AdminVerificationModal.jsx';
import { ImageLightbox } from '../../components/ui/ImageLightbox.jsx';
import { StatGridSkeleton, ChartSkeleton } from '../../components/ui/Skeleton.jsx';
import { useSimulatedLoad } from '../../hooks/useSimulatedLoad.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import {
  computeComplaintStats,
  getSectorComparison,
  getSectorMonthlySeries,
  getStatusDistribution,
  getDepartmentDistribution,
  getManagementPerformance,
  getLatestProof,
} from '../../utils/complaintUtils.js';
import { exportComplaintsToCsv } from '../../utils/csvExport.js';
import { formatDateTime } from '../../utils/formatters.js';

export function AdminDashboard() {
  useDocumentTitle('Admin Monitoring Dashboard');
  const { complaints, awaitingVerificationList, managementList, settings } = useData();
  const { toast } = useToast();
  const navigate = useNavigate();
  const loading = useSimulatedLoad(220);

  const [verifyTarget, setVerifyTarget] = useState(null);
  const [lightbox, setLightbox] = useState(null);

  const stats = useMemo(() => computeComplaintStats(complaints), [complaints]);
  const sectorData = useMemo(() => getSectorComparison(complaints), [complaints]);
  const monthlyData = useMemo(() => getSectorMonthlySeries(complaints), [complaints]);
  const statusData = useMemo(() => getStatusDistribution(complaints), [complaints]);
  const deptData = useMemo(() => getDepartmentDistribution(complaints), [complaints]);
  const performance = useMemo(
    () => getManagementPerformance(complaints, managementList),
    [complaints, managementList]
  );

  const handleExport = () => {
    exportComplaintsToCsv(complaints, 'unidesk-admin-monitoring-report.csv');
    toast.success('Report exported', `${complaints.length} records downloaded as CSV.`);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Admin Monitoring Dashboard"
        subtitle={`${settings.universityName} · Monitor all student complaints, management resolutions, and proof verification.`}
        actions={
          <>
            <button type="button" onClick={handleExport} className="btn-secondary">
              <Download className="h-4 w-4" />
              Export CSV
            </button>
            <Link to="/admin/verification" className="btn-primary">
              <ShieldCheck className="h-4 w-4" />
              Verify Proofs ({awaitingVerificationList.length})
            </Link>
          </>
        }
      />

      {!loading && awaitingVerificationList.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-violet-200 bg-violet-50/90 px-4 py-3.5 text-sm text-violet-900">
          <div className="flex items-start sm:items-center gap-2.5">
            <ShieldAlert className="h-5 w-5 text-violet-600 shrink-0 mt-0.5 sm:mt-0" />
            <span>
              <strong>{awaitingVerificationList.length} resolution proof</strong>{' '}
              {awaitingVerificationList.length === 1 ? 'submission awaits' : 'submissions await'}{' '}
              your inspection before closure.
            </span>
          </div>
          <Link
            to="/admin/verification"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-violet-700 shrink-0"
          >
            Open Verification Queue
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {loading ? (
        <>
          <StatGridSkeleton count={4} />
          <StatGridSkeleton count={4} />
          <div className="grid gap-5 lg:grid-cols-2">
            <ChartSkeleton />
            <ChartSkeleton />
          </div>
        </>
      ) : (
        <>
          {/* 8 Required Admin Monitoring KPIs */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Student Complaints"
              value={stats.total}
              subtitle={`${stats.academic} Academic · ${stats.nonAcademic} Campus`}
              icon={FileText}
              accent="navy"
              onClick={() => navigate('/admin/complaints')}
            />
            <StatCard
              title="Received by Mgmt"
              value={stats.total}
              subtitle={`${stats.inProgress} actively in progress`}
              icon={Inbox}
              accent="sky"
              onClick={() => navigate('/admin/complaints')}
            />
            <StatCard
              title="Pending Review"
              value={stats.pending}
              subtitle="Submitted, review & assigned"
              icon={Clock}
              accent="amber"
              onClick={() => navigate('/admin/complaints?filter=pending')}
            />
            <StatCard
              title="Awaiting Verification"
              value={stats.awaitingVerification}
              subtitle="Proof uploaded by Management"
              icon={ShieldAlert}
              accent="indigo"
              onClick={() => navigate('/admin/verification')}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Verified & Closed"
              value={stats.verified}
              subtitle="Approved with proof photo"
              icon={CheckCircle2}
              accent="teal"
              onClick={() => navigate('/admin/complaints?filter=resolved')}
            />
            <StatCard
              title="Reopened"
              value={stats.reopened}
              subtitle="Returned for better proof"
              icon={RotateCcw}
              accent="rose"
              onClick={() => navigate('/admin/complaints?filter=reopened')}
            />
            <StatCard
              title="Resolution Rate"
              value={`${stats.resolutionRate}%`}
              subtitle={`${stats.resolved} resolved / awaiting`}
              icon={TrendingUp}
              accent="navy"
              trend={`${stats.verificationRate}% verified`}
            />
            <StatCard
              title="Avg. Resolution Time"
              value={`${stats.avgResolutionDays || 0} days`}
              subtitle={`Target SLA: ${settings.slaStandardDays} days`}
              icon={Timer}
              accent="sky"
            />
          </div>

          {/* Live Resolution Proof Verification Preview */}
          <div className="surface-card overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
              <div>
                <h3 className="font-display text-[21px] sm:text-[23px] font-bold text-slate-900">
                  Resolution Proof Verification Queue
                </h3>
                <p className="text-[15px] text-slate-500 mt-0.5">
                  Preview proof photos uploaded by Management and verify or reopen
                </p>
              </div>
              <Link
                to="/admin/verification"
                className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 hover:text-violet-800"
              >
                View full queue ({awaitingVerificationList.length})
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {awaitingVerificationList.length === 0 ? (
              <div className="px-6 py-10 text-center text-sm text-slate-500">
                All resolution proofs have been reviewed. Great job!
              </div>
            ) : (
              <div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
                {awaitingVerificationList.slice(0, 3).map((item) => {
                  const proof = getLatestProof(item);
                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200 overflow-hidden bg-white flex flex-col"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          proof &&
                          setLightbox({
                            url: proof.imageUrl,
                            title: `${item.id} · Proof Photo`,
                            subtitle: proof.uploadedByName,
                          })
                        }
                        className="relative h-40 w-full bg-navy-950/5 overflow-hidden group"
                      >
                        {proof?.imageUrl ? (
                          <img
                            src={proof.imageUrl}
                            alt={item.title}
                            className="h-full w-full object-cover transition-transform group-hover:scale-[1.03]"
                          />
                        ) : (
                          <span className="text-xs text-slate-400">No photo</span>
                        )}
                        <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-md bg-navy-900/80 px-2 py-1 text-[10px] font-semibold text-white">
                          <ZoomIn className="h-3 w-3" />
                          Inspect
                        </span>
                      </button>

                      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-[11px] font-bold text-navy-800">
                              {item.id}
                            </span>
                            <SectorBadge sector={item.sector} />
                            <PriorityBadge priority={item.priority} />
                          </div>
                          <Link
                            to={`/admin/complaints/${item.id}`}
                            className="font-display text-sm font-bold text-slate-900 line-clamp-1 hover:text-navy-800"
                          >
                            {item.title}
                          </Link>
                          <p className="text-xs text-slate-500 line-clamp-2">{proof?.remarks}</p>
                          <p className="text-[11px] text-slate-400">
                            By {proof?.uploadedByName} · {formatDateTime(proof?.uploadedAt)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => setVerifyTarget(item)}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-700"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Verify or Reopen
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 4 Analytics Charts */}
          <div className="grid gap-5 lg:grid-cols-2">
            <ChartCard
              title="Monthly Trends & Verified Closures"
              subtitle="Academic, Non-Academic, and Admin-verified volume"
            >
              <MonthlyTrendChart data={monthlyData} />
            </ChartCard>
            <ChartCard
              title="Academic vs. Non-Academic"
              subtitle="Pipeline status across sectors"
            >
              <SectorBarChart data={sectorData} />
            </ChartCard>
            <ChartCard
              title="Status Distribution"
              subtitle="All 8 workflow stages live snapshot"
            >
              <StatusPieChart data={statusData} />
            </ChartCard>
            <ChartCard
              title="Department-Wise Analytics"
              subtitle="Stacked complaint volume across university offices"
            >
              <DepartmentBarChart data={deptData} />
            </ChartCard>
          </div>

          {/* Management Performance Snapshot */}
          <div className="surface-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h3 className="font-display text-[21px] sm:text-[23px] font-bold text-slate-900">
                  Management Resolution Performance
                </h3>
                <p className="text-[15px] text-slate-500 mt-0.5">
                  Proof submission quality and Admin verification approval rates
                </p>
              </div>
              <Link
                to="/admin/performance"
                className="inline-flex items-center gap-1 text-xs font-semibold text-navy-800 hover:text-teal-700"
              >
                Full report
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/80 text-[13px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3">Manager</th>
                    <th className="px-5 py-3">Sector</th>
                    <th className="px-5 py-3">Verified</th>
                    <th className="px-5 py-3">Awaiting</th>
                    <th className="px-5 py-3">Reopened</th>
                    <th className="px-5 py-3 min-w-[160px]">Approval Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[16px]">
                  {performance.slice(0, 5).map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50/80">
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={m.name} color={m.avatarColor} size="sm" />
                          <div>
                            <p className="font-semibold text-slate-900 text-[16px]">{m.name}</p>
                            <p className="text-[13px] text-slate-500">{m.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <SectorBadge sector={m.specialty || 'Academic'} />
                      </td>
                      <td className="px-5 py-3.5 font-bold text-teal-700 tabular-nums">
                        {m.verified}
                      </td>
                      <td className="px-5 py-3.5 font-medium text-violet-700 tabular-nums">
                        {m.awaiting}
                      </td>
                      <td className="px-5 py-3.5 font-medium text-orange-700 tabular-nums">
                        {m.reopened}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="h-2 flex-1 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-teal-600"
                              style={{ width: `${m.approvalRate}%` }}
                            />
                          </div>
                          <span className="w-10 text-right text-xs font-bold text-slate-700 tabular-nums">
                            {m.approvalRate}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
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
