import React from 'react';
import { ShieldCheck, Clock, Paperclip } from 'lucide-react';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { ComplaintForm } from '../../components/complaints/ComplaintForm.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';

export function SubmitComplaintPage() {
  useDocumentTitle('Submit Complaint');
  const { settings } = useData();

  return (
    <div className="space-y-7 animate-fade-in">
      <PageHeader
        title="Submit a New Complaint"
        subtitle="Provide accurate details and select one concerned faculty member / sir. Your identity stays completely anonymous."
      />

      <div className="grid gap-7 xl:grid-cols-[1fr_380px]">
        <div className="surface-card p-6 sm:p-9">
          <ComplaintForm />
        </div>

        <aside className="space-y-5">
          <div className="surface-card p-6 sm:p-7 space-y-5">
            <h3 className="font-display text-[22px] font-extrabold text-[#111827]">
              Submission Guidelines
            </h3>
            <div className="space-y-5 text-[16px] text-[#475569]">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#2563EB]">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-bold text-[17px] text-[#111827]">Direct Faculty Review</p>
                  <p className="mt-1 leading-relaxed">
                    Sent directly to the single faculty member you select—no admin escalation required.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5]">
                  <Paperclip className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-bold text-[17px] text-[#111827]">Include Clear Evidence</p>
                  <p className="mt-1 leading-relaxed">
                    Attaching evaluated answer rubrics, fee receipts, or facility photos helps resolve issues faster.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F3FF] text-[#7C3AED]">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-bold text-[17px] text-[#111827]">100% Anonymous</p>
                  <p className="mt-1 leading-relaxed">
                    Your name, Registration ID, and email are never revealed to the faculty member receiving your message.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#C7D2FE] bg-gradient-to-br from-[#EEF2FF] to-[#F5F3FF] p-6 sm:p-7 shadow-sm">
            <p className="font-display text-[20px] font-extrabold text-[#111827]">
              Need Immediate Help?
            </p>
            <p className="mt-2 text-[16px] text-[#334155] leading-relaxed">
              For urgent campus safety or emergency medical concerns, contact the{' '}
              <strong className="text-[#1D4ED8]">Complaint Helpdesk</strong> directly at{' '}
              <strong className="text-[#111827]">{settings.supportPhone}</strong>.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
