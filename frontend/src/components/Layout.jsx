import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { Menu, ChevronRight } from 'lucide-react';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-dark-950 text-dark-100 font-sans">
      {/* Sidebar navigation */}
      <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />

      {/* Main workspace */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile Header */}
        <header className="flex h-16 items-center justify-between border-b border-dark-800 bg-dark-900 px-6 lg:hidden">
          <div className="flex items-center gap-3">
            <button
              onClick={toggleSidebar}
              className="rounded-lg p-1.5 text-dark-400 hover:bg-dark-800 hover:text-white"
            >
              <Menu size={24} />
            </button>
            <span className="text-lg font-bold text-white">VisionDecor AI</span>
          </div>
        </header>

        {/* Viewport content area */}
        <main className="flex-1 overflow-y-auto bg-dark-950 p-6 lg:p-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
