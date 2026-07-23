import React from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  QrCode,
  ScanLine,
  History
} from 'lucide-react';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { activeTab, setActiveTab } = useApp();
  const { user } = useAuth();

  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
    },
    {
      id: 'students',
      label: 'Students',
      icon: Users,
    },
    {
      id: 'qr-generator',
      label: 'QR Generator',
      icon: QrCode,
    },
    {
      id: 'qr-scanner',
      label: 'QR Scanner',
      icon: ScanLine,
      badge: 'Live',
    },
    {
      id: 'scan-history',
      label: 'Scan History',
      icon: History,
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside className={`w-64 bg-slate-50 border-r border-slate-200/80 flex flex-col h-screen sticky top-0 z-40 shrink-0 transition-transform lg:translate-x-0 ${
        isOpen ? 'fixed inset-y-0 left-0 z-50 translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        {/* Brand Header */}
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-md shadow-blue-500/20 shrink-0">
            Q
          </div>
          <div className="min-w-0">
            <span className="font-bold text-lg tracking-tight text-slate-900 truncate block">
              QRKRTA
            </span>
            <span className="text-[10px] text-slate-400 font-semibold tracking-tight block truncate">
              Smart QR Attendance
            </span>
          </div>
        </div>

        {/* Nav List */}
        <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  if (onClose) onClose();
                }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl font-medium text-sm transition-all ${
                  isActive
                    ? 'bg-white text-blue-700 shadow-sm border border-slate-200/80 font-bold'
                    : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>

                {item.badge && (
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-blue-100 text-blue-700 rounded-full">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* User Card */}
        <div className="p-4 mb-4">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 text-slate-800 shadow-sm text-sm">
            <p className="text-slate-400 text-xs font-medium">Logged in as</p>
            <p className="font-bold text-slate-900 truncate mt-0.5">{user?.name || "Administrator"}</p>
            <p className="text-[10px] text-blue-600 font-bold uppercase tracking-wider mt-1">Role: {user?.role || 'admin'}</p>
          </div>
        </div>
      </aside>
    </>
  );
};
