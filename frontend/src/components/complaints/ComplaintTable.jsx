import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Download,
  SlidersHorizontal,
  X,
  UserPlus,
  RefreshCw,
  Camera,
  ShieldCheck,
  Calendar,
  Building2,
  FileText,
} from 'lucide-react';
import { openComplaintPdf } from '../../utils/api.js';
import {
  COMPLAINT_PRIORITIES,
  COMPLAINT_SECTORS,
  COMPLAINT_STATUSES,
  DEPARTMENTS,
  STATUS,
} from '../../data/constants.js';
import { StatusBadge, PriorityBadge, SectorBadge } from '../ui/Badges.jsx';
import { EmptyState } from '../ui/EmptyState.jsx';
import { useDebounce } from '../../hooks/useDebounce.js';
import { formatDate } from '../../utils/formatters.js';
import {
  isComplaintAwaitingVerification,
  isComplaintVerifiedClosed,
  sortComplaints,
} from '../../utils/complaintUtils.js';
import { exportComplaintsToCsv } from '../../utils/csvExport.js';
import { useToast } from '../../context/ToastContext.jsx';

export function ComplaintTable({
  complaints = [],
  detailBasePath = '/student/complaints',
  showSectorFilter = true,
  showDepartmentFilter = false,
  showStudentColumn = false,
  showAssignedColumn = false,
  allowExport = false,
  exportFilename = 'unidesk-complaints.csv',
  defaultPageSize = 8,
  onQuickAssign,
  onQuickStatus,
  onQuickResolveProof,
  onQuickVerify,
  emptyTitle = 'No complaints found',
  emptyDescription = 'Try adjusting your search query or clearing active filters.',
  emptyAction,
}) {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [sectorFilter, setSectorFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [sortKey, setSortKey] = useState('createdAt');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [showFilters, setShowFilters] = useState(false);

  const debouncedSearch = useDebounce(searchTerm, 180);

  const activeFilterCount = [
    showSectorFilter && sectorFilter !== 'All',
    statusFilter !== 'All',
    priorityFilter !== 'All',
    showDepartmentFilter && deptFilter !== 'All',
  ].filter(Boolean).length;

  const filteredAndSorted = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    const filtered = complaints.filter((c) => {
      if (showSectorFilter && sectorFilter !== 'All' && c.sector !== sectorFilter) return false;
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;
      if (priorityFilter !== 'All' && c.priority !== priorityFilter) return false;
      if (showDepartmentFilter && deptFilter !== 'All' && c.department !== deptFilter) return false;
      if (q) {
        const hay = showStudentColumn
          ? `${c.id} ${c.title} ${c.category} ${c.sector} ${c.department} ${c.studentName} ${c.assignedStaffName || ''}`.toLowerCase()
          : `${c.id} ${c.title} ${c.category} ${c.sector} ${c.department} ${c.assignedStaffName || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    return sortComplaints(filtered, sortKey, sortDir);
  }, [
    complaints,
    debouncedSearch,
    sectorFilter,
    statusFilter,
    priorityFilter,
    deptFilter,
    showSectorFilter,
    showDepartmentFilter,
    showStudentColumn,
    sortKey,
    sortDir,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = filteredAndSorted.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleSort = (key) => {
    if (sortKey === key) setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortDir(key === 'createdAt' ? 'desc' : 'asc');
    }
    setPage(1);
  };

  const resetFilters = () => {
    setSearchTerm('');
    setSectorFilter('All');
    setStatusFilter('All');
    setPriorityFilter('All');
    setDeptFilter('All');
    setPage(1);
  };

  const handleExport = () => {
    if (filteredAndSorted.length === 0) {
      toast.warning('Nothing to export', 'There are no complaints matching the current filters.');
      return;
    }
    exportComplaintsToCsv(filteredAndSorted, exportFilename);
    toast.success('Report exported', `${filteredAndSorted.length} complaint records downloaded.`);
  };

  const SortButton = ({ label, field }) => (
    <button
      type="button"
      onClick={() => handleSort(field)}
      className={`inline-flex items-center gap-1 text-[12px] sm:text-[13px] font-semibold uppercase tracking-wider transition-colors hover:text-navy-900 ${
        sortKey === field ? 'text-navy-900' : 'text-slate-500'
      }`}
    >
      {label}
      <ArrowUpDown className={`h-3 w-3 ${sortKey === field ? 'text-teal-600' : 'text-slate-400'}`} />
    </button>
  );

  return (
    <div className="surface-card overflow-hidden">
      {/* Toolbar */}
      <div className="border-b border-slate-100 p-4 space-y-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              placeholder="Search ID, title, category, or name..."
              className="input-field pl-9 pr-9 py-2.5 text-sm"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setPage(1);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className={`btn-secondary py-2 px-3 text-xs flex-1 sm:flex-none ${
                showFilters || activeFilterCount > 0
                  ? 'border-teal-300 bg-teal-50/50 text-teal-800'
                  : ''
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters
              {activeFilterCount > 0 && (
                <span className="ml-0.5 rounded-full bg-teal-600 px-1.5 py-0.5 text-[10px] font-bold text-white leading-none">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {allowExport && (
              <button
                type="button"
                onClick={handleExport}
                className="btn-secondary py-2 px-3 text-xs flex-1 sm:flex-none"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </button>
            )}
          </div>
        </div>

        {/* Expandable Filter Row */}
        {showFilters && (
          <div className="grid gap-3 pt-3 border-t border-slate-100 sm:grid-cols-2 lg:grid-cols-4 animate-fade-in">
            {showSectorFilter && (
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Sector
                </label>
                <select
                  value={sectorFilter}
                  onChange={(e) => {
                    setSectorFilter(e.target.value);
                    setPage(1);
                  }}
                  className="input-field py-2 text-xs"
                >
                  <option value="All">All Sectors</option>
                  {COMPLAINT_SECTORS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="input-field py-2 text-xs"
              >
                <option value="All">All Statuses</option>
                {COMPLAINT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                Priority
              </label>
              <select
                value={priorityFilter}
                onChange={(e) => {
                  setPriorityFilter(e.target.value);
                  setPage(1);
                }}
                className="input-field py-2 text-xs"
              >
                <option value="All">All Priorities</option>
                {COMPLAINT_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            {showDepartmentFilter && (
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Department
                </label>
                <select
                  value={deptFilter}
                  onChange={(e) => {
                    setDeptFilter(e.target.value);
                    setPage(1);
                  }}
                  className="input-field py-2 text-xs"
                >
                  <option value="All">All Departments</option>
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {(activeFilterCount > 0 || searchTerm) && (
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-semibold text-rose-600 hover:text-rose-700 py-2"
                >
                  Reset all filters
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Empty */}
      {paginatedRows.length === 0 ? (
        <EmptyState
          title={emptyTitle}
          description={emptyDescription}
          action={
            activeFilterCount > 0 || searchTerm ? (
              <button type="button" onClick={resetFilters} className="btn-secondary">
                Clear Filters
              </button>
            ) : (
              emptyAction
            )
          }
        />
      ) : (
        <>
          {/* MOBILE CARD LIST (< md) */}
          <div className="divide-y divide-slate-100 md:hidden">
            {paginatedRows.map((c) => {
              const hasProof = (c.resolutionProofs || []).length > 0;
              const canResolve =
                onQuickResolveProof &&
                !isComplaintVerifiedClosed(c) &&
                !isComplaintAwaitingVerification(c) &&
                c.status !== STATUS.REJECTED;
              const canVerify = onQuickVerify && isComplaintAwaitingVerification(c);

              return (
                <div key={c.id} className="p-4 space-y-3 bg-white">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`${detailBasePath}/${c.id}`}
                      className="font-mono text-xs font-bold text-navy-800 bg-navy-50 border border-navy-100 rounded px-2 py-0.5"
                    >
                      {c.id}
                    </Link>
                    <PriorityBadge priority={c.priority} />
                  </div>

                  <div>
                    <Link
                      to={`${detailBasePath}/${c.id}`}
                      className="font-display text-sm font-bold text-slate-900 leading-snug block"
                    >
                      {c.title}
                    </Link>
                    {showStudentColumn && (
                      <p className="mt-1 text-xs text-slate-500">
                        {c.studentName} · {c.studentId}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <StatusBadge status={c.status} />
                    <SectorBadge sector={c.sector} />
                    {hasProof && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-teal-50 border border-teal-200 px-2 py-0.5 text-[10px] font-semibold text-teal-800">
                        <Camera className="h-3 w-3" />
                        Proof ({c.resolutionProofs.length})
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1 truncate max-w-[60%]">
                      <Building2 className="h-3 w-3 shrink-0" />
                      {c.category}
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Calendar className="h-3 w-3 shrink-0" />
                      {formatDate(c.createdAt)}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <Link
                      to={`${detailBasePath}/${c.id}`}
                      className="btn-secondary flex-1 py-2 text-xs"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View Details
                    </Link>
                    {canResolve && (
                      <button
                        type="button"
                        onClick={() => onQuickResolveProof(c)}
                        className="btn-teal flex-1 py-2 text-xs"
                      >
                        <Camera className="h-3.5 w-3.5" />
                        Resolve
                      </button>
                    )}
                    {canVerify && (
                      <button
                        type="button"
                        onClick={() => onQuickVerify(c)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-700"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Verify
                      </button>
                    )}
                    {onQuickStatus && !canResolve && !canVerify && (
                      <button
                        type="button"
                        onClick={() => onQuickStatus(c)}
                        className="btn-secondary py-2 px-3 text-xs"
                        aria-label={`Update status for ${c.id}`}
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {onQuickAssign && !canVerify && (
                      <button
                        type="button"
                        onClick={() => onQuickAssign(c)}
                        className="btn-secondary py-2 px-3 text-xs"
                        aria-label={`Assign ${c.id}`}
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* DESKTOP & TABLET TABLE (>= md) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80">
                  <th className="px-4 py-3 whitespace-nowrap">
                    <SortButton label="ID" field="id" />
                  </th>
                  <th className="px-4 py-3 min-w-[220px]">
                    <SortButton label="Complaint Title" field="title" />
                  </th>
                  {showStudentColumn && (
                    <th className="px-4 py-3 whitespace-nowrap text-[11px] font-semibold uppercase tracking-wider text-slate-500 hidden lg:table-cell">
                      Student
                    </th>
                  )}
                  <th className="px-4 py-3 whitespace-nowrap">
                    <SortButton label="Sector" field="sector" />
                  </th>
                  <th className="px-4 py-3 whitespace-nowrap hidden xl:table-cell">
                    <SortButton label="Category" field="category" />
                  </th>
                  <th className="px-4 py-3 whitespace-nowrap hidden lg:table-cell">
                    <SortButton label="Submitted" field="createdAt" />
                  </th>
                  <th className="px-4 py-3 whitespace-nowrap">
                    <SortButton label="Priority" field="priority" />
                  </th>
                  <th className="px-4 py-3 whitespace-nowrap">
                    <SortButton label="Status" field="status" />
                  </th>
                  {showAssignedColumn && (
                    <th className="px-4 py-3 whitespace-nowrap hidden 2xl:table-cell text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Handled By
                    </th>
                  )}
                  <th className="px-4 py-3 text-right whitespace-nowrap text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[15px] xl:text-[16px]">
                {paginatedRows.map((c) => {
                  const hasProof = (c.resolutionProofs || []).length > 0;
                  const canResolve =
                    onQuickResolveProof &&
                    !isComplaintVerifiedClosed(c) &&
                    !isComplaintAwaitingVerification(c) &&
                    c.status !== STATUS.REJECTED;
                  const canVerify = onQuickVerify && isComplaintAwaitingVerification(c);

                  return (
                    <tr key={c.id} className="group transition-colors hover:bg-slate-50/80">
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <Link
                          to={`${detailBasePath}/${c.id}`}
                          className="font-mono text-[14px] font-semibold text-navy-800 hover:text-teal-700"
                        >
                          {c.id}
                        </Link>
                      </td>
                      <td className="px-4 py-4 max-w-[300px]">
                        <Link
                          to={`${detailBasePath}/${c.id}`}
                          className="block text-[15px] xl:text-[16px] font-medium text-slate-900 hover:text-navy-800 line-clamp-1"
                          title={c.title}
                        >
                          {c.title}
                        </Link>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[11px] text-slate-500 truncate xl:hidden">
                            {c.category}
                          </span>
                          {hasProof && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-teal-700">
                              <Camera className="h-3 w-3" />
                              Proof
                            </span>
                          )}
                        </div>
                      </td>
                      {showStudentColumn && (
                        <td className="px-4 py-3.5 whitespace-nowrap hidden lg:table-cell">
                          <p className="text-xs font-medium text-slate-800">{c.studentName}</p>
                          <p className="text-[11px] text-slate-400">{c.studentId}</p>
                        </td>
                      )}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <SectorBadge sector={c.sector} />
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap hidden xl:table-cell text-xs text-slate-600">
                        {c.category}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap hidden lg:table-cell text-xs text-slate-500 tabular-nums">
                        {formatDate(c.createdAt)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <PriorityBadge priority={c.priority} />
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <StatusBadge status={c.status} compact />
                      </td>
                      {showAssignedColumn && (
                        <td className="px-4 py-3.5 whitespace-nowrap hidden 2xl:table-cell text-xs">
                          {c.assignedStaffName ? (
                            <span className="font-medium text-slate-700">
                              {c.assignedStaffName}
                            </span>
                          ) : (
                            <span className="text-slate-400 italic">Unassigned</span>
                          )}
                        </td>
                      )}
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1">
                          {canVerify && (
                            <button
                              type="button"
                              onClick={() => onQuickVerify(c)}
                              className="inline-flex items-center gap-1 rounded-lg bg-violet-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-violet-700"
                              title="Verify Resolution Proof"
                            >
                              <ShieldCheck className="h-3.5 w-3.5" />
                              Verify
                            </button>
                          )}
                          {canResolve && (
                            <button
                              type="button"
                              onClick={() => onQuickResolveProof(c)}
                              className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100"
                              title="Upload Proof & Resolve"
                            >
                              <Camera className="h-3.5 w-3.5" />
                              Resolve
                            </button>
                          )}
                          {onQuickAssign && (
                            <button
                              type="button"
                              onClick={() => onQuickAssign(c)}
                              className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-navy-50 hover:text-navy-800"
                              title="Assign Manager"
                              aria-label={`Assign manager to ${c.id}`}
                            >
                              <UserPlus className="h-4 w-4" />
                            </button>
                          )}
                          {onQuickStatus && (
                            <button
                              type="button"
                              onClick={() => onQuickStatus(c)}
                              className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-teal-50 hover:text-teal-700"
                              title="Update Status"
                              aria-label={`Update status for ${c.id}`}
                            >
                              <RefreshCw className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await openComplaintPdf(c.id, { download: false });
                              } catch (err) {
                                toast.error('PDF error', err.message);
                              }
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] px-2.5 py-1.5 text-xs font-semibold text-[#3730A3] transition-colors hover:bg-[#E0E7FF]"
                            title="View Auto-Generated Complaint PDF"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            PDF
                          </button>
                          <Link
                            to={`${detailBasePath}/${c.id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-navy-200 hover:bg-navy-50 hover:text-navy-900"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Pagination */}
      {filteredAndSorted.length > 0 && (
        <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-3">
            <span>
              Showing{' '}
              <strong className="font-semibold text-slate-900 tabular-nums">
                {(safePage - 1) * pageSize + 1}–
                {Math.min(safePage * pageSize, filteredAndSorted.length)}
              </strong>{' '}
              of{' '}
              <strong className="font-semibold text-slate-900 tabular-nums">
                {filteredAndSorted.length}
              </strong>
            </span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs focus:border-teal-600 focus:outline-none"
              aria-label="Rows per page"
            >
              {[5, 8, 12, 20].map((n) => (
                <option key={n} value={n}>
                  {n} / page
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-1.5">
            <button
              type="button"
              disabled={safePage === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-2.5 font-medium text-slate-700 tabular-nums">
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
