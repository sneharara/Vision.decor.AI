import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Sparkles, 
  ShoppingBag, 
  LogOut, 
  Home, 
  User as UserIcon,
  Layers,
  ShieldCheck
} from 'lucide-react';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    {
      name: 'Dashboard',
      path: '/dashboard',
      icon: LayoutDashboard
    },
    {
      name: 'Design Generator',
      path: '/generate',
      icon: Sparkles
    },
    {
      name: 'Recommended Products',
      path: '/products',
      icon: ShoppingBag
    }
  ];

  if (user?.role === 'admin') {
    navItems.push({
      name: 'Admin Panel',
      path: '/admin',
      icon: ShieldCheck
    });
  }

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-dark-950/80 backdrop-blur-sm lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar container */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-dark-800 bg-dark-900 transition-transform duration-300 ease-in-out lg:static lg:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Header/Logo */}
        <div className="flex h-16 items-center justify-between px-6 border-b border-dark-800">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-gradient-to-tr from-brand-600 to-violet-500 p-2 text-white">
              <Layers size={20} />
            </div>
            <span className="text-xl font-bold tracking-wider text-white font-sans">
              VisionDecor <span className="bg-gradient-to-r from-brand-400 to-violet-400 bg-clip-text text-transparent">AI</span>
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5 px-4 py-6 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => {
                  if (window.innerWidth < 1024) toggleSidebar();
                }}
                className={({ isActive }) => `
                  flex items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200
                  ${isActive 
                    ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/20' 
                    : 'text-dark-400 hover:bg-dark-800 hover:text-white'}
                `}
              >
                <Icon size={18} />
                {item.name}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer / Profile details */}
        <div className="border-t border-dark-800 p-4">
          {user && (
            <div className="flex items-center gap-3 rounded-xl bg-dark-950 p-3 mb-3 border border-dark-800">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500/10 text-brand-400 font-semibold border border-brand-500/20">
                {user.name ? user.name[0].toUpperCase() : 'U'}
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="truncate text-xs font-semibold text-white">{user.name}</p>
                <p className="truncate text-[10px] text-dark-400">{user.email}</p>
              </div>
            </div>
          )}

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-400 hover:bg-red-500/5 hover:text-red-300 transition-colors"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
