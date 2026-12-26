import React from 'react';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { ComplaintForm } from '../../components/complaints/ComplaintForm.jsx';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';

export function SubmitComplaintPage() {
  useDocumentTitle('Submit Complaint');

  return (
    <div className="space-y-7 animate-fade-in">
      <PageHeader
        title="Submit a New Complaint"
        subtitle="Fill in the details below to submit your complaint. You may optionally select a concerned faculty or staff member, and your identity will remain completely anonymous."
      />

      <div className="surface-card p-6 sm:p-9 max-w-4xl mx-auto">
        <ComplaintForm />
      </div>
    </div>
  );
}
