import React from 'react';
import { Student } from '../../types';
import { Badge } from './Badge';
import { QrCode, Edit, Trash2, Phone, UserCheck, ShieldAlert } from 'lucide-react';

interface StudentCardProps {
  student: Student;
  onViewQR: (student: Student) => void;
  onEdit: (student: Student) => void;
  onDelete: (id: string) => void;
}

export const StudentCard: React.FC<StudentCardProps> = ({
  student,
  onViewQR,
  onEdit,
  onDelete,
}) => {
  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
      <div>
        {/* Top bar with status & QR action */}
        <div className="flex items-center justify-between mb-3">
          <Badge variant={student.status === 'active' ? 'success' : student.status === 'suspended' ? 'error' : 'neutral'}>
            {student.status}
          </Badge>
          <button
            onClick={() => onViewQR(student)}
            className="p-1.5 text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors flex items-center gap-1 text-xs font-semibold"
            title="View QR Pass"
          >
            <QrCode className="w-4 h-4" /> Pass
          </button>
        </div>

        {/* Student Avatar & Identity */}
        <div className="flex items-center gap-3.5 mb-4">
          <img
            src={student.photoUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
            alt={student.name}
            className="w-14 h-14 rounded-2xl object-cover border border-slate-200 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <h4 className="font-bold text-slate-900 truncate text-base leading-snug">
              {student.name}
            </h4>
            <p className="text-xs font-semibold text-blue-600">
              {student.id}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              Class <span className="font-semibold text-slate-700">{student.class}-{student.section}</span> • Roll <span className="font-semibold text-slate-700">#{student.rollNumber}</span>
            </p>
          </div>
        </div>

        {/* Guardian Contact info */}
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs text-slate-600 mb-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-slate-400 text-[10px] uppercase tracking-wider font-medium">Guardian</span>
            <span className="font-semibold text-slate-800">{student.guardianName}</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-500">
            <Phone className="w-3.5 h-3.5 text-slate-400" />
            <span>{student.guardianPhone}</span>
          </div>
        </div>
      </div>

      {/* Footer Action buttons */}
      <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
        <button
          onClick={() => onEdit(student)}
          className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors flex items-center gap-1 text-xs font-medium"
        >
          <Edit className="w-3.5 h-3.5" /> Edit
        </button>
        <button
          onClick={() => onDelete(student.id)}
          className="p-2 text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition-colors flex items-center gap-1 text-xs font-medium"
        >
          <Trash2 className="w-3.5 h-3.5" /> Delete
        </button>
      </div>
    </div>
  );
};
