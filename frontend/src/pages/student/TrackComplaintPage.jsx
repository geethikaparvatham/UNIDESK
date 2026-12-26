import React, { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { TrackingLookup } from '../../components/complaints/TrackingLookup.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';

export function TrackComplaintPage() {
  useDocumentTitle('Track Complaint');
  const [searchParams] = useSearchParams();
  const { currentUser } = useAuth();
  const { complaints } = useData();

  const initialId = searchParams.get('id') || '';

  const sampleIds = useMemo(
    () => complaints.slice(0, 4).map((c) => c.id),
    [complaints]
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Track Complaint"
        subtitle="Enter a Complaint ID to view real-time status milestones, assigned coordinator notes, and full resolution timeline."
      />

      <TrackingLookup
        isPublic={false}
        initialId={initialId}
        sampleIds={sampleIds}
        detailBasePath="/student/complaints"
      />
    </div>
  );
}
