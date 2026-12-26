import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { STATUS } from '../data/constants.js';
import { DEFAULT_SETTINGS } from '../data/mockData.js';
import { apiRequest } from '../utils/api.js';
import {
  bindAudioUnlockListeners,
  playComplaintNotificationSound,
} from '../utils/notificationSound.js';
import { readStorage, writeStorage } from '../utils/storage.js';
import { useAuth } from './AuthContext.jsx';
import { useToast } from './ToastContext.jsx';
import { isComplaintAwaitingVerification } from '../utils/complaintUtils.js';

const DataContext = createContext(null);

// Map frontend category labels to exact MongoDB schema enum strings
const CATEGORY_MAP = {
  'Faculty-related issues': 'Faculty-Related Issues',
  Examinations: 'Examination Issues',
  'Internal marks': 'Internal Marks',
  Timetable: 'Timetable',
  'Course-related issues': 'Course-Related Issues',
  'Academic facilities': 'Academic Facilities',
  Hostel: 'Hostel',
  Transport: 'Transport',
  Library: 'Library',
  Canteen: 'Canteen',
  Infrastructure: 'Infrastructure',
  Sanitation: 'Sanitation & Campus Facilities',
  'Campus facilities': 'Sanitation & Campus Facilities',
};

// Map frontend status strings to exact 5 backend MongoDB statuses
const STATUS_TO_BACKEND = {
  Submitted: 'Pending',
  'Under Review': 'Pending',
  Pending: 'Pending',
  Assigned: 'Assigned',
  'In Progress': 'In Progress',
  Reopened: 'In Progress',
  'Resolved – Awaiting Verification': 'Resolved',
  'Verified & Closed': 'Resolved',
  Resolved: 'Resolved',
  Rejected: 'Rejected',
};

function normalizeUser(u) {
  if (!u) return null;
  return {
    ...u,
    id: u.id || u.studentId || u.staffId || u.adminId || u._id,
  };
}

function normalizeComplaint(c) {
  if (!c) return null;
  const assigned = c.assignedStaff && typeof c.assignedStaff === 'object' ? c.assignedStaff : null;
  return {
    ...c,
    id: c.complaintId || c.id,
    createdAt: c.submissionDate || c.createdAt,
    updatedAt: c.updatedAt || c.submissionDate || c.createdAt,
    studentName: 'Anonymous Submitter',
    studentEmail: 'Protected',
    assignedStaffId: assigned ? assigned.staffId : c.assignedStaffId || null,
    assignedStaffName: assigned ? assigned.name : c.assignedStaffName || null,
    resolutionProofs: (c.resolutionProofs || []).map((p) => ({
      ...p,
      id: p._id || p.id,
      imageUrl: p.fileUrl || p.imageUrl || '',
    })),
    timeline: c.timeline || [],
  };
}

export function DataProvider({ children }) {
  const { currentUser, isAuthenticated } = useAuth();
  const { toast } = useToast();

  // Enable browser audio unlock so queued notification sounds play on the first click/keypress
  useEffect(() => bindAudioUnlockListeners(), []);

  const getNotifStorageKeys = useCallback(() => {
    const userKey =
      currentUser?.id || currentUser?.studentId || currentUser?.staffId || currentUser?.adminId || currentUser?._id;
    if (!currentUser || !userKey) return null;
    const prefix = `${currentUser.role}_${userKey}`;
    return {
      seenIncoming: `unidesk_seen_complaints_${prefix}`,
      seenUpdates: `unidesk_seen_updates_${prefix}`,
      read: `unidesk_read_notifs_${prefix}`,
      deleted: `unidesk_deleted_notifs_${prefix}`,
    };
  }, [currentUser]);

  // Apply persisted read/deleted states and alert submitter on formal Staff/Admin resolution messages
  const syncSubmitterNotifications = useCallback(
    (serverNotifs = []) => {
      const keys = getNotifStorageKeys();
      if (!keys) return [];

      const readSet = new Set(readStorage(keys.read, []));
      const deletedSet = new Set(readStorage(keys.deleted, []));
      const seenUpdatesSet = new Set(readStorage(keys.seenUpdates, []));

      const visible = serverNotifs
        .filter((n) => n?.id && !deletedSet.has(n.id))
        .map((n) => ({ ...n, read: readSet.has(n.id) }));

      const newlyArrived = visible.filter((n) => !seenUpdatesSet.has(n.id));
      if (newlyArrived.length > 0) {
        serverNotifs.forEach((n) => {
          if (n?.id) seenUpdatesSet.add(n.id);
        });
        writeStorage(keys.seenUpdates, [...seenUpdatesSet].slice(-500));

        playComplaintNotificationSound();
        const latest = newlyArrived[0];
        toast.success(
          newlyArrived.length === 1
            ? latest.title
            : `${newlyArrived.length} updates on your complaints`,
          newlyArrived.length === 1
            ? latest.message
            : 'Open Notifications to read the formal resolution messages.'
        );
      }

      return visible;
    },
    [getNotifStorageKeys, toast]
  );

  // Alert Staff & Admin with sound + bell notification + toast when new anonymous complaints arrive
  const notifyNewComplaints = useCallback(
    (fetchedComplaints) => {
      if (!currentUser || !['staff', 'management', 'admin'].includes(currentUser.role)) return [];
      const keys = getNotifStorageKeys();
      if (!keys) return [];

      const stored = readStorage(keys.seenIncoming, []);
      const seenSet = new Set(Array.isArray(stored) ? stored : []);
      const readSet = new Set(readStorage(keys.read, []));
      const deletedSet = new Set(readStorage(keys.deleted, []));

      const newItems = fetchedComplaints.filter((c) => c?.id && !seenSet.has(c.id));
      if (newItems.length > 0) {
        fetchedComplaints.forEach((c) => {
          if (c?.id) seenSet.add(c.id);
        });
        writeStorage(keys.seenIncoming, [...seenSet].slice(-500));

        playComplaintNotificationSound();

        toast.info(
          newItems.length === 1 ? 'New complaint received' : `${newItems.length} new complaints received`,
          newItems.length === 1
            ? `${newItems[0].id} · ${newItems[0].sector} (Anonymous)`
            : 'Check your inbox for newly submitted anonymous complaints.'
        );
      }

      return fetchedComplaints
        .filter((c) => c?.id && !deletedSet.has(`new-${c.id}`))
        .slice(0, 30)
        .map((c) => ({
          id: `new-${c.id}`,
          complaintId: c.id,
          type: 'info',
          title: `New ${c.sector} Complaint`,
          message: `${c.id} · ${c.category || c.title} (Anonymous submission)`,
          createdAt: c.createdAt || new Date().toISOString(),
          read: readSet.has(`new-${c.id}`),
        }))
        .filter((n) => newItems.some((item) => `new-${item.id}` === n.id) || readSet.has(n.id) || seenSet.has(n.complaintId));
    },
    [currentUser, getNotifStorageKeys, toast]
  );

  const [users, setUsers] = useState([]);
  const [facultyDirectory, setFacultyDirectory] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [publicStats, setPublicStats] = useState({
    total: 0,
    underReview: 0,
    awaitingVerification: 0,
    resolvedTotal: 0,
    verifiedClosed: 0,
    resolutionRate: 0,
    academic: 0,
    nonAcademic: 0,
  });
  const [dataLoading, setDataLoading] = useState(false);

  const loadPublicData = useCallback(async () => {
    try {
      const statsRes = await apiRequest('/api/complaints/public-stats', { auth: false });
      if (statsRes) setPublicStats(statsRes);
    } catch {
      // Keep default shell values if backend is unreachable
    }
  }, []);

  const refreshData = useCallback(async ({ silent = false } = {}) => {
    await loadPublicData();
    if (!isAuthenticated || !currentUser) {
      setComplaints([]);
      setNotifications([]);
      setUsers([]);
      setFacultyDirectory([]);
      return;
    }

    if (!silent) setDataLoading(true);
    try {
      if (currentUser.role === 'student') {
        const [res, facultyRes, notifRes] = await Promise.all([
          apiRequest('/api/complaints/mine'),
          apiRequest('/api/complaints/faculty'),
          apiRequest('/api/complaints/my-notifications').catch(() => ({ notifications: [] })),
        ]);
        const studentComplaints = (res?.complaints || []).map(normalizeComplaint);
        setComplaints(studentComplaints);
        setUsers([currentUser]);
        setFacultyDirectory((facultyRes?.faculty || []).map(normalizeUser));
        const serverNotifs = notifRes?.notifications || [];
        // Fallback: if server hasn't returned history notifications yet, show resolved updates directly
        const derivedResolved =
          serverNotifs.length > 0
            ? []
            : studentComplaints
                .filter((c) => c.status === 'Resolved' || (c.resolutionProofs || []).length > 0)
                .map((c) => {
                  const latest = (c.resolutionProofs || []).slice(-1)[0];
                  return {
                    id: `resolved-${c.id}`,
                    complaintId: c.id,
                    sector: c.sector,
                    status: c.status,
                    action: 'Complaint Resolved',
                    type: 'success',
                    title: `Complaint Resolved · ${c.id}`,
                    message:
                      latest?.remarks?.trim() ||
                      `Your complaint "${c.title}" has been resolved${
                        c.assignedStaffName ? ` by ${c.assignedStaffName}` : ''
                      }.`,
                    actorLabel: c.assignedStaffName || 'Staff Team',
                    actorRole: 'staff',
                    createdAt: c.resolvedAt || c.updatedAt || c.createdAt,
                  };
                });
        setNotifications(syncSubmitterNotifications([...serverNotifs, ...derivedResolved]));
      } else if (currentUser.role === 'staff' || currentUser.role === 'management') {
        const [assignedRes, mineRes, facultyRes, notifRes] = await Promise.all([
          apiRequest('/api/staff/complaints/assigned'),
          apiRequest('/api/staff/complaints/mine'),
          apiRequest('/api/complaints/faculty'),
          apiRequest('/api/complaints/my-notifications').catch(() => ({ notifications: [] })),
        ]);
        const merged = new Map();
        for (const item of [...(assignedRes?.complaints || []), ...(mineRes?.complaints || [])]) {
          merged.set(item.complaintId, normalizeComplaint(item));
        }
        const mergedComplaints = [...merged.values()];
        setComplaints(mergedComplaints);
        setUsers([currentUser]);
        setFacultyDirectory((facultyRes?.faculty || []).map(normalizeUser));
        const incomingNotifs = notifyNewComplaints(mergedComplaints);
        const ownUpdateNotifs = syncSubmitterNotifications(notifRes?.notifications || []);
        setNotifications(
          [...ownUpdateNotifs, ...incomingNotifs].sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )
        );
      } else if (currentUser.role === 'admin') {
        const [complaintsRes, staffRes, studentsRes] = await Promise.all([
          apiRequest('/api/admin/complaints'),
          apiRequest('/api/admin/staff'),
          apiRequest('/api/admin/students'),
        ]);
        const staffUsers = (staffRes?.staff || []).map(normalizeUser);
        const studentUsers = (studentsRes?.students || []).map(normalizeUser);
        const adminComplaints = (complaintsRes?.complaints || []).map(normalizeComplaint);
        setComplaints(adminComplaints);
        setFacultyDirectory(staffUsers);
        setUsers([...staffUsers, ...studentUsers]);
        setNotifications(notifyNewComplaints(adminComplaints));
      }
    } catch (err) {
      if (!silent) {
        console.error('Failed to sync UniDesk data from MongoDB:', err.message);
      }
    } finally {
      if (!silent) setDataLoading(false);
    }
  }, [currentUser, isAuthenticated, loadPublicData, notifyNewComplaints, syncSubmitterNotifications]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Auto-sync live complaints across open Student, Staff, and Admin portals (every 5s + tab focus)
  useEffect(() => {
    if (!isAuthenticated || !currentUser) return undefined;
    const silentSync = () => {
      if (document.visibilityState === 'visible') {
        refreshData({ silent: true });
      }
    };
    const intervalId = setInterval(silentSync, 5000);
    window.addEventListener('focus', silentSync);
    document.addEventListener('visibilitychange', silentSync);
    return () => {
      clearInterval(intervalId);
      window.removeEventListener('focus', silentSync);
      document.removeEventListener('visibilitychange', silentSync);
    };
  }, [currentUser, isAuthenticated, refreshData]);

  const replaceComplaint = useCallback((updated) => {
    const norm = normalizeComplaint(updated);
    if (!norm) return;
    setComplaints((prev) => {
      const exists = prev.some((c) => c.id === norm.id);
      return exists ? prev.map((c) => (c.id === norm.id ? norm : c)) : [norm, ...prev];
    });
  }, []);

  const createComplaint = useCallback(
    async (payload) => {
      const formData = new FormData();
      formData.append('title', payload.title.trim());
      formData.append('sector', payload.sector);
      formData.append('category', CATEGORY_MAP[payload.category] || payload.category);
      formData.append('department', payload.department);
      formData.append('description', payload.description.trim());
      formData.append('priority', payload.priority || 'Medium');
      formData.append('timeLimit', payload.timeLimit || 'Within 7 Days');
      if (payload.facultyId) {
        formData.append('facultyId', payload.facultyId);
      }
      if (payload.file) {
        formData.append('attachment', payload.file);
      }

      const data = await apiRequest('/api/complaints', {
        method: 'POST',
        body: formData,
      });
      if (data?.complaint) replaceComplaint(data.complaint);
      await refreshData();
      return normalizeComplaint(data.complaint);
    },
    [refreshData, replaceComplaint]
  );

  const updateComplaintStatus = useCallback(
    async (complaintId, newStatus, remarks) => {
      try {
        const mappedStatus = STATUS_TO_BACKEND[newStatus] || newStatus;
        const isAdmin = currentUser?.role === 'admin';
        const data = isAdmin
          ? await apiRequest(`/api/admin/complaints/${encodeURIComponent(complaintId)}`, {
              method: 'PUT',
              body: { status: mappedStatus, remarks },
            })
          : await apiRequest(
              `/api/staff/complaints/${encodeURIComponent(complaintId)}/status`,
              {
                method: 'PATCH',
                body: { status: mappedStatus, remarks },
              }
            );
        replaceComplaint(data.complaint);
        await refreshData();
        return { ok: true, complaint: normalizeComplaint(data.complaint) };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    },
    [currentUser?.role, refreshData, replaceComplaint]
  );

  const submitResolutionProof = useCallback(
    async (complaintId, { file, remarks, studentMessage, actionTaken, resolutionDate }) => {
      try {
        const formData = new FormData();
        if (file) formData.append('proof', file);
        formData.append('remarks', (remarks || '').trim());
        if (studentMessage && studentMessage.trim()) {
          formData.append('studentMessage', studentMessage.trim());
        }
        formData.append('actionTaken', (actionTaken || '').trim());
        formData.append('resolutionDate', resolutionDate || new Date().toISOString().slice(0, 10));

        const data = await apiRequest(
          `/api/staff/complaints/${encodeURIComponent(complaintId)}/proof`,
          { method: 'POST', body: formData }
        );
        replaceComplaint(data.complaint);
        await refreshData();
        return { ok: true, complaint: normalizeComplaint(data.complaint) };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    },
    [refreshData, replaceComplaint]
  );

  const verifyResolution = useCallback(
    async (complaintId, remarks) => {
      try {
        const data = await apiRequest(
          `/api/admin/complaints/${encodeURIComponent(complaintId)}/verify`,
          { method: 'POST', body: { decision: 'verify', remarks } }
        );
        replaceComplaint(data.complaint);
        await refreshData();
        return { ok: true, complaint: normalizeComplaint(data.complaint) };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    },
    [refreshData, replaceComplaint]
  );

  const rejectAndReopenResolution = useCallback(
    async (complaintId, remarks) => {
      try {
        const data = await apiRequest(
          `/api/admin/complaints/${encodeURIComponent(complaintId)}/verify`,
          { method: 'POST', body: { decision: 'reopen', remarks } }
        );
        replaceComplaint(data.complaint);
        await refreshData();
        return { ok: true, complaint: normalizeComplaint(data.complaint) };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    },
    [refreshData, replaceComplaint]
  );

  const studentReopenComplaint = useCallback(async () => {
    return { ok: false, error: 'Please contact Admin to reopen a resolved complaint.' };
  }, []);

  const sendComplaintMessage = useCallback(
    async (complaintId, message) => {
      try {
        const data = await apiRequest(
          `/api/complaints/${encodeURIComponent(complaintId)}/message`,
          {
            method: 'POST',
            body: { message: String(message || '').trim() },
          }
        );
        await refreshData({ silent: true });
        return { ok: true, data };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    },
    [refreshData]
  );

  const addComplaintRemark = useCallback(
    (complaintId, text) => sendComplaintMessage(complaintId, text),
    [sendComplaintMessage]
  );

  const assignComplaint = useCallback(
    async (complaintId, staffId, remarks) => {
      try {
        const data = await apiRequest(
          `/api/admin/complaints/${encodeURIComponent(complaintId)}/assign`,
          { method: 'PATCH', body: { staffId, remarks } }
        );
        const norm = normalizeComplaint(data.complaint);
        replaceComplaint(norm);
        await refreshData();
        return { id: staffId, name: norm.assignedStaffName || staffId };
      } catch {
        return null;
      }
    },
    [refreshData, replaceComplaint]
  );

  const updateComplaintPriority = useCallback(
    async (complaintId, newPriority) => {
      try {
        const data = await apiRequest(`/api/admin/complaints/${encodeURIComponent(complaintId)}`, {
          method: 'PUT',
          body: { priority: newPriority },
        });
        replaceComplaint(data.complaint);
        return { ok: true, complaint: normalizeComplaint(data.complaint) };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    },
    [replaceComplaint]
  );

  const addUser = useCallback(async (userData) => {
    const data = await apiRequest('/api/admin/staff', {
      method: 'POST',
      body: {
        staffId: userData.staffId || userData.id,
        name: userData.name,
        email: userData.email,
        password: userData.password,
        department: userData.department,
        designation: userData.designation,
        specialty: userData.specialty,
        phone: userData.phone,
        office: userData.office,
      },
    });
    const norm = normalizeUser(data?.staff);
    if (norm) setUsers((prev) => [norm, ...prev]);
    return norm;
  }, []);

  const updateUser = useCallback(
    async (userId, patch) => {
      const target = users.find((u) => u.id === userId);
      const isStudent = target?.role === 'student';
      const data = await apiRequest(
        isStudent
          ? `/api/admin/students/${encodeURIComponent(userId)}`
          : `/api/admin/staff/${encodeURIComponent(userId)}`,
        { method: 'PUT', body: patch }
      );
      const norm = normalizeUser(isStudent ? data?.student : data?.staff);
      if (norm) setUsers((prev) => prev.map((u) => (u.id === userId ? norm : u)));
      return norm;
    },
    [users]
  );

  const deleteUser = useCallback(
    async (userId) => {
      const target = users.find((u) => u.id === userId);
      const isStudent = target?.role === 'student';
      await apiRequest(
        isStudent
          ? `/api/admin/students/${encodeURIComponent(userId)}`
          : `/api/admin/staff/${encodeURIComponent(userId)}`,
        { method: 'DELETE' }
      );
      setUsers((prev) => prev.filter((u) => u.id !== userId));
    },
    [users]
  );

  const toggleUserStatus = useCallback(
    async (userId) => {
      const target = users.find((u) => u.id === userId);
      if (!target) return null;
      const nextStatus = target.status === 'Active' ? 'Inactive' : 'Active';
      return updateUser(userId, { status: nextStatus });
    },
    [updateUser, users]
  );

  const markNotificationRead = useCallback(
    async (notifId) => {
      const keys = getNotifStorageKeys();
      if (keys) {
        const readSet = new Set(readStorage(keys.read, []));
        readSet.add(notifId);
        writeStorage(keys.read, [...readSet].slice(-500));
      }
      setNotifications((prev) => prev.map((n) => (n.id === notifId ? { ...n, read: true } : n)));
    },
    [getNotifStorageKeys]
  );

  const markAllNotificationsRead = useCallback(async () => {
    const keys = getNotifStorageKeys();
    setNotifications((prev) => {
      if (keys) {
        const readSet = new Set(readStorage(keys.read, []));
        prev.forEach((n) => readSet.add(n.id));
        writeStorage(keys.read, [...readSet].slice(-500));
      }
      return prev.map((n) => ({ ...n, read: true }));
    });
  }, [getNotifStorageKeys]);

  const deleteNotification = useCallback(
    async (notifId) => {
      const keys = getNotifStorageKeys();
      if (keys) {
        const deletedSet = new Set(readStorage(keys.deleted, []));
        deletedSet.add(notifId);
        writeStorage(keys.deleted, [...deletedSet].slice(-500));
      }
      setNotifications((prev) => prev.filter((n) => n.id !== notifId));
    },
    [getNotifStorageKeys]
  );

  const updateSettings = useCallback(async (patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    return patch;
  }, []);

  const resetDemoData = useCallback(async () => {
    await refreshData();
  }, [refreshData]);

  // Authenticated tracking lookup (only the original submitter / assigned staff / admin can access)
  const trackComplaintPublic = useCallback(async (id) => {
    const data = await apiRequest(`/api/complaints/${encodeURIComponent(id.trim())}`);
    return normalizeComplaint(data.complaint);
  }, []);

  const getUserNotifications = useCallback(() => notifications, [notifications]);

  const managementList = useMemo(
    () =>
      currentUser?.role === 'admin'
        ? users.filter((u) => u.role === 'staff' || u.role === 'management')
        : facultyDirectory,
    [currentUser?.role, facultyDirectory, users]
  );
  const studentList = useMemo(() => users.filter((u) => u.role === 'student'), [users]);
  const awaitingVerificationList = useMemo(
    () => complaints.filter(isComplaintAwaitingVerification),
    [complaints]
  );

  const value = {
    users,
    staffList: managementList,
    managementList,
    facultyList: facultyDirectory,
    studentList,
    complaints,
    awaitingVerificationList,
    notifications,
    settings,
    publicStats,
    dataLoading,
    refreshData,
    createComplaint,
    updateComplaintStatus,
    submitResolutionProof,
    verifyResolution,
    rejectAndReopenResolution,
    studentReopenComplaint,
    addComplaintRemark,
    sendComplaintMessage,
    assignComplaint,
    updateComplaintPriority,
    addUser,
    updateUser,
    deleteUser,
    toggleUserStatus,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    getUserNotifications,
    updateSettings,
    resetDemoData,
    trackComplaintPublic,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
