import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout.jsx';
import { DashboardLayout } from '../layouts/DashboardLayout.jsx';
import { ProtectedRoute } from './ProtectedRoute.jsx';

import { LandingPage } from '../pages/public/LandingPage.jsx';
import { PublicTrackPage } from '../pages/public/PublicTrackPage.jsx';

import { LoginPage } from '../pages/auth/LoginPage.jsx';
import { AdminLoginPage } from '../pages/auth/AdminLoginPage.jsx';
import { StaffLoginPage } from '../pages/auth/StaffLoginPage.jsx';
import { RegisterPage } from '../pages/auth/RegisterPage.jsx';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage.jsx';

import { StudentDashboard } from '../pages/student/StudentDashboard.jsx';
import { SubmitComplaintPage } from '../pages/student/SubmitComplaintPage.jsx';
import { MyComplaintsPage } from '../pages/student/MyComplaintsPage.jsx';
import { TrackComplaintPage } from '../pages/student/TrackComplaintPage.jsx';

import { ManagementDashboard } from '../pages/management/ManagementDashboard.jsx';
import { ManagementComplaintsPage } from '../pages/management/ManagementComplaintsPage.jsx';

import { AdminDashboard } from '../pages/admin/AdminDashboard.jsx';
import { AdminVerificationQueuePage } from '../pages/admin/AdminVerificationQueuePage.jsx';
import { AdminComplaintsPage } from '../pages/admin/AdminComplaintsPage.jsx';
import { AdminPerformancePage } from '../pages/admin/AdminPerformancePage.jsx';
import { StaffManagementPage } from '../pages/admin/StaffManagementPage.jsx';
import { StudentManagementPage } from '../pages/admin/StudentManagementPage.jsx';
import { ReportsAnalyticsPage } from '../pages/admin/ReportsAnalyticsPage.jsx';
import { AdminSettingsPage } from '../pages/admin/AdminSettingsPage.jsx';

import { ComplaintDetailPage } from '../pages/shared/ComplaintDetailPage.jsx';
import { NotificationsPage } from '../pages/shared/NotificationsPage.jsx';
import { ProfilePage } from '../pages/shared/ProfilePage.jsx';
import { NotFoundPage } from '../pages/shared/NotFoundPage.jsx';

export function AppRoutes() {
  return (
    <Routes>
      {/* Public Site */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/track"
          element={
            <ProtectedRoute allowedRoles={['student', 'staff', 'management', 'admin']}>
              <PublicTrackPage />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Auth Pages (Staff & Admin self-registration disabled) */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/admin-login" element={<AdminLoginPage />} />
      <Route path="/admin-register" element={<Navigate to="/login?role=admin" replace />} />
      <Route path="/staff-login" element={<StaffLoginPage />} />
      <Route path="/staff-register" element={<Navigate to="/staff-login" replace />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      {/* Student Portal */}
      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="submit" element={<SubmitComplaintPage />} />
        <Route path="complaints" element={<MyComplaintsPage />} />
        <Route path="complaints/:id" element={<ComplaintDetailPage />} />
        <Route path="track" element={<TrackComplaintPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>

      {/* Management Portal */}
      <Route
        path="/management"
        element={
          <ProtectedRoute allowedRoles={['management', 'staff']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<ManagementDashboard />} />
        <Route path="submit" element={<SubmitComplaintPage />} />
        <Route path="complaints" element={<ManagementComplaintsPage mode="all" />} />
        <Route path="academic" element={<ManagementComplaintsPage mode="Academic" />} />
        <Route path="non-academic" element={<ManagementComplaintsPage mode="Non-Academic" />} />
        <Route path="history" element={<ManagementComplaintsPage mode="history" />} />
        <Route path="complaints/:id" element={<ComplaintDetailPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>

      {/* Seamless redirect for legacy /staff routes */}
      <Route path="/staff/*" element={<Navigate to="/management/dashboard" replace />} />

      {/* Admin Monitoring Portal */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="verification" element={<AdminVerificationQueuePage />} />
        <Route path="complaints" element={<AdminComplaintsPage sector="All" />} />
        <Route path="academic" element={<AdminComplaintsPage sector="Academic" />} />
        <Route path="non-academic" element={<AdminComplaintsPage sector="Non-Academic" />} />
        <Route path="complaints/:id" element={<ComplaintDetailPage />} />
        <Route path="performance" element={<AdminPerformancePage />} />
        <Route path="staff" element={<StaffManagementPage />} />
        <Route path="students" element={<StudentManagementPage />} />
        <Route path="reports" element={<ReportsAnalyticsPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
