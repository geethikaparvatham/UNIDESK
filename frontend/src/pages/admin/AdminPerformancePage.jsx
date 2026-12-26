import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Award, Camera, CheckCircle2, RotateCcw } from 'lucide-react';
import { useData } from '../../context/DataContext.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { StatCard } from '../../components/ui/StatCard.jsx';
import { ChartCard } from '../../components/charts/Charts.jsx';
import { Avatar } from '../../components/ui/Avatar.jsx';
import { SectorBadge } from '../../components/ui/Badges.jsx';
import { getManagementPerformance } from '../../utils/complaintUtils.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';

export function AdminPerformancePage() {
  useDocumentTitle('Management Performance');
  const { complaints, managementList } = useData();

  const perf = useMemo(
    () => getManagementPerformance(complaints, managementList),
    [complaints, managementList]
  );

  const totalProofs = perf.reduce((sum, m) => sum + m.proofsSubmitted, 0);
  const totalVerified = perf.reduce((sum, m) => sum + m.verified, 0);
  const totalReopened = perf.reduce((sum, m) => sum + m.reopened, 0);
  const avgApproval = perf.length
    ? Math.round(perf.reduce((sum, m) => sum + m.approvalRate, 0) / perf.length)
    : 0;

  const chartData = perf.map((m) => ({
    name: m.name.replace(/^(Dr\.|Prof\.|Mr\.|Ms\.)\s+/i, '').split(' ')[0],
    Verified: m.verified,
    Awaiting: m.awaiting,
    Reopened: m.reopened,
  }));

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Management Performance Reports"
        subtitle="Track resolution proof quality, Admin approval rates, and reopened return counts per manager."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Active Managers"
          value={managementList.filter((m) => m.status === 'Active').length}
          subtitle={`${managementList.length} total accounts`}
          icon={Award}
          accent="navy"
        />
        <StatCard
          title="Proofs Uploaded"
          value={totalProofs}
          subtitle="Photographic evidence logged"
          icon={Camera}
          accent="indigo"
        />
        <StatCard
          title="Verified Closures"
          value={totalVerified}
          subtitle={`${avgApproval}% avg approval rate`}
          icon={CheckCircle2}
          accent="teal"
        />
        <StatCard
          title="Returned Proofs"
          value={totalReopened}
          subtitle="Reopened for stronger proof"
          icon={RotateCcw}
          accent="rose"
        />
      </div>

      <ChartCard
        title="Manager Outcomes Comparison"
        subtitle="Verified closures vs. awaiting verification and reopened submissions"
      >
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="Verified" fill="#0D9488" radius={[4, 4, 0, 0]} maxBarSize={28} />
              <Bar dataKey="Awaiting" fill="#7C3AED" radius={[4, 4, 0, 0]} maxBarSize={28} />
              <Bar dataKey="Reopened" fill="#EA580C" radius={[4, 4, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      <div className="surface-card overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="font-display text-base font-bold text-slate-900">Individual Scorecard</h3>
        </div>

        {/* Mobile cards */}
        <div className="divide-y divide-slate-100 md:hidden">
          {perf.map((m) => (
            <div key={m.id} className="p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Avatar name={m.name} color={m.avatarColor} size="sm" />
                  <div>
                    <p className="font-bold text-sm text-slate-900">{m.name}</p>
                    <p className="text-[11px] text-slate-500">{m.designation}</p>
                  </div>
                </div>
              </div>
              <SectorBadge sector={m.specialty || 'Academic'} />
              <div className="grid grid-cols-4 gap-2 text-center rounded-lg bg-slate-50 p-2 text-xs">
                <div>
                  <p className="font-bold text-slate-900 tabular-nums">{m.totalHandled}</p>
                  <p className="text-[10px] text-slate-500">Handled</p>
                </div>
                <div>
                  <p className="font-bold text-teal-700 tabular-nums">{m.verified}</p>
                  <p className="text-[10px] text-slate-500">Verified</p>
                </div>
                <div>
                  <p className="font-bold text-violet-700 tabular-nums">{m.awaiting}</p>
                  <p className="text-[10px] text-slate-500">Pending</p>
                </div>
                <div>
                  <p className="font-bold text-orange-700 tabular-nums">{m.reopened}</p>
                  <p className="text-[10px] text-slate-500">Reopened</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-500">Approval Rate</span>
                <div className="h-2 flex-1 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full rounded-full bg-teal-600" style={{ width: `${m.approvalRate}%` }} />
                </div>
                <span className="font-bold text-slate-800 tabular-nums">{m.approvalRate}%</span>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3">Management Member</th>
                <th className="px-5 py-3">Sector</th>
                <th className="px-5 py-3">Handled</th>
                <th className="px-5 py-3">Proofs</th>
                <th className="px-5 py-3">Verified</th>
                <th className="px-5 py-3">Awaiting</th>
                <th className="px-5 py-3">Reopened</th>
                <th className="px-5 py-3 min-w-[180px]">Proof Approval Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {perf.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/80">
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <Avatar name={m.name} color={m.avatarColor} size="sm" />
                      <div>
                        <p className="font-semibold text-slate-900">{m.name}</p>
                        <p className="text-xs text-slate-500">{m.designation}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <SectorBadge sector={m.specialty || 'Academic'} />
                  </td>
                  <td className="px-5 py-3.5 tabular-nums font-semibold text-slate-800">{m.totalHandled}</td>
                  <td className="px-5 py-3.5 tabular-nums text-slate-600">{m.proofsSubmitted}</td>
                  <td className="px-5 py-3.5 tabular-nums font-bold text-teal-700">{m.verified}</td>
                  <td className="px-5 py-3.5 tabular-nums font-medium text-violet-700">{m.awaiting}</td>
                  <td className="px-5 py-3.5 tabular-nums font-medium text-orange-700">{m.reopened}</td>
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
    </div>
  );
}
