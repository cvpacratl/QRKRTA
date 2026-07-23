import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../ui/Card';
import { BarChart3, Download, Printer, Filter, Calendar } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import Papa from 'papaparse';

export const ReportsView: React.FC = () => {
  const { students, attendance, bags, lunch } = useApp();
  const [activeReportTab, setActiveReportTab] = useState<'attendance' | 'bags' | 'lunch'>('attendance');

  // Attendance class comparison data
  const attendanceByClass = [
    { class: 'Class 8', present: 2, absent: 1 },
    { class: 'Class 9', present: 2, absent: 1 },
    { class: 'Class 10', present: 3, absent: 1 },
    { class: 'Class 11', present: 2, absent: 0 },
  ];

  // Bag inspection chart
  const bagStatsData = [
    { name: 'Cleared Bags', value: bags.filter(b => b.status === 'checked').length, color: '#10b981' },
    { name: 'Flagged Unsafe', value: bags.filter(b => b.status === 'flagged_unsafe').length, color: '#f43f5e' },
  ];

  // Export full audit report
  const handleExportFullReport = () => {
    const csvData = students.map(s => {
      const att = attendance.find(a => a.studentId === s.id);
      const bg = bags.find(b => b.studentId === s.id);
      const ln = lunch.find(l => l.studentId === s.id);

      return {
        'Student ID': s.id,
        'Name': s.name,
        'Class': `${s.class}-${s.section}`,
        'Roll': s.rollNumber,
        'Attendance Status': att?.status || 'absent',
        'Check-In Time': att?.scanTime || 'N/A',
        'Bag Inspection': bg?.status || 'pending',
        'Unsafe Items': bg?.unsafeItems?.join('; ') || 'None',
        'Lunch Status': ln?.status || 'pending',
      };
    });

    const csvString = Papa.unparse(csvData);
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Master_School_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-12 print:p-0 print:bg-white">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600" /> Comprehensive System Reports
          </h2>
          <p className="text-xs text-slate-500">
            Exportable analytics for attendance, safety compliance, and cafeteria logistics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrintReport}
            className="px-3.5 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors flex items-center gap-1.5 border border-slate-200/80"
          >
            <Printer className="w-4 h-4" /> Print Report
          </button>

          <button
            onClick={handleExportFullReport}
            className="px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md shadow-blue-600/20 flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-4 h-4" /> Export CSV Master
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 text-xs font-bold print:hidden">
        <button
          onClick={() => setActiveReportTab('attendance')}
          className={`px-4 py-2 rounded-xl transition-colors ${
            activeReportTab === 'attendance'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-500 hover:bg-slate-100'
          }`}
        >
          Attendance Analytics
        </button>
        <button
          onClick={() => setActiveReportTab('bags')}
          className={`px-4 py-2 rounded-xl transition-colors ${
            activeReportTab === 'bags'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-500 hover:bg-slate-100'
          }`}
        >
          Bag Safety Audit
        </button>
        <button
          onClick={() => setActiveReportTab('lunch')}
          className={`px-4 py-2 rounded-xl transition-colors ${
            activeReportTab === 'lunch'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-500 hover:bg-slate-100'
          }`}
        >
          Lunch Distribution
        </button>
      </div>

      {/* Report Tab Contents */}
      {activeReportTab === 'attendance' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <h3 className="font-bold text-sm text-slate-900 mb-4">
              Attendance Distribution by Grade Level
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={attendanceByClass}>
                  <XAxis dataKey="class" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderColor: '#e2e8f0',
                      borderRadius: '12px',
                      color: '#0f172a',
                      fontSize: '12px',
                      boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                    }}
                  />
                  <Bar dataKey="present" fill="#10b981" name="Present" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="absent" fill="#f43f5e" name="Absent" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card>
            <h3 className="font-bold text-sm text-slate-900 mb-2">
              Recent Attendance Log Summary
            </h3>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1 text-xs">
              {attendance.map(a => (
                <div key={a.id} className="p-2.5 bg-slate-50 rounded-xl flex items-center justify-between border border-slate-100">
                  <div>
                    <span className="font-bold text-slate-900">{a.studentName}</span>
                    <span className="text-slate-400 text-[11px] ml-1">({a.class}-{a.section})</span>
                  </div>
                  <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded ${
                    a.status === 'present' ? 'bg-emerald-100 text-emerald-800' : a.status === 'late' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                  }`}>
                    {a.status} ({a.scanTime})
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {activeReportTab === 'bags' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <h3 className="font-bold text-sm text-slate-900 mb-4">
              Security Inspection Safety Ratio
            </h3>
            <div className="h-60 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={bagStatsData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} dataKey="value" paddingAngle={5}>
                    {bagStatsData.map((e, idx) => (
                      <Cell key={idx} fill={e.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', fontSize: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card>
            <h3 className="font-bold text-sm text-slate-900 mb-2">
              Prohibited Items Confiscated
            </h3>
            <div className="space-y-2 text-xs">
              {bags.filter(b => b.status === 'flagged_unsafe').map(b => (
                <div key={b.id} className="p-3 bg-rose-50 border border-rose-200 rounded-xl">
                  <div className="font-bold text-rose-900">{b.studentName} ({b.studentId})</div>
                  <div className="text-[11px] text-rose-700 mt-0.5 font-semibold">
                    Items: {b.unsafeItems?.join(', ')}
                  </div>
                </div>
              ))}
              {bags.filter(b => b.status === 'flagged_unsafe').length === 0 && (
                <p className="text-slate-400 text-center py-8">No security flags raised.</p>
              )}
            </div>
          </Card>
        </div>
      )}

      {activeReportTab === 'lunch' && (
        <Card>
          <h3 className="font-bold text-sm text-slate-900 mb-3">
            Today's Meal Delivery Verification Audit
          </h3>
          <div className="space-y-2 max-h-80 overflow-y-auto pr-1 text-xs">
            {lunch.map(l => (
              <div key={l.id} className="p-2.5 bg-slate-50 rounded-xl flex items-center justify-between border border-slate-100">
                <div>
                  <span className="font-bold text-slate-900">{l.studentName}</span>
                  <span className="text-slate-400 text-[11px] ml-1.5">Meal: {l.mealType}</span>
                </div>
                <span className="font-mono text-emerald-600 font-bold">
                  Delivered at {new Date(l.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};
