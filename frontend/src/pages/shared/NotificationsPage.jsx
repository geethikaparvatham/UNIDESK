import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Info,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { formatRelativeTime } from '../../utils/formatters.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';

export function NotificationsPage() {
  useDocumentTitle('Notifications');
  const { currentUser } = useAuth();
  const {
    getUserNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
  } = useData();
  const { toast } = useToast();

  const [filter, setFilter] = useState('all');

  const allNotifs = useMemo(
    () =>
      [...getUserNotifications(currentUser)].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    [getUserNotifications, currentUser]
  );

  const unreadCount = allNotifs.filter((n) => !n.read).length;
  const visible = filter === 'unread' ? allNotifs.filter((n) => !n.read) : allNotifs;
  const effectiveRole =
    currentUser?.role === 'staff' ? 'management' : currentUser?.role || 'student';
  const basePath = `/${effectiveRole}`;

  const typeMeta = {
    success: { icon: CheckCircle2, cls: 'bg-teal-50 text-teal-600 border-teal-100' },
    warning: { icon: AlertTriangle, cls: 'bg-amber-50 text-amber-600 border-amber-100' },
    error: { icon: AlertCircle, cls: 'bg-rose-50 text-rose-600 border-rose-100' },
    info: { icon: Info, cls: 'bg-navy-50 text-navy-700 border-navy-100' },
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Notifications"
        subtitle={`${unreadCount} unread ${unreadCount === 1 ? 'update' : 'updates'} across your UniDesk activity.`}
        actions={
          unreadCount > 0 && (
            <button
              type="button"
              onClick={() => {
                markAllNotificationsRead(
                  currentUser.studentId || currentUser.id,
                  currentUser.role
                );
                toast.success('All caught up', 'All notifications marked as read.');
              }}
              className="btn-secondary"
            >
              <CheckCheck className="h-4 w-4" />
              Mark All Read
            </button>
          )
        }
      />

      <div className="flex items-center gap-2">
        {[
          { id: 'all', label: `All (${allNotifs.length})` },
          { id: 'unread', label: `Unread (${unreadCount})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              filter === tab.id
                ? 'bg-navy-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="surface-card overflow-hidden">
        {visible.length === 0 ? (
          <EmptyState
            icon={Bell}
            title={filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
            description={
              filter === 'unread'
                ? 'You have reviewed all recent updates.'
                : 'Status changes, assignments, and official remarks will appear here.'
            }
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {visible.map((n) => {
              const cfg = typeMeta[n.type] || typeMeta.info;
              const Icon = cfg.icon;
              return (
                <li
                  key={n.id}
                  className={`flex flex-col sm:flex-row sm:items-center gap-4 px-5 py-4 transition-colors ${
                    !n.read ? 'bg-teal-50/35' : 'bg-white hover:bg-slate-50/60'
                  }`}
                >
                  <div className="flex items-start gap-3.5 flex-1 min-w-0">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${cfg.cls}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[17px] font-bold text-slate-900">{n.title}</p>
                        {!n.read && (
                          <span className="h-2.5 w-2.5 rounded-full bg-teal-600" title="Unread" />
                        )}
                      </div>
                      <p className="mt-1 text-[16px] text-slate-600 leading-relaxed">{n.message}</p>
                      <p className="mt-1.5 text-[14px] font-medium text-slate-400">
                        {formatRelativeTime(n.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 sm:pl-2">
                    {n.complaintId && (
                      <Link
                        to={`${basePath}/complaints/${n.complaintId}`}
                        onClick={() => markNotificationRead(n.id)}
                        className="btn-secondary py-1.5 px-3 text-xs"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Open
                      </Link>
                    )}
                    {!n.read && (
                      <button
                        type="button"
                        onClick={() => markNotificationRead(n.id)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-teal-50 hover:text-teal-700"
                        title="Mark as read"
                        aria-label="Mark as read"
                      >
                        <CheckCheck className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        deleteNotification(n.id);
                        toast.info('Notification removed');
                      }}
                      className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Delete notification"
                      aria-label="Delete notification"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
