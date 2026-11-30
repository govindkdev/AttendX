import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '@/components/common/Sidebar';

export const SuperAdminLayout: React.FC = () => {
  return (
    <div className="flex min-h-screen bg-[#070B14] text-[#F8FAFC]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 bg-radial-glow overflow-y-auto">
        <main className="flex-1 p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
