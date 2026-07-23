import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import {
  ShieldAlert,
  ShieldCheck,
  Search,
  CheckCircle2,
  AlertOctagon,
  Clock,
  UserCheck
} from 'lucide-react';

export const BagVerificationView: React.FC = () => {
  const { students, bags, verifyBagQR } = useApp();

  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [unsafeItemCheckboxes, setUnsafeItemCheckboxes] = useState<string[]>([]);
  const [notesText, setNotesText] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const commonUnsafeItems = [
    'Scissors / Sharp Craft Metal',
    'Glass Bottles / Flasks',
    'Energy Drinks / Caffeinated Shots',
    'Unapproved Gaming Devices',
    'Lighter / Matches',
  ];

  const handleToggleUnsafeItem = (item: string) => {
    setUnsafeItemCheckboxes(prev =>
      prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]
    );
  };

  const handleRecordBagCheck = (status: 'checked' | 'flagged_unsafe') => {
    if (!selectedStudentId) return;
    verifyBagQR(
      selectedStudentId,
      status,
      status === 'flagged_unsafe' ? unsafeItemCheckboxes : [],
      notesText,
      'Officer Robert Miller'
    );
    setSelectedStudentId('');
    setUnsafeItemCheckboxes([]);
    setNotesText('');
  };

  const filteredBags = bags.filter(b => filterStatus === 'all' || b.status === filterStatus);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-amber-500" /> Bag Security & Safety Verification
        </h2>
        <p className="text-xs text-slate-500">
          Campus security inspection log for prohibited items and safety compliance.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Check Bag Form */}
        <div className="lg:col-span-5">
          <Card className="p-6">
            <h3 className="font-bold text-sm text-slate-900 mb-4 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-600" /> Inspect Student Bag
            </h3>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Select Student
                </label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 font-medium"
                >
                  <option value="">-- Choose Student --</option>
                  {students.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.id} - Class {s.class}-{s.section})
                    </option>
                  ))}
                </select>
              </div>

              {/* Unsafe Items Tagging */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">
                  Prohibited Items Check
                </label>
                <div className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  {commonUnsafeItems.map(item => (
                    <label key={item} className="flex items-center gap-2 cursor-pointer text-slate-700">
                      <input
                        type="checkbox"
                        checked={unsafeItemCheckboxes.includes(item)}
                        onChange={() => handleToggleUnsafeItem(item)}
                        className="rounded border-slate-300 text-rose-600 focus:ring-rose-500"
                      />
                      <span>{item}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Security Inspector Notes
                </label>
                <textarea
                  rows={2}
                  value={notesText}
                  onChange={(e) => setNotesText(e.target.value)}
                  placeholder="Optional inspection notes..."
                  className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 focus:outline-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => handleRecordBagCheck('checked')}
                  disabled={!selectedStudentId}
                  className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20"
                >
                  <CheckCircle2 className="w-4 h-4" /> Clear Bag
                </button>

                <button
                  onClick={() => handleRecordBagCheck('flagged_unsafe')}
                  disabled={!selectedStudentId}
                  className="py-2.5 px-3 bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 shadow-md shadow-rose-600/20"
                >
                  <AlertOctagon className="w-4 h-4" /> Flag Unsafe
                </button>
              </div>
            </div>
          </Card>
        </div>

        {/* Right: Inspection History Table */}
        <div className="lg:col-span-7 space-y-4">
          <Card>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <h3 className="font-bold text-sm text-slate-900">
                Inspection Audit History
              </h3>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-2.5 py-1 text-xs bg-slate-50 rounded-xl border border-slate-200"
              >
                <option value="all">All Records</option>
                <option value="checked">Cleared</option>
                <option value="flagged_unsafe">Flagged Unsafe</option>
              </select>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {filteredBags.map(b => (
                <div
                  key={b.id}
                  className={`p-3.5 rounded-xl border flex items-start justify-between text-xs ${
                    b.status === 'flagged_unsafe'
                      ? 'bg-rose-50/80 border-rose-200'
                      : 'bg-slate-50 border-slate-100'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">{b.studentName}</span>
                      <span className="text-slate-400">({b.studentId})</span>
                    </div>

                    <div className="text-slate-500 mt-0.5">
                      Class {b.class}-{b.section} • Inspected by <span className="font-semibold text-slate-700">{b.staffName}</span>
                    </div>

                    {b.unsafeItems && b.unsafeItems.length > 0 && (
                      <div className="mt-2 text-rose-700 font-semibold bg-rose-100/80 p-2 rounded-lg text-[11px]">
                        Prohibited Items: {b.unsafeItems.join(', ')}
                      </div>
                    )}
                  </div>

                  <div className="text-right shrink-0">
                    <Badge variant={b.status === 'flagged_unsafe' ? 'error' : 'success'}>
                      {b.status === 'flagged_unsafe' ? 'FLAGGED' : 'CLEARED'}
                    </Badge>
                    <span className="font-mono text-[10px] text-slate-400 block mt-1">
                      {new Date(b.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
