import React from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../ui/Card';
import {
  Users,
  ClipboardCheck,
  Utensils,
  ShieldCheck,
  ScanLine,
  UserPlus,
  ArrowUpRight,
  Sparkles,
  Activity,
  History
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export const DashboardView: React.FC = () => {
  const { getDashboardStats, setActiveTab, scanHistory } = useApp();
  const stats = getDashboardStats();

  // Weekly attendance trend chart data
  const weeklyData = [
    { day: 'Mon', present: 92, absent: 5, late: 3 },
    { day: 'Tue', present: 95, absent: 3, late: 2 },
    { day: 'Wed', present: 88, absent: 8, late: 4 },
    { day: 'Thu', present: 94, absent: 4, late: 2 },
    { day: 'Fri (Today)', present: stats.presentToday, absent: stats.absentToday, late: stats.lateToday },
  ];

  // Pie Chart for Today's Attendance
  const pieData = [
    { name: 'Present', value: stats.presentToday, color: '#10b981' },
    { name: 'Late', value: stats.lateToday, color: '#f59e0b' },
    { name: 'Absent', value: stats.absentToday, color: '#f43f5e' },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 rounded-3xl p-6 sm:p-8 text-white shadow-lg shadow-blue-500/10">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-semibold backdrop-blur-sm mb-3">
              <Sparkles className="w-3.5 h-3.5" /> Real-time Campus Intelligence
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Good Morning, Administrator
            </h2>
            <p className="text-blue-100 text-xs sm:text-sm mt-1 max-w-xl">
              QRKRTA active — Smart QR-Based Student Tracking & Attendance System. {stats.attendancePercentage}% student presence recorded today.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setActiveTab('qr-scanner')}
              className="px-4 py-2.5 bg-white text-blue-700 hover:bg-blue-50 rounded-xl font-bold text-xs shadow-md flex items-center gap-2 transition-all"
            >
              <ScanLine className="w-4 h-4" /> Open Scanner Kiosk
            </button>
            <button
              onClick={() => setActiveTab('students')}
              className="px-4 py-2.5 bg-blue-700/80 hover:bg-blue-800 text-white rounded-xl font-bold text-xs border border-blue-400/30 flex items-center gap-2 transition-all"
            >
              <UserPlus className="w-4 h-4" /> Manage Students
            </button>
          </div>
        </div>
      </div>

      {/* 5 Core Metric Cards as Required */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* 1. Total Students */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Students</span>
            <div className="p-2 bg-blue-50 rounded-xl text-blue-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold text-slate-900">{stats.totalStudents}</h3>
            <p className="text-[11px] text-slate-400 mt-1">Enrolled & Active</p>
          </div>
        </div>

        {/* 2. Today's Attendance */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Today's Attendance</span>
            <div className="p-2 bg-emerald-50 rounded-xl text-emerald-600">
              <ClipboardCheck className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <h3 className="text-2xl font-extrabold text-slate-900">{stats.presentToday}</h3>
              <span className="text-xs font-bold text-emerald-600">({stats.attendancePercentage}%)</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">{stats.absentToday} Absent • {stats.lateToday} Late</p>
          </div>
        </div>

        {/* 3. Bag Verified Today */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Bag Verified Today</span>
            <div className="p-2 bg-amber-50 rounded-xl text-amber-600">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold text-slate-900">{stats.bagsCheckedToday}</h3>
            <p className="text-[11px] text-slate-400 mt-1">Security Inspections</p>
          </div>
        </div>

        {/* 4. Lunch Delivered Today */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Lunch Delivered Today</span>
            <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600">
              <Utensils className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold text-slate-900">{stats.lunchDeliveredToday}</h3>
            <p className="text-[11px] text-slate-400 mt-1">Meals Verified</p>
          </div>
        </div>

        {/* 5. Recent Scans */}
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white p-5 rounded-3xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-blue-100 uppercase tracking-wider">Recent Scans</span>
            <div className="p-2 bg-white/10 rounded-xl text-white">
              <History className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold text-white">{scanHistory.length}</h3>
            <p className="text-[11px] text-blue-200 mt-1">Total Scan Events Recorded</p>
          </div>
        </div>
      </section>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Trend Line Chart */}
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Weekly Attendance Trends</h3>
              <p className="text-xs text-slate-500">Presence vs Absenteeism over the past 5 school days</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyData}>
                <XAxis dataKey="day" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e2e8f0',
                    borderRadius: '12px',
                    color: '#0f172a',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                    fontSize: '12px',
                  }}
                />
                <Line type="monotone" dataKey="present" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} name="Present %" />
                <Line type="monotone" dataKey="late" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} name="Late" />
                <Line type="monotone" dataKey="absent" stroke="#f43f5e" strokeWidth={2} dot={{ r: 3 }} name="Absent" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Attendance Breakdown Donut Chart */}
        <Card>
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-bold text-slate-900 text-base">Today's Distribution</h3>
            <span className="text-xs font-semibold text-slate-400">Total: {stats.totalStudents}</span>
          </div>

          <div className="h-52 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e2e8f0',
                    borderRadius: '12px',
                    color: '#0f172a',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div className="flex justify-around pt-2 border-t border-slate-100 text-xs">
            {pieData.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-slate-600 font-medium">{item.name}: {item.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Real-time Activity Stream */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-blue-500 animate-pulse" />
            <h3 className="font-bold text-slate-900 text-base">Recent Scans</h3>
          </div>
          <button
            onClick={() => setActiveTab('scan-history')}
            className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-0.5"
          >
            View Full Scan Log <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
          {scanHistory.length > 0 ? (
            scanHistory.slice(0, 6).map(log => (
              <div
                key={log.id}
                className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg font-bold text-[10px] uppercase ${
                    log.action === 'attendance' ? 'bg-emerald-100 text-emerald-700' :
                    log.action === 'bag' ? 'bg-amber-100 text-amber-700' :
                    'bg-indigo-100 text-indigo-700'
                  }`}>
                    {log.action}
                  </div>
                  <div>
                    <span className="font-bold text-slate-900">{log.studentName}</span>
                    <span className="text-slate-400 ml-1.5">({log.studentId} • Class {log.class}-{log.section})</span>
                    <p className="text-[11px] text-slate-500 mt-0.5">{log.details}</p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-mono text-slate-500 text-[11px] block">{log.timestamp}</span>
                  <span className="font-extrabold text-[10px] text-blue-600 uppercase">{log.status}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-slate-400 text-xs">
              No scans recorded yet. Use the <button onClick={() => setActiveTab('qr-scanner')} className="text-blue-600 underline font-semibold">QR Scanner</button> to scan student QRs!
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};
