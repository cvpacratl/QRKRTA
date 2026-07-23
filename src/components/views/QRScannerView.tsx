import React, { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner, Html5QrcodeScanType } from 'html5-qrcode';
import { useApp } from '../../context/AppContext';
import { Card } from '../ui/Card';
import {
  ScanLine,
  Camera,
  ClipboardCheck,
  ShieldAlert,
  Utensils,
  CheckCircle2,
  XCircle,
  Volume2,
  VolumeX,
  Sparkles,
  Zap
} from 'lucide-react';

export const QRScannerView: React.FC = () => {
  const {
    students,
    markAttendanceQR,
    verifyBagQR,
    deliverLunchQR,
    scanHistory,
    clearScanHistory,
    showToast
  } = useApp();

  const [scanMode, setScanMode] = useState<'attendance' | 'bag' | 'lunch'>('attendance');
  const [manualIdInput, setManualIdInput] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [lastScannedResult, setLastScannedResult] = useState<{
    studentName: string;
    studentId: string;
    status: string;
    success: boolean;
    time: string;
  } | null>(null);

  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  // Play audio ping feedback
  const playAudioFeedback = (success: boolean) => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (success) {
        osc.frequency.setValueAtTime(880, audioCtx.currentTime); // A5 note
        gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.15);
      } else {
        osc.frequency.setValueAtTime(220, audioCtx.currentTime); // A3 note
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
      }
    } catch (e) {
      // Audio context silenced or blocked
    }
  };

  const processScanData = (scannedText: string) => {
    let studentId = scannedText.trim();
    let effectiveType = scanMode;

    // Parse JSON payload if encoded in QR
    try {
      if (scannedText.startsWith('{')) {
        const parsed = JSON.parse(scannedText);
        if (parsed.studentId) studentId = parsed.studentId;
        else if (parsed.id) studentId = parsed.id;

        if (parsed.type) {
          if (parsed.type === 'shirt') effectiveType = 'attendance';
          else if (parsed.type === 'bag') effectiveType = 'bag';
          else if (parsed.type === 'lunch') effectiveType = 'lunch';
        }
      }
    } catch (e) {
      // plain text string ID
    }

    const student = students.find(
      s => s.id.toLowerCase() === studentId.toLowerCase() || s.id.endsWith(studentId)
    );

    let res = { success: false, message: 'Invalid Student QR Code' };

    if (effectiveType === 'attendance') {
      res = markAttendanceQR(studentId, 'Shirt QR Scanner');
    } else if (effectiveType === 'bag') {
      res = verifyBagQR(studentId, 'checked', undefined, undefined, 'Bag Security Scanner');
    } else if (effectiveType === 'lunch') {
      res = deliverLunchQR(studentId, 'Lunch Counter Scanner', 'Standard Meal');
    }

    playAudioFeedback(res.success);

    setLastScannedResult({
      studentName: student?.name || studentId,
      studentId: student?.id || studentId,
      status: res.message,
      success: res.success,
      time: new Date().toLocaleTimeString(),
    });
  };

  useEffect(() => {
    // Initialize html5-qrcode scanner element
    const scanner = new Html5QrcodeScanner(
      'qr-reader-container',
      {
        fps: 10,
        qrbox: { width: 220, height: 220 },
        supportedScanTypes: [Html5QrcodeScanType.SCAN_TYPE_CAMERA],
        rememberLastUsedCamera: true,
      },
      /* verbose= */ false
    );

    scanner.render(
      (decodedText) => {
        processScanData(decodedText);
      },
      (_errorMessage) => {
        // frame scan skip error
      }
    );

    scannerRef.current = scanner;

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(err => console.error(err));
      }
    };
  }, [scanMode]);

  const handleTestClickStudent = (id: string) => {
    processScanData(id);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualIdInput.trim()) return;
    processScanData(manualIdInput);
    setManualIdInput('');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <ScanLine className="w-5 h-5 text-blue-600 animate-pulse" /> Live Optical QR Kiosk
          </h2>
          <p className="text-xs text-slate-500">
            Automated attendance marking, bag security checks, and meal pass verification.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 hover:bg-slate-200 transition-colors"
            title="Toggle Scan Audio Chime"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-600" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
            {soundEnabled ? 'Sound On' : 'Muted'}
          </button>
        </div>
      </div>

      {/* Mode Selector Tabs */}
      <div className="grid grid-cols-3 gap-3 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 max-w-xl mx-auto text-xs font-bold">
        <button
          onClick={() => setScanMode('attendance')}
          className={`py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all ${
            scanMode === 'attendance'
              ? 'bg-blue-600 text-white shadow-md'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ClipboardCheck className="w-4 h-4" /> Attendance
        </button>

        <button
          onClick={() => setScanMode('bag')}
          className={`py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all ${
            scanMode === 'bag'
              ? 'bg-amber-600 text-white shadow-md'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ShieldAlert className="w-4 h-4" /> Bag Check
        </button>

        <button
          onClick={() => setScanMode('lunch')}
          className={`py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all ${
            scanMode === 'lunch'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Utensils className="w-4 h-4" /> Lunch Delivery
        </button>
      </div>

      {/* Main Scanner Container & Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Camera Scanner Feed */}
        <div className="lg:col-span-7 space-y-4">
          <Card className="p-6 text-center">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-blue-600" /> Camera Optical Sensor
              </span>
              <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded font-bold uppercase text-[10px]">
                Ready: {scanMode.toUpperCase()}
              </span>
            </div>

            {/* html5-qrcode mount point */}
            <div className="bg-slate-900 rounded-2xl p-4 overflow-hidden border border-slate-800 shadow-inner max-w-sm mx-auto">
              <div id="qr-reader-container" className="w-full text-white" />
            </div>

            <p className="text-[11px] text-slate-500 mt-3">
              Hold the student's QR pass directly in front of the camera lens for instant scanning.
            </p>
          </Card>

          {/* Quick Test Click Simulation Panel */}
          <Card>
            <h4 className="font-bold text-xs text-slate-900 mb-2 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-500" /> One-Click Test Scan Simulation
            </h4>
            <p className="text-[11px] text-slate-500 mb-3">
              Click any student below to simulate an instant optical scan event in <span className="font-bold uppercase text-blue-600">{scanMode}</span> mode:
            </p>

            <div className="flex flex-wrap gap-2">
              {students.slice(0, 8).map(st => (
                <button
                  key={st.id}
                  onClick={() => handleTestClickStudent(st.id)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 rounded-xl text-xs font-semibold transition-all border border-slate-200"
                >
                  {st.name.split(' ')[0]} ({st.id})
                </button>
              ))}
            </div>

            {/* Manual ID Input Form */}
            <form onSubmit={handleManualSubmit} className="mt-4 pt-3 border-t border-slate-100 flex gap-2">
              <input
                type="text"
                value={manualIdInput}
                onChange={(e) => setManualIdInput(e.target.value)}
                placeholder="Or type Student ID (e.g. STU-1001)..."
                className="flex-1 px-3 py-1.5 text-xs bg-slate-50 rounded-xl border border-slate-200 focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-sm"
              >
                Scan ID
              </button>
            </form>
          </Card>
        </div>

        {/* Right: Last Scan Feedback & Session Stream */}
        <div className="lg:col-span-5 space-y-4">
          {/* Last Scan Status Highlight */}
          {lastScannedResult && (
            <div className={`p-5 rounded-2xl border shadow-md transition-all animate-fade-in ${
              lastScannedResult.success
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}>
              <div className="flex items-start gap-3">
                {lastScannedResult.success ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Latest Scan Event ({lastScannedResult.time})
                  </div>
                  <h3 className="font-bold text-base leading-snug mt-0.5">
                    {lastScannedResult.studentName}
                  </h3>
                  <p className="text-xs mt-1 font-medium opacity-90">
                    {lastScannedResult.status}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Session History Feed */}
          <Card className="h-96 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                <span className="font-bold text-xs text-slate-900 uppercase tracking-wider">
                  Active Kiosk Stream ({scanHistory.length})
                </span>
                {scanHistory.length > 0 && (
                  <button
                    onClick={clearScanHistory}
                    className="text-[11px] text-slate-400 hover:text-slate-600"
                  >
                    Clear Feed
                  </button>
                )}
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {scanHistory.map(log => (
                  <div
                    key={log.id}
                    className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-900">{log.studentName}</span>
                      <span className="text-slate-400 text-[11px] ml-1">({log.class}-{log.section})</span>
                      <div className="text-[10px] text-slate-500">{log.details}</div>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-[10px] text-slate-400 block">{log.timestamp}</span>
                      <span className="font-extrabold text-[10px] text-blue-600 uppercase">{log.status}</span>
                    </div>
                  </div>
                ))}
                {scanHistory.length === 0 && (
                  <div className="text-center py-12 text-slate-400 text-xs">
                    Kiosk ready. Scan a student QR pass above.
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
