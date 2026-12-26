import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useData } from '../../context/DataContext.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { ComplaintTable } from '../../components/complaints/ComplaintTable.jsx';
import {
  AssignStaffModal,
  UpdateStatusModal,
} from '../../components/complaints/ComplaintModals.jsx';
import { ResolutionProofModal } from '../../components/complaints/ResolutionProofModal.jsx';
import { AdminVerificationModal } from '../../components/complaints/AdminVerificationModal.jsx';
import { TableSkeleton } from '../../components/ui/Skeleton.jsx';
import { useSimulatedLoad } from '../../hooks/useSimulatedLoad.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { FILTER_LABELS, filterComplaintsByKey } from '../../utils/complaintUtils.js';

export function AdminComplaintsPage({ sector = 'All' }) {
  const { complaints } = useData();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeFilter = searchParams.get('filter') || '';
  const filterLabel = FILTER_LABELS[activeFilter] || '';
  const loading = useSimulatedLoad(180);

  const [assignTarget, setAssignTarget] = useState(null);
  const [statusTarget, setStatusTarget] = useState(null);
  const [proofTarget, setProofTarget] = useState(null);
  const [verifyTarget, setVerifyTarget] = useState(null);

  const meta = {
    All: {
      title: 'All Student Complaints',
      subtitle: 'Monitor, assign, update, and verify every complaint across the university.',
      file: 'unidesk-all-complaints.csv',
    },
    Academic: {
      title: 'Academic Complaints',
      subtitle: 'Faculty, examinations, internal marks, timetable, courses, and lab facilities.',
      file: 'unidesk-academic-complaints.csv',
    },
    'Non-Academic': {
      title: 'Non-Academic Complaints',
      subtitle: 'Hostel, transport, library, canteen, sanitation, and campus infrastructure.',
      file: 'unidesk-non-academic-complaints.csv',
    },
  }[sector] || { title: 'All Complaints', subtitle: '', file: 'unidesk-complaints.csv' };

  const displayTitle = filterLabel ? `${filterLabel} Complaints` : meta.title;
  useDocumentTitle(displayTitle);

  const filtered = useMemo(() => {
    const bySector = sector === 'All' ? complaints : complaints.filter((c) => c.sector === sector);
    return filterComplaintsByKey(bySector, activeFilter);
  }, [complaints, sector, activeFilter]);

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={displayTitle}
        subtitle={
          filterLabel
            ? `Showing only "${filterLabel}" complaints (${filtered.length} matching).`
            : `${meta.subtitle} (${filtered.length} total)`
        }
        actions={
          filterLabel ? (
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className="btn-secondary"
            >
              Show All Complaints
            </button>
          ) : null
        }
      />

      {loading ? (
        <TableSkeleton rows={8} />
      ) : (
        <ComplaintTable
          complaints={filtered}
          detailBasePath="/admin/complaints"
          showSectorFilter={sector === 'All'}
          showDepartmentFilter
          showStudentColumn={false}
          showAssignedColumn
          allowExport
          exportFilename={meta.file}
          defaultPageSize={10}
          onQuickAssign={(c) => setAssignTarget(c)}
          onQuickStatus={(c) => setStatusTarget(c)}
          onQuickVerify={(c) => setVerifyTarget(c)}
          emptyTitle={filterLabel ? `No "${filterLabel}" complaints` : 'No complaints found'}
          emptyDescription={
            filterLabel
              ? 'There are currently no complaints matching this status.'
              : 'Try adjusting your search query or clearing active filters.'
          }
        />
      )}

      <AssignStaffModal
        open={Boolean(assignTarget)}
        onClose={() => setAssignTarget(null)}
        complaint={assignTarget}
      />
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
      <AdminVerificationModal
        open={Boolean(verifyTarget)}
        onClose={() => setVerifyTarget(null)}
        complaint={verifyTarget}
      />
    </div>
  );
}
