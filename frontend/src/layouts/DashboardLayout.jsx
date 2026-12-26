import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar.jsx';
import { TopNavbar } from '../components/layout/TopNavbar.jsx';
import { MobileBottomNav } from '../components/layout/MobileBottomNav.jsx';
import { ConfirmDialog } from '../components/ui/Modal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export function DashboardLayout() {
  const { currentUser, logout } = useAuth();
  const { getUserNotifications, awaitingVerificationList } = useData();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const unreadCount = getUserNotifications(currentUser).filter((n) => !n.read).length;
  const verificationCount = awaitingVerificationList.length;

  const handleConfirmLogout = () => {
    logout();
    toast.info('Signed out', 'You have been securely logged out of UniDesk.');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F3F6FF] via-[#F7F5FF] to-[#EBF0FF] flex overflow-x-hidden">
      <Sidebar
        role={currentUser?.role}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((v) => !v)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        unreadCount={unreadCount}
        verificationCount={verificationCount}
        onRequestLogout={() => setLogoutOpen(true)}
      />

      <div
        className={`flex flex-1 flex-col min-w-0 transition-all duration-200 ${
          collapsed ? 'lg:pl-[88px]' : 'lg:pl-[330px]'
        }`}
      >
        <TopNavbar
          onOpenMobileMenu={() => setMobileOpen(true)}
          onRequestLogout={() => setLogoutOpen(true)}
        />
        <main className="flex-1 p-4 pb-24 sm:p-6 md:pb-8 lg:p-9 xl:px-12 max-w-[1800px] w-full mx-auto min-w-0">
          <Outlet />
        </main>
      </div>

      <MobileBottomNav
        role={currentUser?.role}
        verificationCount={verificationCount}
        onOpenMenu={() => setMobileOpen(true)}
      />

      <ConfirmDialog
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        onConfirm={handleConfirmLogout}
        title="Sign out of UniDesk?"
        message="You will be returned to the login screen. All your submitted complaints and updates remain saved safely."
        confirmLabel="Sign Out"
        cancelLabel="Stay Signed In"
        variant="warning"
      />
    </div>
  );
}
