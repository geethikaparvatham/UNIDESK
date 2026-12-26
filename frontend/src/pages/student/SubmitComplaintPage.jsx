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
        subtitle="Provide accurate details and optionally choose one concerned faculty member / sir. Your identity stays completely anonymous."
      />

      <div className="surface-card p-6 sm:p-9 max-w-4xl mx-auto">
        <ComplaintForm />
      </div>
    </div>
  );
}
