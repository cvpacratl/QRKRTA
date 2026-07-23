import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { History, Search, Trash2, Filter, QrCode, ClipboardCheck, ShieldAlert, Utensils } from 'lucide-react';

export const ScanHistoryView: React.FC = () => {
  const { scanHistory, clearScanHistory } = useApp();
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('all');

  const filteredLogs = scanHistory.filter(log => {
    const matchesSearch =
      log.studentName.toLowerCase().includes(search.toLowerCase()) ||
      log.studentId.toLowerCase().includes(search.toLowerCase()) ||
      (log.details && log.details.toLowerCase().includes(search.toLowerCase()));
    
    const matchesAction = actionFilter === 'all' || log.action === actionFilter;

    return matchesSearch && matchesAction;
  });

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'attendance':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-100 text-blue-800">
            <ClipboardCheck className="w-3.5 h-3.5" /> Shirt (Attendance)
          </span>
        );
      case 'bag':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-100 text-amber-800">
            <ShieldAlert className="w-3.5 h-3.5" /> Bag Security
          </span>
        );
      case 'lunch':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-100 text-emerald-800">
            <Utensils className="w-3.5 h-3.5" /> Lunch Delivery
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-800">
            <QrCode className="w-3.5 h-3.5" /> {action}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <History className="w-5 h-5 text-blue-600" /> QR Scan Logs & History
          </h2>
          <p className="text-xs text-slate-500">
            Comprehensive audit log of all Shirt, Bag, and Lunch QR scans recorded.
          </p>
        </div>

        {scanHistory.length > 0 && (
          <button
            onClick={clearScanHistory}
            className="px-3.5 py-2 text-xs font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-xl transition-colors flex items-center gap-1.5 border border-rose-200"
          >
            <Trash2 className="w-4 h-4" /> Clear Scan History
          </button>
        )}
      </div>

      {/* Search & Filter */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name, ID, or scan details..."
            className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 text-slate-900 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 text-slate-900 rounded-xl border border-slate-200 focus:outline-none"
          >
            <option value="all">All QR Types</option>
            <option value="attendance">Shirt (Attendance)</option>
            <option value="bag">Bag Security</option>
            <option value="lunch">Lunch Delivery</option>
          </select>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 uppercase font-bold">
              <tr>
                <th className="px-5 py-3.5">Student Details</th>
                <th className="px-5 py-3.5">Class / Roll</th>
                <th className="px-5 py-3.5">QR Type</th>
                <th className="px-5 py-3.5">Scan Result</th>
                <th className="px-5 py-3.5">Details</th>
                <th className="px-5 py-3.5 text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.map(log => (
                <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="font-bold text-slate-900">{log.studentName}</div>
                    <div className="text-[11px] font-semibold text-blue-600">{log.studentId}</div>
                  </td>
                  <td className="px-5 py-3.5 font-medium text-slate-700">
                    Class {log.class}-{log.section} (#{log.section})
                  </td>
                  <td className="px-5 py-3.5">
                    {getActionBadge(log.action)}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="font-extrabold text-slate-800 uppercase">
                      {log.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-slate-500">
                    {log.details || 'Scanned successfully'}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono font-semibold text-slate-600">
                    {log.timestamp}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredLogs.length === 0 && (
          <div className="p-12 text-center text-slate-400 text-xs">
            No scan history records found. Perform scans using the QR Scanner kiosk.
          </div>
        )}
      </div>
    </div>
  );
};
