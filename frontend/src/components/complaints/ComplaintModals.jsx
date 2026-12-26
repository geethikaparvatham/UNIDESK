import React, { useEffect, useState } from 'react';
import { Camera, Send } from 'lucide-react';
import { Modal } from '../ui/Modal.jsx';
import {
  COMPLAINT_PRIORITIES,
  COMPLAINT_STATUSES,
  MANAGEMENT_SETTABLE_STATUSES,
  STATUS,
} from '../../data/constants.js';
import { useData } from '../../context/DataContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export function UpdateStatusModal({ open, onClose, complaint, onRequireProof }) {
  const { updateComplaintStatus } = useData();
  const { currentUser } = useAuth();
  const { toast } = useToast();

  const statusChoices =
    currentUser?.role === 'admin' ? COMPLAINT_STATUSES : MANAGEMENT_SETTABLE_STATUSES;

  const [status, setStatus] = useState(complaint?.status || STATUS.IN_PROGRESS);
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open && complaint) {
      setStatus(
        statusChoices.includes(complaint.status) ? complaint.status : STATUS.IN_PROGRESS
      );
      setRemarks('');
      setError('');
    }
  }, [open, complaint]);

  const wantsResolution = false;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!remarks.trim()) {
      setError('Please include a brief remark explaining this status update.');
      return;
    }
    const res = await updateComplaintStatus(complaint.id, status, remarks, currentUser);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    toast.success('Status updated', `${complaint.id} is now marked as ${status}.`);
    onClose();
  };

  if (!complaint) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Update Complaint Status"
      subtitle={`${complaint.id} · ${complaint.title}`}
      footer={
        <>
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" form="update-status-form" className={wantsResolution ? 'btn-teal' : 'btn-primary'}>
            {wantsResolution ? (
              <>
                <Camera className="h-4 w-4" />
                Continue to Proof Upload
              </>
            ) : (
              'Save Update'
            )}
          </button>
        </>
      }
    >
      <form id="update-status-form" onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="status-select" className="label-text">
            New Status
          </label>
          <select
            id="status-select"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setError('');
            }}
            className="input-field"
          >
            {statusChoices.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {wantsResolution ? (
          <div className="rounded-xl border border-violet-200 bg-violet-50 p-4 text-xs text-violet-900 space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <Camera className="h-4 w-4 text-violet-600" />
              Resolution Proof Photo Required
            </p>
            <p className="leading-relaxed text-violet-800">
              To mark this complaint as <strong>{STATUS.RESOLVED_AWAITING}</strong>, you must
              upload a JPG/PNG proof photo in the next step so Admin can verify the fix.
            </p>
          </div>
        ) : (
          <div>
            <label htmlFor="status-remarks" className="label-text">
              Official Remarks <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="status-remarks"
              rows={4}
              value={remarks}
              onChange={(e) => {
                setRemarks(e.target.value);
                if (error) setError('');
              }}
              placeholder="Describe investigation progress, actions taken, or reason for update..."
              className={`input-field resize-none ${error ? 'input-error' : ''}`}
            />
            {error && <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>}
          </div>
        )}
      </form>
    </Modal>
  );
}

export function AssignStaffModal({ open, onClose, complaint }) {
  const { managementList, assignComplaint, updateComplaintPriority } = useData();
  const { currentUser } = useAuth();
  const { toast } = useToast();

  const activeManagers = managementList.filter((s) => s.status === 'Active');

  const [staffId, setStaffId] = useState(complaint?.assignedStaffId || '');
  const [priority, setPriority] = useState(complaint?.priority || 'Medium');
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open && complaint) {
      setStaffId(complaint.assignedStaffId || activeManagers[0]?.id || '');
      setPriority(complaint.priority);
      setRemarks('');
      setError('');
    }
  }, [open, complaint]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!staffId) {
      setError('Please select a management member to assign this complaint.');
      return;
    }
    const assigned = await assignComplaint(complaint.id, staffId, remarks, currentUser);
    if (priority !== complaint.priority) {
      await updateComplaintPriority(complaint.id, priority, currentUser);
    }
    if (assigned) {
      toast.success('Assigned to management', `${complaint.id} assigned to ${assigned.name}.`);
    }
    onClose();
  };

  if (!complaint) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Assign to Management"
      subtitle={`${complaint.id} · ${complaint.sector} (${complaint.category})`}
      footer={
        <>
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" form="assign-staff-form" className="btn-primary">
            Assign Manager
          </button>
        </>
      }
    >
      <form id="assign-staff-form" onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="staff-select" className="label-text">
            Management Member <span className="text-rose-500">*</span>
          </label>
          <select
            id="staff-select"
            value={staffId}
            onChange={(e) => {
              setStaffId(e.target.value);
              if (error) setError('');
            }}
            className={`input-field ${error ? 'input-error' : ''}`}
          >
            <option value="">Select management lead...</option>
            {activeManagers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} — {s.specialty || s.department} ({s.id})
              </option>
            ))}
          </select>
          {error && <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>}
        </div>

        <div>
          <label htmlFor="assign-priority" className="label-text">
            Priority Level
          </label>
          <select
            id="assign-priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="input-field"
          >
            {COMPLAINT_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="assign-note" className="label-text">
            Assignment Instructions (Optional)
          </label>
          <textarea
            id="assign-note"
            rows={3}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Add context, SLA expectations, or proof photo instructions..."
            className="input-field resize-none"
          />
        </div>
      </form>
    </Modal>
  );
}

export function SendMessageModal({ open, onClose, complaint }) {
  const { sendComplaintMessage } = useData();
  const { toast } = useToast();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (open) {
      setMessage('');
      setError('');
      setSending(false);
    }
  }, [open, complaint]);

  if (!complaint) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (trimmed.length < 3) {
      setError('Please write a message of at least 3 characters.');
      return;
    }
    setSending(true);
    const res = await sendComplaintMessage(complaint.id, trimmed);
    setSending(false);
    if (!res.ok) {
      setError(res.error || 'Could not send message.');
      toast.error('Message failed', res.error || 'Could not send message.');
      return;
    }
    toast.success(
      'Message sent',
      `Formal notification delivered to ${complaint.id} (Anonymous Submitter).`
    );
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Send Message to Student"
      subtitle={`${complaint.id} · Delivered anonymously as a notification to the submitter`}
      footer={
        <>
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" form="send-message-form" disabled={sending} className="btn-primary">
            <Send className="h-4 w-4" />
            {sending ? 'Sending...' : 'Send Message'}
          </button>
        </>
      }
    >
      <form id="send-message-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 px-3.5 py-2.5 text-xs text-indigo-900">
          Your message is linked only to <strong>{complaint.id}</strong>. The submitter&apos;s
          identity stays completely hidden.
        </div>
        <div>
          <label htmlFor="formal-student-msg" className="label-text">
            Formal Message <span className="text-rose-500">*</span>
          </label>
          <textarea
            id="formal-student-msg"
            rows={4}
            maxLength={1000}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (error) setError('');
            }}
            placeholder="e.g., Your canteen concern has been inspected and revised rates/hygiene rules are now in effect."
            className={`input-field resize-none ${error ? 'input-error' : ''}`}
          />
          {error && <p className="mt-1 text-xs font-medium text-rose-600">{error}</p>}
        </div>
      </form>
    </Modal>
  );
}
