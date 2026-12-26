import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useData } from '../../context/DataContext.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { ComplaintTable } from '../../components/complaints/ComplaintTable.jsx';
import { UpdateStatusModal } from '../../components/complaints/ComplaintModals.jsx';
import { ResolutionProofModal } from '../../components/complaints/ResolutionProofModal.jsx';
import { TableSkeleton } from '../../components/ui/Skeleton.jsx';
import { useSimulatedLoad } from '../../hooks/useSimulatedLoad.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { STATUS } from '../../data/constants.js';
import { FILTER_LABELS, filterComplaintsByKey } from '../../utils/complaintUtils.js';

export function ManagementComplaintsPage({ mode = 'all' }) {
  const { complaints } = useData();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeFilter = searchParams.get('filter') || '';
  const filterLabel = FILTER_LABELS[activeFilter] || '';
  const loading = useSimulatedLoad(180);

  const [statusTarget, setStatusTarget] = useState(null);
  const [proofTarget, setProofTarget] = useState(null);

  const meta = {
    all: {
      title: 'All Anonymous Complaints',
      subtitle: 'Live anonymous complaints submitted across the university. Submitter identity is kept confidential.',
      file: 'faculty-all-complaints.csv',
    },
    Academic: {
      title: 'Academic Sector Complaints',
      subtitle: 'Anonymous academic complaints submitted across the university.',
      file: 'faculty-academic-complaints.csv',
    },
    'Non-Academic': {
      title: 'Non-Academic Sector Complaints',
      subtitle: 'Anonymous campus & facility complaints submitted across the university.',
      file: 'faculty-non-academic-complaints.csv',
    },
    history: {
      title: 'Resolution History',
      subtitle: 'Complaints you have worked on or resolved directly.',
      file: 'faculty-resolution-history.csv',
    },
  }[mode] || { title: 'All Complaints', subtitle: '', file: 'faculty-complaints.csv' };

  const displayTitle = filterLabel ? `${filterLabel} Complaints` : meta.title;
  useDocumentTitle(displayTitle);

  const filtered = useMemo(() => {
    let base = complaints;
    if (mode === 'Academic') base = complaints.filter((c) => c.sector === 'Academic');
    else if (mode === 'Non-Academic') base = complaints.filter((c) => c.sector === 'Non-Academic');
    else if (mode === 'history') {
      base = complaints.filter(
        (c) =>
          (c.resolutionProofs || []).length > 0 ||
          c.status === 'Resolved' ||
          c.status === STATUS.RESOLVED_AWAITING ||
          c.status === STATUS.VERIFIED_CLOSED ||
          c.status === STATUS.REOPENED
      );
    }
    return filterComplaintsByKey(base, activeFilter);
  }, [complaints, mode, activeFilter]);

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={displayTitle}
        subtitle={
          filterLabel
            ? `Showing only "${filterLabel}" complaints (${filtered.length} matching).`
            : `${meta.subtitle} (${filtered.length} records)`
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
        <TableSkeleton rows={6} />
      ) : (
        <ComplaintTable
          complaints={filtered}
          detailBasePath="/management/complaints"
          showStudentColumn={false}
          showSectorFilter={mode === 'all' || mode === 'history'}
          showDepartmentFilter
          showAssignedColumn={false}
          allowExport
          exportFilename={meta.file}
          defaultPageSize={10}
          onQuickStatus={(c) => setStatusTarget(c)}
          onQuickResolveProof={(c) => setProofTarget(c)}
          emptyTitle={filterLabel ? `No "${filterLabel}" complaints` : 'No complaints in this view'}
          emptyDescription={
            filterLabel
              ? 'There are currently no complaints matching this status.'
              : 'Complaints submitted across the university will appear here anonymously.'
          }
        />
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
    </div>
  );
}
