import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { ToastContainer } from './components/ui/Toast';
import { QrCode } from 'lucide-react';

// Views
import { LoginView } from './components/views/LoginView';
import { DashboardView } from './components/views/DashboardView';
import { StudentsView } from './components/views/StudentsView';
import { QRGeneratorView } from './components/views/QRGeneratorView';
import { QRScannerView } from './components/views/QRScannerView';
import { ScanHistoryView } from './components/views/ScanHistoryView';

const LoadingScreen: React.FC = () => (
  <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
    <div className="w-16 h-16 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-500/20 mb-4 animate-bounce">
      <QrCode className="w-9 h-9" />
    </div>
    <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">QRKRTA</h1>
    <p className="text-xs text-slate-500 mt-1 max-w-sm">
      Smart QR-Based Student Tracking & Attendance System
    </p>
    <div className="mt-6 flex items-center gap-2 text-xs text-blue-600 font-semibold">
      <div className="w-2 h-2 rounded-full bg-blue-600 animate-ping" />
      <span>Initializing workspace...</span>
    </div>
  </div>
);

const MainAppContent: React.FC = () => {
  const { user, loading } = useAuth();
  const { activeTab } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <LoginView />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans transition-colors duration-200">
      {/* Top Navbar */}
      <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

      {/* Main App Workspace Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Navigation */}
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        {/* Main View Display Stage */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full flex flex-col justify-between">
          <div>
            {activeTab === 'dashboard' && <DashboardView />}
            {activeTab === 'students' && <StudentsView />}
            {activeTab === 'qr-generator' && <QRGeneratorView />}
            {activeTab === 'qr-scanner' && <QRScannerView />}
            {activeTab === 'scan-history' && <ScanHistoryView />}
          </div>

          {/* Footer Branding */}
          <footer className="mt-12 pt-6 border-t border-slate-200/60 text-center text-xs text-slate-400">
            <p className="font-semibold text-slate-600">
              QRKRTA — Smart QR-Based Student Tracking & Attendance System
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              © {new Date().getFullYear()} QRKRTA. All rights reserved.
            </p>
          </footer>
        </main>
      </div>

      {/* Floating Toast Alert Banner */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <MainAppContent />
      </AppProvider>
    </AuthProvider>
  );
}
