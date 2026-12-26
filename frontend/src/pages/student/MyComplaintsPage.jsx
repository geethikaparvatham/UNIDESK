import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';
import { useData } from '../../context/DataContext.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { ComplaintTable } from '../../components/complaints/ComplaintTable.jsx';
import { TableSkeleton } from '../../components/ui/Skeleton.jsx';
import { useSimulatedLoad } from '../../hooks/useSimulatedLoad.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { FILTER_LABELS, filterComplaintsByKey } from '../../utils/complaintUtils.js';

export function MyComplaintsPage() {
  const { complaints } = useData();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeFilter = searchParams.get('filter') || '';
  const filterLabel = FILTER_LABELS[activeFilter] || '';
  const loading = useSimulatedLoad(180);

  const displayTitle = filterLabel ? `${filterLabel} Complaints` : 'My Complaints';
  useDocumentTitle(displayTitle);

  // Backend GET /api/complaints/mine already filters strictly to this student's complaints
  const myComplaints = useMemo(
    () => filterComplaintsByKey(complaints, activeFilter),
    [complaints, activeFilter]
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={displayTitle}
        subtitle={
          filterLabel
            ? `Showing only "${filterLabel}" complaints (${myComplaints.length} matching).`
            : `Viewing all ${myComplaints.length} complaints submitted under your student account.`
        }
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            {filterLabel && (
              <button
                type="button"
                onClick={() => setSearchParams({})}
                className="btn-secondary"
              >
                Show All Complaints
              </button>
            )}
            <Link to="/student/submit" className="btn-primary">
              <PlusCircle className="h-4 w-4" />
              New Complaint
            </Link>
          </div>
        }
      />

      {loading ? (
        <TableSkeleton rows={6} />
      ) : (
        <ComplaintTable
          complaints={myComplaints}
          detailBasePath="/student/complaints"
          showSectorFilter
          allowExport
          exportFilename="my-unidesk-complaints.csv"
          emptyTitle={
            filterLabel
              ? `No "${filterLabel}" complaints`
              : "You haven't submitted any complaints yet"
          }
          emptyDescription={
            filterLabel
              ? 'There are currently no complaints matching this status.'
              : 'Once you submit an academic or non-academic complaint, you can search, filter, and track it here.'
          }
          emptyAction={
            <Link to="/student/submit" className="btn-primary">
              <PlusCircle className="h-4 w-4" />
              Submit First Complaint
            </Link>
          }
        />
      )}
    </div>
  );
}
