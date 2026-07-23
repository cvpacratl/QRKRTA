import React, { useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Student } from '../../types';
import { Download, Printer, ShieldCheck, ClipboardCheck, Utensils } from 'lucide-react';

interface QRCardProps {
  student: Student;
  schoolName?: string;
  showActions?: boolean;
}

export const QRCard: React.FC<QRCardProps> = ({
  student,
  schoolName = "Apex Heights Academy",
  showActions = true,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [activeQrTab, setActiveQrTab] = useState<'shirt' | 'bag' | 'lunch'>('shirt');

  // Exact JSON format required for each QR type
  const shirtPayload = JSON.stringify({ studentId: student.id, type: 'shirt' });
  const bagPayload = JSON.stringify({ studentId: student.id, type: 'bag' });
  const lunchPayload = JSON.stringify({ studentId: student.id, type: 'lunch' });

  const getActivePayload = () => {
    if (activeQrTab === 'shirt') return shirtPayload;
    if (activeQrTab === 'bag') return bagPayload;
    return lunchPayload;
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Student 3-in-1 QR Passes - ${student.name}</title>
          <style>
            body { font-family: system-ui, sans-serif; display: flex; justify-content: center; align-items: center; min-height: 100vh; margin: 0; background: #f8fafc; }
            .card { width: 480px; background: white; border-radius: 16px; border: 2px solid #e2e8f0; padding: 24px; text-align: center; box-shadow: 0 10px 25px rgba(0,0,0,0.1); }
            .header { font-size: 14px; font-weight: 800; color: #1e293b; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 12px; }
            .photo { width: 70px; height: 70px; border-radius: 50%; object-fit: cover; margin: 0 auto 10px; border: 3px solid #3b82f6; }
            .name { font-size: 18px; font-weight: 700; color: #0f172a; margin: 0; }
            .id { font-size: 12px; color: #2563eb; font-weight: 700; margin: 2px 0 12px; }
            .qr-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 16px; }
            .qr-box { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 12px; padding: 10px; text-align: center; }
            .qr-label { font-size: 10px; font-weight: 800; text-transform: uppercase; color: #334155; margin-bottom: 6px; }
            .footer { font-size: 10px; color: #94a3b8; margin-top: 16px; }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="header">${schoolName}</div>
            <img class="photo" src="${student.photoUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}" alt="${student.name}" />
            <h2 class="name">${student.name}</h2>
            <div class="id">ID: ${student.id} • Class ${student.class}-${student.section} • Roll #${student.rollNumber}</div>
            
            <div class="qr-grid">
              <div class="qr-box">
                <div class="qr-label">1. Shirt QR (Attendance)</div>
                <div style="background:white; padding:6px; border-radius:8px; display:inline-block;">
                  ${cardRef.current?.querySelector('.qr-shirt-svg')?.innerHTML || ''}
                </div>
              </div>
              <div class="qr-box">
                <div class="qr-label">2. Bag QR (Security)</div>
                <div style="background:white; padding:6px; border-radius:8px; display:inline-block;">
                  ${cardRef.current?.querySelector('.qr-bag-svg')?.innerHTML || ''}
                </div>
              </div>
              <div class="qr-box">
                <div class="qr-label">3. Lunch QR (Meals)</div>
                <div style="background:white; padding:6px; border-radius:8px; display:inline-block;">
                  ${cardRef.current?.querySelector('.qr-lunch-svg')?.innerHTML || ''}
                </div>
              </div>
            </div>

            <div class="footer">Official 3-in-1 QR Identification Card • Shirt | Bag | Lunch</div>
          </div>
          <script>
            window.onload = function() { window.print(); window.close(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleDownloadSVG = () => {
    const svg = cardRef.current?.querySelector(`.qr-${activeQrTab}-svg svg`);
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl = URL.createObjectURL(svgBlob);
    const downloadLink = document.createElement('a');
    downloadLink.href = svgUrl;
    downloadLink.download = `QR_${student.id}_${activeQrTab}_${student.name.replace(/\s+/g, '_')}.svg`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto">
      {/* 3-in-1 QR Pass Card */}
      <div
        ref={cardRef}
        className="w-full bg-white text-slate-900 rounded-3xl p-6 shadow-xl border border-slate-200 relative overflow-hidden"
      >
        {/* Top Banner */}
        <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-blue-500 via-amber-500 to-emerald-500" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-600" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              {schoolName}
            </span>
          </div>
          <span className="text-[10px] bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full font-bold uppercase">
            3-in-1 Pass
          </span>
        </div>

        {/* Student Info */}
        <div className="flex items-center gap-4 mb-4">
          <img
            src={student.photoUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
            alt={student.name}
            className="w-16 h-16 rounded-2xl object-cover border-2 border-blue-500/30 shadow-sm shrink-0"
          />
          <div>
            <h3 className="font-bold text-base text-slate-900">{student.name}</h3>
            <p className="text-xs font-bold text-blue-600">ID: {student.id}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Class {student.class}-{student.section} • Roll #{student.rollNumber}
            </p>
          </div>
        </div>

        {/* QR Selector Tabs */}
        <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1.5 rounded-xl border border-slate-200 text-[11px] font-bold mb-4">
          <button
            onClick={() => setActiveQrTab('shirt')}
            className={`py-2 rounded-lg flex items-center justify-center gap-1 transition-all ${
              activeQrTab === 'shirt'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <ClipboardCheck className="w-3.5 h-3.5" /> Shirt
          </button>
          <button
            onClick={() => setActiveQrTab('bag')}
            className={`py-2 rounded-lg flex items-center justify-center gap-1 transition-all ${
              activeQrTab === 'bag'
                ? 'bg-amber-600 text-white shadow'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" /> Bag
          </button>
          <button
            onClick={() => setActiveQrTab('lunch')}
            className={`py-2 rounded-lg flex items-center justify-center gap-1 transition-all ${
              activeQrTab === 'lunch'
                ? 'bg-emerald-600 text-white shadow'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <Utensils className="w-3.5 h-3.5" /> Lunch
          </button>
        </div>

        {/* Active QR Code Display */}
        <div className="flex flex-col items-center bg-slate-50 p-4 rounded-2xl border border-slate-200">
          <div className="text-center mb-2">
            <span className="text-xs font-extrabold uppercase text-slate-700">
              {activeQrTab === 'shirt' && '1. Shirt QR (Attendance)'}
              {activeQrTab === 'bag' && '2. School Bag QR (Security)'}
              {activeQrTab === 'lunch' && '3. Lunch Bag QR (Meal Pass)'}
            </span>
          </div>

          <div className={`qr-${activeQrTab}-svg bg-white p-3.5 rounded-2xl shadow-sm border border-slate-200 my-1`}>
            <QRCodeSVG
              value={getActivePayload()}
              size={140}
              level="H"
              includeMargin={false}
            />
          </div>

          <div className="text-[10px] font-mono text-slate-600 mt-2 bg-slate-100 px-3 py-1 rounded-lg border border-slate-200">
            {getActivePayload()}
          </div>
        </div>

        {/* Hidden render containers for print */}
        <div className="hidden">
          <div className="qr-shirt-svg">
            <QRCodeSVG value={shirtPayload} size={100} level="H" />
          </div>
          <div className="qr-bag-svg">
            <QRCodeSVG value={bagPayload} size={100} level="H" />
          </div>
          <div className="qr-lunch-svg">
            <QRCodeSVG value={lunchPayload} size={100} level="H" />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      {showActions && (
        <div className="flex items-center gap-3 mt-4">
          <button
            onClick={handleDownloadSVG}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl transition-colors"
          >
            <Download className="w-4 h-4" /> SVG ({activeQrTab.toUpperCase()})
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md transition-colors"
          >
            <Printer className="w-4 h-4" /> Print All 3 QRs
          </button>
        </div>
      )}
    </div>
  );
};
