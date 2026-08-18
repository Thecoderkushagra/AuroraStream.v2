import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '@/components/Sidebar';

export const RootLayout: React.FC = () => {
  return (
    <div className="h-screen w-screen flex overflow-hidden bg-[#09090b] text-white">
      {/* Fixed Left Sidebar */}
      <Sidebar />

      {/* Main Scrollable Viewport taking full height */}
      <main className="flex-1 overflow-y-auto px-6 md:px-10 py-8 h-full bg-[#09090b]">
        <div className="max-w-7xl mx-auto w-full">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
