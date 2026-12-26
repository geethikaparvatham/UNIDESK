import React, { useEffect, useState } from 'react';
import { Save, RotateCcw, ShieldCheck, Building2, Sliders } from 'lucide-react';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { ConfirmDialog } from '../../components/ui/Modal.jsx';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';

function ToggleRow({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-slate-900">{label}</p>
        <p className="text-xs text-slate-500 mt-0.5">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-teal-600/30 ${
          checked ? 'bg-teal-600' : 'bg-slate-200'
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

export function AdminSettingsPage() {
  useDocumentTitle('System Settings');
  const { settings, updateSettings, resetDemoData } = useData();
  const { toast } = useToast();

  const [form, setForm] = useState(settings);
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await updateSettings({
        ...form,
        slaStandardDays: Math.max(1, Number(form.slaStandardDays) || 5),
        slaCriticalHours: Math.max(1, Number(form.slaCriticalHours) || 24),
      });
      toast.success('Settings saved', 'Portal configuration updated in MongoDB.');
    } catch (err) {
      toast.error('Save failed', err.message);
    }
  };

  const handleReset = async () => {
    try {
      await resetDemoData();
      toast.success('Demo data restored', 'All MongoDB complaints, users, and settings have been reset.');
    } catch (err) {
      toast.error('Reset failed', err.message);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="System Settings"
        subtitle="Configure institutional metadata, SLA thresholds, workflow automation, and local demo storage."
      />

      <form onSubmit={handleSave} className="space-y-6 max-w-6xl">
        {/* Institution Metadata */}
        <div className="surface-card p-6 space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <Building2 className="h-4 w-4 text-navy-800" />
            <h3 className="font-display text-base font-bold text-slate-900">
              University Information
            </h3>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">University Name</label>
              <input
                type="text"
                value={form.universityName}
                onChange={(e) => setForm((p) => ({ ...p, universityName: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Academic Year</label>
              <input
                type="text"
                value={form.academicYear}
                onChange={(e) => setForm((p) => ({ ...p, academicYear: e.target.value }))}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Support Email</label>
              <input
                type="email"
                value={form.supportEmail}
                onChange={(e) => setForm((p) => ({ ...p, supportEmail: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Helpdesk Phone</label>
              <input
                type="text"
                value={form.supportPhone}
                onChange={(e) => setForm((p) => ({ ...p, supportPhone: e.target.value }))}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="label-text">Complaint Office Location</label>
            <input
              type="text"
              value={form.officeLocation}
              onChange={(e) => setForm((p) => ({ ...p, officeLocation: e.target.value }))}
              className="input-field"
            />
          </div>
        </div>

        {/* SLA & Workflows */}
        <div className="surface-card p-6 space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <Sliders className="h-4 w-4 text-teal-600" />
            <h3 className="font-display text-base font-bold text-slate-900">
              SLA Targets & Workflow Rules
            </h3>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Standard Resolution SLA (Days)</label>
              <input
                type="number"
                min={1}
                max={30}
                value={form.slaStandardDays}
                onChange={(e) => setForm((p) => ({ ...p, slaStandardDays: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Critical Triage SLA (Hours)</label>
              <input
                type="number"
                min={1}
                max={72}
                value={form.slaCriticalHours}
                onChange={(e) => setForm((p) => ({ ...p, slaCriticalHours: e.target.value }))}
                className="input-field"
              />
            </div>
          </div>

          <div className="divide-y divide-slate-100 pt-2">
            <ToggleRow
              label="Auto-route Critical complaints"
              description="Automatically assign newly submitted Critical priority tickets to the primary sector coordinator."
              checked={form.autoAssignEnabled}
              onChange={(val) => setForm((p) => ({ ...p, autoAssignEnabled: val }))}
            />
            <ToggleRow
              label="Require resolution proof photo before closing"
              description="Strictly block Management from marking complaints resolved without uploading a JPG/PNG proof photo."
              checked={form.requireResolutionProof ?? true}
              onChange={(val) => setForm((p) => ({ ...p, requireResolutionProof: val }))}
            />
            <ToggleRow
              label="Email notification alerts (simulated)"
              description="Display email notification badges alongside in-app updates for new status changes."
              checked={form.emailNotifications}
              onChange={(val) => setForm((p) => ({ ...p, emailNotifications: val }))}
            />
            <ToggleRow
              label="Allow public complaint tracking"
              description="Let students check sanitized ticket status milestones on the public /track page."
              checked={form.publicTrackingEnabled}
              onChange={(val) => setForm((p) => ({ ...p, publicTrackingEnabled: val }))}
            />
          </div>

          <div className="flex justify-end pt-3 border-t border-slate-100">
            <button type="submit" className="btn-primary">
              <Save className="h-4 w-4" />
              Save Configuration
            </button>
          </div>
        </div>

        {/* Reset Demo Data */}
        <div className="surface-card p-6 border-rose-200/80 bg-rose-50/20">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Reset Database Dataset
                </h3>
                <p className="text-xs text-slate-600 mt-0.5 max-w-md">
                  Restore all default complaints, staff/student accounts, notifications, and
                  university settings inside MongoDB.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setResetOpen(true)}
              className="btn-danger py-2 text-xs shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Data
            </button>
          </div>
        </div>
      </form>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={handleReset}
        title="Reset all demo data?"
        message="This will erase any newly created complaints, profile edits, and user changes stored locally and restore the initial UniDesk dataset."
        confirmLabel="Yes, Reset Everything"
        variant="danger"
      />
    </div>
  );
}
