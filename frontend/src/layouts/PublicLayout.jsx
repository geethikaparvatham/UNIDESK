import React from 'react';
import { Outlet } from 'react-router-dom';
import { PublicNavbar } from '../components/layout/PublicNavbar.jsx';
import { PublicFooter } from '../components/layout/PublicFooter.jsx';

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <PublicNavbar />
      <main className="flex-1" style={{ paddingTop: '78px' }}>
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  );
}
