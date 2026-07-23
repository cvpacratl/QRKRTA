import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AttendanceStatus } from '../../types';
import { Modal } from '../ui/Modal';
import {
  ClipboardCheck,
  Calendar,
  Filter,
  Download,
  UserCheck,
  UserX,
  Clock,
  Edit,
  CheckCircle2,
  XCircle,
  FileSpreadsheet
} from 'lucide-react';
import Papa from 'papaparse';

export const AttendanceView: React.FC = () => {
  const { students, attendance, markAttendanceManual } = useApp();

  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  // Late reason popup state
  const [lateModalStudentId, setLateModalStudentId] = useState<string | null>(null);
  const [lateReasonText, setLateReasonText] = useState('');

  // Filter students
  const filteredStudents = students.filter(s => selectedClass === 'all' || s.class === selectedClass);

  // Map student attendance for selected date
  const getStudentAttendance = (studentId: string) => {
    return attendance.find(a => a.studentId === studentId && a.date === selectedDate);
  };

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    if (status === 'late') {
      setLateModalStudentId(studentId);
      setLateReasonText('School Bus Traffic Delay');
    } else {
      markAttendanceManual(studentId, status);
    }
  };

  const handleSaveLateReason = (e: React.FormEvent) => {
    e.preventDefault();
    if (lateModalStudentId) {
      markAttendanceManual(lateModalStudentId, 'late', lateReasonText);
      setLateModalStudentId(null);
    }
  };

  // Export Attendance CSV
  const handleExportCSV = () => {
    const csvData = filteredStudents.map(s => {
      const record = getStudentAttendance(s.id);
      return {
        'Date': selectedDate,
        'Student ID': s.id,
        'Full Name': s.name,
        'Class': `${s.class}-${s.section}`,
        'Roll Number': s.rollNumber,
        'Status': record?.status || 'absent',
        'Check-In Time': record?.scanTime || 'N/A',
        'Method': record?.method || 'N/A',
        'Late Reason': record?.lateReason || '',
      };
    });

    const csvString = Papa.unparse(csvData);
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Attendance_Report_${selectedDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Daily Attendance Ledger
          </h2>
          <p className="text-xs text-slate-500">
            Real-time entry verification and manual status adjustments.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-md shadow-emerald-600/20 flex items-center gap-1.5 transition-colors self-start sm:self-auto"
        >
          <Download className="w-4 h-4" /> Export Attendance CSV
        </button>
      </div>

      {/* Date & Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-slate-700 font-bold">
            <Calendar className="w-4 h-4 text-blue-600" /> Date:
          </div>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-1.5 bg-slate-50 text-slate-900 rounded-xl border border-slate-200 font-medium focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-3">
          <span className="font-bold text-slate-700 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Filter Class:
          </span>
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="px-3 py-1.5 bg-slate-50 text-slate-900 rounded-xl border border-slate-200 font-medium"
          >
            <option value="all">All Classes</option>
            <option value="8">Class 8</option>
            <option value="9">Class 9</option>
            <option value="10">Class 10</option>
            <option value="11">Class 11</option>
          </select>
        </div>
      </div>

      {/* Attendance Matrix Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 uppercase font-bold">
              <tr>
                <th className="px-5 py-3.5">Student</th>
                <th className="px-5 py-3.5">Class & Roll</th>
                <th className="px-5 py-3.5">Check-In Time</th>
                <th className="px-5 py-3.5">Verification Method</th>
                <th className="px-5 py-3.5">Notes / Late Reason</th>
                <th className="px-5 py-3.5 text-center">Status Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.map(student => {
                const record = getStudentAttendance(student.id);
                const currentStatus = record?.status || 'absent';

                return (
                  <tr key={student.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={student.photoUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
                          alt={student.name}
                          className="w-9 h-9 rounded-full object-cover border border-slate-200"
                        />
                        <div>
                          <div className="font-bold text-slate-900">{student.name}</div>
                          <div className="text-[10px] text-blue-600 font-mono">{student.id}</div>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-3.5 font-semibold text-slate-700">
                      Class {student.class}-{student.section} • Roll #{student.rollNumber}
                    </td>

                    <td className="px-5 py-3.5 font-mono text-slate-600">
                      {record?.scanTime || '—'}
                    </td>

                    <td className="px-5 py-3.5">
                      <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded ${
                        record?.method === 'qr' ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {record?.method || 'None'}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 text-slate-500 max-w-xs truncate">
                      {record?.lateReason || '—'}
                    </td>

                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => handleStatusChange(student.id, 'present')}
                          className={`px-3 py-1 rounded-lg font-bold text-xs transition-all ${
                            currentStatus === 'present'
                              ? 'bg-emerald-600 text-white shadow-md'
                              : 'bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                          }`}
                        >
                          Present
                        </button>

                        <button
                          onClick={() => handleStatusChange(student.id, 'late')}
                          className={`px-3 py-1 rounded-lg font-bold text-xs transition-all ${
                            currentStatus === 'late'
                              ? 'bg-amber-600 text-white shadow-md'
                              : 'bg-slate-100 text-slate-600 hover:bg-amber-50 hover:text-amber-700'
                          }`}
                        >
                          Late
                        </button>

                        <button
                          onClick={() => handleStatusChange(student.id, 'absent')}
                          className={`px-3 py-1 rounded-lg font-bold text-xs transition-all ${
                            currentStatus === 'absent'
                              ? 'bg-rose-600 text-white shadow-md'
                              : 'bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-700'
                          }`}
                        >
                          Absent
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Late Reason Modal */}
      <Modal
        isOpen={!!lateModalStudentId}
        onClose={() => setLateModalStudentId(null)}
        title="Specify Late Arrival Reason"
        maxWidth="sm"
      >
        <form onSubmit={handleSaveLateReason} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Late Reason Note
            </label>
            <input
              type="text"
              required
              value={lateReasonText}
              onChange={(e) => setLateReasonText(e.target.value)}
              placeholder="e.g. Traffic delay, Doctor note, Family emergency..."
              className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setLateModalStudentId(null)}
              className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold shadow-md shadow-amber-600/20"
            >
              Mark Late
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
