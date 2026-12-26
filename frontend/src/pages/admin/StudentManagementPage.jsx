import React, { useMemo } from 'react';
import { ShieldCheck, FileText, BookOpen, Building2, CheckCircle2 } from 'lucide-react';
import { useData } from '../../context/DataContext.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { StatCard } from '../../components/ui/StatCard.jsx';
import { ComplaintTable } from '../../components/complaints/ComplaintTable.jsx';
import { computeComplaintStats } from '../../utils/complaintUtils.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';

export function StudentManagementPage() {
  useDocumentTitle('Student Submissions (Anonymous)');
  const { complaints } = useData();

  const stats = useMemo(() => computeComplaintStats(complaints), [complaints]);

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Student Submissions"
        subtitle="Complaints received from the student side. All student personal details are strictly hidden."
      />

      {/* Anonymity Guarantee Banner */}
      <div className="flex items-start gap-3.5 rounded-2xl border border-[#C7D2FE] bg-gradient-to-r from-[#EEF2FF] via-[#F5F7FF] to-[#F5F3FF] px-5 py-4 text-[16px] text-[#1E293B]">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-[#C7D2FE] text-[#2563EB] shadow-sm">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div>
          <p className="font-bold text-[#111827]">Student Identity Protected</p>
          <p className="text-[15px] text-[#475569] mt-0.5 leading-relaxed">
            You can view complaints received from students, including sector, category, status, and
            timestamps. Student names, Registration IDs, emails, phone numbers, and personal profiles
            are completely hidden.
          </p>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="From Students"
          value={stats.total}
          subtitle="Anonymous submissions"
          icon={FileText}
          accent="navy"
        />
        <StatCard
          title="Academic Sector"
          value={stats.academic}
          subtitle="Course, exam & lab issues"
          icon={BookOpen}
          accent="indigo"
        />
        <StatCard
          title="Non-Academic"
          value={stats.nonAcademic}
          subtitle="Hostel & campus facilities"
          icon={Building2}
          accent="amber"
        />
        <StatCard
          title="Resolved & Closed"
          value={stats.verified}
          subtitle="Completed resolutions"
          icon={CheckCircle2}
          accent="teal"
        />
      </div>

      {/* Anonymous Complaints Received From Students */}
      <ComplaintTable
        complaints={complaints}
        detailBasePath="/admin/complaints"
        showStudentColumn={false}
        showSectorFilter
        showDepartmentFilter
        showAssignedColumn
        allowExport={false}
        defaultPageSize={10}
        emptyTitle="No student complaints received yet"
        emptyDescription="Complaints submitted from the student side will appear here anonymously without any student identity details."
      />
    </div>
  );
}
