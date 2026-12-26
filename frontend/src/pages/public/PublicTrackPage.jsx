import React, { useMemo } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { TrackingLookup } from '../../components/complaints/TrackingLookup.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';

export function PublicTrackPage() {
  useDocumentTitle('Track Complaint');
  const [searchParams] = useSearchParams();
  const { currentUser } = useAuth();
  const { complaints } = useData();
  const initialId = searchParams.get('id') || '';

  const sampleIds = useMemo(
    () => complaints.slice(0, 4).map((c) => c.id),
    [complaints]
  );

  // Logged-in students go straight to their Student Portal tracking screen
  if (currentUser?.role === 'student') {
    const target = initialId
      ? `/student/track?id=${encodeURIComponent(initialId)}`
      : '/student/track';
    return <Navigate to={target} replace />;
  }

  const detailBasePath =
    currentUser?.role === 'admin' ? '/admin/complaints' : '/management/complaints';

  return (
    <div className="w-full bg-slate-50/70 min-h-[calc(100vh-16rem)] py-12 sm:py-16">
      <div className="portal-container">
        <div className="max-w-[1440px] mx-auto">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-navy-900 mb-6"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to UniDesk Home
          </Link>

          <div className="mb-8">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 border border-teal-200/70 px-3 py-1 text-xs font-semibold text-teal-800 mb-3">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified Status Lookup
            </div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-navy-900 leading-tight">
              Track Your Complaint
            </h1>
            <p className="mt-2.5 text-base sm:text-[17px] text-slate-600 max-w-2xl leading-relaxed">
              Enter a UniDesk Complaint ID to check real-time resolution progress, assigned
              management updates, resolution proof photos, and official timestamped remarks.
            </p>
          </div>

          <TrackingLookup
            isPublic={false}
            initialId={initialId}
            sampleIds={sampleIds}
            detailBasePath={detailBasePath}
          />
        </div>
      </div>
    </div>
  );
}
