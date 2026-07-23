import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import {
  Search,
  LogOut,
  Shield,
  GraduationCap,
  Briefcase,
  Check,
  Sparkles,
  Menu
} from 'lucide-react';
import { UserRole } from '../../types';

interface NavbarProps {
  onToggleSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const { user, logout, switchRoleDemo } = useAuth();
  const { activeTab, setActiveTab } = useApp();

  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const currentRole = user?.role || 'admin';

  const titleMap: Record<string, string> = {
    dashboard: "Dashboard Overview",
    students: "Student Records & Enrollment",
    'qr-generator': "3-in-1 QR Pass Generator",
    'qr-scanner': "Optical QR Code Scanner",
    'scan-history': "QR Scan Audit Logs & History",
  };

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setActiveTab('students');
  };

  const todayDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <header className="h-20 bg-white border-b border-slate-200/80 px-6 sm:px-8 flex items-center justify-between sticky top-0 z-30 transition-colors">
      <div className="flex items-center gap-4">
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            className="p-2 lg:hidden bg-slate-100 rounded-full text-slate-600 hover:bg-slate-200"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <div className="flex flex-col">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight leading-tight">
            {titleMap[activeTab] || "Dashboard Overview"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            {todayDate}
          </p>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Search Input */}
        <form onSubmit={handleGlobalSearch} className="relative hidden md:block">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search student..."
            className="pl-10 pr-4 py-2 bg-slate-100 border-none rounded-full text-sm w-56 lg:w-64 focus:ring-2 focus:ring-blue-500 text-slate-800 placeholder-slate-400 outline-none transition-all"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-2.5 pointer-events-none" />
        </form>

        {/* Demo Role Switcher */}
        <div className="relative">
          <button
            onClick={() => setShowRoleMenu(!showRoleMenu)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
            title="Demo Role Switcher"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span className="capitalize">{currentRole}</span>
          </button>

          {showRoleMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-2xl shadow-xl py-2 z-50 text-xs">
              <div className="px-3 py-1.5 font-bold text-slate-400 text-[10px] uppercase tracking-wider">
                Switch User Role
              </div>
              {[
                { r: 'admin', label: 'Admin (Administrator)', icon: Shield },
                { r: 'teacher', label: 'Teacher (Prof. Thorne)', icon: GraduationCap },
                { r: 'staff', label: 'Staff (Security Guard)', icon: Briefcase },
              ].map(({ r, label, icon: Icon }) => (
                <button
                  key={r}
                  onClick={() => {
                    switchRoleDemo(r as UserRole);
                    setShowRoleMenu(false);
                  }}
                  className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-slate-50 ${
                    currentRole === r ? 'font-bold text-blue-600' : 'text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-slate-400" />
                    <span>{label}</span>
                  </div>
                  {currentRole === r && <Check className="w-3.5 h-3.5 text-blue-600" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* User Profile Avatar */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2 p-0.5 rounded-full hover:ring-2 hover:ring-blue-500 transition-all"
          >
            <img
              src={user?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
              alt={user?.name || 'User'}
              className="w-9 h-9 rounded-full object-cover border border-slate-200"
            />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-2xl shadow-xl p-3 z-50 text-xs">
              <div className="pb-3 border-b border-slate-100 mb-2">
                <p className="font-bold text-slate-900 text-sm leading-tight">{user?.name}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{user?.email}</p>
                <span className="inline-block mt-1.5 px-2 py-0.5 bg-blue-100 text-blue-700 rounded-md font-bold uppercase text-[10px]">
                  Role: {currentRole}
                </span>
              </div>
              <button
                onClick={() => {
                  logout();
                  setShowProfileMenu(false);
                }}
                className="w-full text-left py-2 px-2 hover:bg-rose-50 rounded-lg flex items-center gap-2 text-rose-600 font-semibold"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
