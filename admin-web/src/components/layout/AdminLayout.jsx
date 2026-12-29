import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { useRealtimeSync } from '../../hooks/useRealtimeSync';

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  useRealtimeSync(true);

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-[#F5F7FA] flex">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 h-[100dvh] min-w-0 min-h-0 flex flex-col overflow-hidden">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="main-scroll flex-1 min-h-0 p-4 sm:p-6 overflow-y-auto overflow-x-hidden">
          <div className="mx-auto max-w-[1600px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
