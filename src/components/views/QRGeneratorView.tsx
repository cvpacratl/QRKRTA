import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { QRCard } from '../ui/QRCard';
import { QrCode, Printer, CheckSquare, Square, Filter, Sparkles } from 'lucide-react';

export const QRGeneratorView: React.FC = () => {
  const { students, settings } = useApp();
  const [selectedClass, setSelectedClass] = useState('all');
  const [selectedStudents, setSelectedStudents] = useState<string[]>(students.map(s => s.id));

  const filteredStudents = students.filter(s => selectedClass === 'all' || s.class === selectedClass);

  const toggleSelectAll = () => {
    if (selectedStudents.length === filteredStudents.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(filteredStudents.map(s => s.id));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedStudents(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handlePrintBatch = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const cardsHtml = students
      .filter(s => selectedStudents.includes(s.id))
      .map(s => `
        <div style="width: 280px; padding: 16px; border: 2px solid #e2e8f0; border-radius: 16px; text-align: center; page-break-inside: avoid; background: white; margin: 10px;">
          <div style="font-size: 11px; font-weight: 800; color: #1e293b; text-transform: uppercase; margin-bottom: 8px;">${settings.schoolName}</div>
          <img src="${s.photoUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}" style="width: 60px; height: 60px; border-radius: 50%; object-fit: cover; border: 2px solid #2563eb; margin-bottom: 8px;" />
          <h3 style="font-size: 16px; font-weight: 700; margin: 0; color: #0f172a;">${s.name}</h3>
          <div style="font-size: 11px; font-weight: 600; color: #2563eb; margin: 2px 0 8px;">${s.id}</div>
          <div style="font-size: 11px; background: #f1f5f9; padding: 6px; border-radius: 6px; margin-bottom: 10px;">Class ${s.class}-${s.section} • Roll #${s.rollNumber}</div>
          <div style="display: inline-block; padding: 8px; border: 1px solid #cbd5e1; border-radius: 8px;">
            <svg width="100" height="100" viewBox="0 0 100 100">
              <rect width="100" height="100" fill="#000" />
            </svg>
          </div>
        </div>
      `).join('');

    printWindow.document.write(`
      <html>
        <head>
          <title>Bulk QR Student Passes Print - ${settings.schoolName}</title>
          <style>
            body { font-family: system-ui, sans-serif; display: flex; flex-wrap: wrap; justify-content: center; gap: 15px; padding: 20px; background: #f8fafc; }
            @media print { body { background: white; padding: 0; } }
          </style>
        </head>
        <body>
          ${cardsHtml}
          <script>
            window.onload = function() { window.print(); window.close(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Bulk QR Pass Generator
          </h2>
          <p className="text-xs text-slate-500">
            Generate and batch-print security passes for enrolled students.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleSelectAll}
            className="px-3.5 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors flex items-center gap-1.5 border border-slate-200"
          >
            {selectedStudents.length === filteredStudents.length ? <CheckSquare className="w-4 h-4 text-blue-600" /> : <Square className="w-4 h-4" />}
            Select All ({selectedStudents.length}/{filteredStudents.length})
          </button>

          <button
            onClick={handlePrintBatch}
            disabled={selectedStudents.length === 0}
            className="px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-xl shadow-md shadow-blue-600/20 flex items-center gap-1.5 transition-colors"
          >
            <Printer className="w-4 h-4" /> Print Selected ({selectedStudents.length})
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between text-xs">
        <div className="flex items-center gap-3">
          <span className="font-bold text-slate-700 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Filter Grade:
          </span>
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="px-3 py-1.5 bg-slate-50 text-slate-900 rounded-xl border border-slate-200"
          >
            <option value="all">All Classes</option>
            <option value="8">Class 8</option>
            <option value="9">Class 9</option>
            <option value="10">Class 10</option>
            <option value="11">Class 11</option>
          </select>
        </div>

        <div className="text-slate-500">
          Showing <span className="font-bold text-slate-900">{filteredStudents.length}</span> students ready for generation
        </div>
      </div>

      {/* Grid of Student Cards with Checkboxes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredStudents.map(student => {
          const isSelected = selectedStudents.includes(student.id);

          return (
            <div
              key={student.id}
              className={`relative rounded-3xl transition-all ${
                isSelected ? 'ring-2 ring-blue-500 shadow-md' : 'opacity-70 hover:opacity-100'
              }`}
            >
              <button
                onClick={() => toggleSelect(student.id)}
                className="absolute top-3 right-3 z-20 p-1.5 bg-white/90 hover:bg-white text-slate-800 rounded-xl shadow border border-slate-200"
              >
                {isSelected ? <CheckSquare className="w-4 h-4 text-blue-600" /> : <Square className="w-4 h-4 text-slate-400" />}
              </button>

              <QRCard
                student={student}
                schoolName={settings.schoolName}
                showActions={false}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
