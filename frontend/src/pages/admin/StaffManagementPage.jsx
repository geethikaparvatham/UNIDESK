import React, { useMemo, useState } from 'react';
import {
  Search,
  UserPlus,
  Pencil,
  Trash2,
  Power,
  Mail,
  MapPin,
} from 'lucide-react';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { Avatar } from '../../components/ui/Avatar.jsx';
import { SectorBadge } from '../../components/ui/Badges.jsx';
import { ConfirmDialog } from '../../components/ui/Modal.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { UserFormModal } from '../../components/users/UserFormModal.jsx';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { isResolvedOrVerified } from '../../utils/complaintUtils.js';
import { STATUS } from '../../data/constants.js';

export function StaffManagementPage() {
  useDocumentTitle('Staff Management');
  const { staffList, complaints, addUser, updateUser, deleteUser, toggleUserStatus } = useData();
  const { toast } = useToast();

  const [query, setQuery] = useState('');
  const [sectorFilter, setSectorFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return staffList.filter((s) => {
      if (sectorFilter !== 'All' && s.specialty !== sectorFilter) return false;
      if (q) {
        const hay = `${s.name} ${s.id} ${s.email} ${s.department} ${s.designation || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [staffList, query, sectorFilter]);

  const handleSave = async (payload, userId) => {
    try {
      if (userId) {
        await updateUser(userId, payload);
        toast.success('Staff profile updated', `${payload.name}’s record has been saved.`);
      } else {
        const created = await addUser(payload);
        toast.success('Staff member added', `${created.name} (${created.id}) can now receive assignments.`);
      }
    } catch (err) {
      toast.error('Operation failed', err.message);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Management Team"
        subtitle={`Manage ${staffList.length} department resolution managers and monitor active workloads.`}
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingStaff(null);
              setModalOpen(true);
            }}
            className="btn-primary"
          >
            <UserPlus className="h-4 w-4" />
            Add Manager
          </button>
        }
      />

      {/* Filter Bar */}
      <div className="surface-card p-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search staff name, ID, email, or designation..."
            className="input-field pl-9 py-2"
          />
        </div>
        <select
          value={sectorFilter}
          onChange={(e) => setSectorFilter(e.target.value)}
          className="input-field sm:w-48 py-2"
        >
          <option value="All">All Sectors</option>
          <option value="Academic">Academic</option>
          <option value="Non-Academic">Non-Academic</option>
        </select>
      </div>

      {/* Staff Grid */}
      {visible.length === 0 ? (
        <div className="surface-card">
          <EmptyState
            title="No staff members match your search"
            description="Try adjusting the search text or sector filter."
          />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((staff) => {
            const assigned = complaints.filter((c) => c.assignedStaffId === staff.id);
            const active = assigned.filter(
              (c) => !isResolvedOrVerified(c.status) && c.status !== STATUS.REJECTED
            ).length;
            const resolved = assigned.filter((c) => isResolvedOrVerified(c.status)).length;
            return (
              <div key={staff.id} className="surface-card p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar name={staff.name} color={staff.avatarColor} size="md" />
                      <div className="min-w-0">
                        <h3 className="font-display text-sm font-bold text-slate-900 truncate">
                          {staff.name}
                        </h3>
                        <p className="font-mono text-[11px] text-slate-400">{staff.id}</p>
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold border ${
                        staff.status === 'Active'
                          ? 'bg-teal-50 text-teal-800 border-teal-200'
                          : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}
                    >
                      {staff.status}
                    </span>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-slate-700">{staff.designation}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{staff.department}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {staff.specialty && <SectorBadge sector={staff.specialty} />}
                  </div>

                  <div className="space-y-1 text-xs text-slate-500">
                    <p className="flex items-center gap-2 truncate">
                      <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      {staff.email}
                    </p>
                    {staff.office && (
                      <p className="flex items-center gap-2 truncate">
                        <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        {staff.office}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <div className="grid grid-cols-3 gap-2 text-center rounded-lg bg-slate-50 py-2">
                    <div>
                      <p className="font-display text-sm font-bold text-slate-900 tabular-nums">
                        {assigned.length}
                      </p>
                      <p className="text-[10px] text-slate-500">Assigned</p>
                    </div>
                    <div className="border-x border-slate-200/70">
                      <p className="font-display text-sm font-bold text-amber-700 tabular-nums">
                        {active}
                      </p>
                      <p className="text-[10px] text-slate-500">Open</p>
                    </div>
                    <div>
                      <p className="font-display text-sm font-bold text-teal-700 tabular-nums">
                        {resolved}
                      </p>
                      <p className="text-[10px] text-slate-500">Resolved</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await toggleUserStatus(staff.id);
                          toast.info(
                            'Status updated',
                            `${staff.name} is now ${staff.status === 'Active' ? 'Inactive' : 'Active'}.`
                          );
                        } catch (err) {
                          toast.error('Failed', err.message);
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                      title={staff.status === 'Active' ? 'Deactivate' : 'Activate'}
                    >
                      <Power className="h-3.5 w-3.5" />
                      {staff.status === 'Active' ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingStaff(staff);
                        setModalOpen(true);
                      }}
                      className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:border-navy-200 hover:bg-navy-50 hover:text-navy-900"
                      aria-label={`Edit ${staff.name}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(staff)}
                      className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`Delete ${staff.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <UserFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        role="staff"
        initialUser={editingStaff}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (deleteTarget) {
            try {
              await deleteUser(deleteTarget.id);
              toast.success('Staff removed', `${deleteTarget.name} has been deleted from the roster.`);
            } catch (err) {
              toast.error('Delete failed', err.message);
            }
          }
        }}
        title="Remove staff coordinator?"
        message={`Are you sure you want to remove ${deleteTarget?.name} (${deleteTarget?.id})? Existing ticket histories will retain their name.`}
        confirmLabel="Remove Staff"
        variant="danger"
      />
    </div>
  );
}
