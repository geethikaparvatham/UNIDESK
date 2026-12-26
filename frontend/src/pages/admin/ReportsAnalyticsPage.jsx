import React, { useMemo, useState } from 'react';
import { Download, Printer, TrendingUp, Timer, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { StatCard } from '../../components/ui/StatCard.jsx';
import {
  ChartCard,
  MonthlyTrendChart,
  DepartmentBarChart,
  PriorityDistributionChart,
  SectorBarChart,
} from '../../components/charts/Charts.jsx';
import {
  computeComplaintStats,
  getDepartmentDistribution,
  getPriorityDistribution,
  getSectorComparison,
  getSectorMonthlySeries,
  isResolvedOrVerified,
  isVerifiedStatus,
} from '../../utils/complaintUtils.js';
import { DEPARTMENTS, STATUS } from '../../data/constants.js';
import { exportComplaintsToCsv } from '../../utils/csvExport.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';

export function ReportsAnalyticsPage() {
  useDocumentTitle('Reports & Analytics');
  const { complaints, settings } = useData();
  const { toast } = useToast();

  const [sectorFilter, setSectorFilter] = useState('All');

  const scoped = useMemo(() => {
    if (sectorFilter === 'All') return complaints;
    return complaints.filter((c) => c.sector === sectorFilter);
  }, [complaints, sectorFilter]);

  const stats = useMemo(() => computeComplaintStats(scoped), [scoped]);
  const monthlyData = useMemo(() => getSectorMonthlySeries(scoped), [scoped]);
  const deptData = useMemo(() => getDepartmentDistribution(scoped), [scoped]);
  const priorityData = useMemo(() => getPriorityDistribution(scoped), [scoped]);
  const sectorData = useMemo(() => getSectorComparison(complaints), [complaints]);

  const deptScorecard = useMemo(() => {
    return DEPARTMENTS.map((dept) => {
      const rows = scoped.filter((c) => c.department === dept);
      const verified = rows.filter((c) => isVerifiedStatus(c.status)).length;
      const critical = rows.filter((c) => c.priority === 'Critical').length;
      const open = rows.filter(
        (c) => !isResolvedOrVerified(c.status) && c.status !== STATUS.REJECTED
      ).length;
      return {
        department: dept,
        total: rows.length,
        open,
        resolved: verified,
        critical,
        rate: rows.length ? Math.round((verified / rows.length) * 100) : 0,
      };
    })
      .filter((d) => d.total > 0)
      .sort((a, b) => b.total - a.total);
  }, [scoped]);

  const criticalOpen = scoped.filter(
    (c) =>
      c.priority === 'Critical' &&
      !isResolvedOrVerified(c.status) &&
      c.status !== STATUS.REJECTED
  ).length;

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Reports & Analytics"
        subtitle="Institutional performance indicators, departmental resolution rates, and exportable compliance reports."
        actions={
          <div className="flex flex-wrap items-center gap-2 no-print">
            <select
              value={sectorFilter}
              onChange={(e) => setSectorFilter(e.target.value)}
              className="input-field py-2 text-xs w-40"
              aria-label="Filter report sector"
            >
              <option value="All">All Sectors</option>
              <option value="Academic">Academic Only</option>
              <option value="Non-Academic">Non-Academic Only</option>
            </select>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-secondary py-2 text-xs"
            >
              <Printer className="h-3.5 w-3.5" />
              Print Report
            </button>
            <button
              type="button"
              onClick={() => {
                exportComplaintsToCsv(scoped, `unidesk-analytics-${sectorFilter.toLowerCase()}.csv`);
                toast.success('CSV exported', `${scoped.length} rows exported for analysis.`);
              }}
              className="btn-primary py-2 text-xs"
            >
              <Download className="h-3.5 w-3.5" />
              Download CSV
            </button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Resolution Rate"
          value={`${stats.resolutionRate}%`}
          subtitle={`${stats.resolved} of ${stats.total} resolved`}
          icon={TrendingUp}
          accent="teal"
        />
        <StatCard
          title="Avg. Turnaround"
          value={`${stats.avgResolutionDays || 0} days`}
          subtitle={`SLA benchmark: ${settings.slaStandardDays} days`}
          icon={Timer}
          accent="navy"
        />
        <StatCard
          title="Resolved Volume"
          value={stats.resolved}
          subtitle="Verified closures"
          icon={CheckCircle2}
          accent="indigo"
        />
        <StatCard
          title="Open Critical"
          value={criticalOpen}
          subtitle="High-urgency escalations"
          icon={AlertTriangle}
          accent="rose"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <ChartCard
          title="Monthly Resolution Trends"
          subtitle="Six-month volume trajectory vs. resolved outcomes"
        >
          <MonthlyTrendChart data={monthlyData} />
        </ChartCard>

        <ChartCard
          title="Sector Comparison"
          subtitle="Academic vs. Non-Academic status breakdown"
        >
          <SectorBarChart data={sectorData} />
        </ChartCard>

        <ChartCard
          title="Department Volume Breakdown"
          subtitle="Tickets distributed across university offices"
        >
          <DepartmentBarChart data={deptData} />
        </ChartCard>

        <ChartCard
          title="Priority Severity Mix"
          subtitle="Count of complaints by assigned urgency level"
        >
          <PriorityDistributionChart data={priorityData} />
        </ChartCard>
      </div>

      {/* Department Scorecard Table */}
      <div className="surface-card overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="font-display text-base font-bold text-slate-900">
            Department Resolution Scorecard
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Performance benchmark per department for {sectorFilter === 'All' ? 'all sectors' : `${sectorFilter} sector`}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3">Department</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3">Open</th>
                <th className="px-5 py-3">Resolved</th>
                <th className="px-5 py-3">Critical</th>
                <th className="px-5 py-3 min-w-[200px]">Resolution Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {deptScorecard.map((row) => (
                <tr key={row.department} className="hover:bg-slate-50/80">
                  <td className="px-5 py-3.5 font-semibold text-slate-900">{row.department}</td>
                  <td className="px-5 py-3.5 tabular-nums font-medium text-slate-700">{row.total}</td>
                  <td className="px-5 py-3.5 tabular-nums text-amber-700 font-medium">{row.open}</td>
                  <td className="px-5 py-3.5 tabular-nums text-teal-700 font-semibold">{row.resolved}</td>
                  <td className="px-5 py-3.5 tabular-nums text-rose-600 font-medium">{row.critical}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="h-2 flex-1 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-teal-600 transition-all"
                          style={{ width: `${row.rate}%` }}
                        />
                      </div>
                      <span className="w-10 text-right text-xs font-bold text-slate-700 tabular-nums">
                        {row.rate}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
