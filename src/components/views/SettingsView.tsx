import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { Card } from '../ui/Card';
import { Modal } from '../ui/Modal';
import { Badge } from '../ui/Badge';
import {
  Settings,
  School,
  Database,
  Users,
  ShieldCheck,
  KeyRound,
  RotateCcw,
  Save,
  Moon,
  Sun
} from 'lucide-react';
import { INITIAL_USERS } from '../../lib/mockData';

export const SettingsView: React.FC = () => {
  const { settings, updateSettings, resetAllDataToDefault, showToast } = useApp();
  const { user } = useAuth();

  const [schoolName, setSchoolName] = useState(settings.schoolName);
  const [address, setAddress] = useState(settings.address);
  const [phone, setPhone] = useState(settings.phone);
  const [principalName, setPrincipalName] = useState(settings.principalName);
  const [academicYear, setAcademicYear] = useState(settings.academicYear);

  const [passOld, setPassOld] = useState('');
  const [passNew, setPassNew] = useState('');

  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  const handleSaveSchoolInfo = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      schoolName,
      address,
      phone,
      principalName,
      academicYear,
    });
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passOld || !passNew) return;
    showToast('Password Updated', 'Your security password has been changed.', 'success');
    setPassOld('');
    setPassNew('');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <Settings className="w-5 h-5 text-blue-600" /> School & System Configuration
        </h2>
        <p className="text-xs text-slate-500">
          Manage institution details, system backup/restore, and user account credentials.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: School Profile Form */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="p-6">
            <h3 className="font-bold text-sm text-slate-900 mb-4 flex items-center gap-2">
              <School className="w-4 h-4 text-blue-600" /> Institution Profile
            </h3>

            <form onSubmit={handleSaveSchoolInfo} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  School Name
                </label>
                <input
                  type="text"
                  required
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Principal Name
                  </label>
                  <input
                    type="text"
                    required
                    value={principalName}
                    onChange={(e) => setPrincipalName(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Academic Year
                  </label>
                  <input
                    type="text"
                    required
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Campus Address
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Contact Phone
                </label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-md shadow-blue-600/20 flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" /> Save Profile Details
                </button>
              </div>
            </form>
          </Card>

          {/* System Data Maintenance */}
          <Card className="p-6">
            <h3 className="font-bold text-sm text-slate-900 mb-2 flex items-center gap-2">
              <Database className="w-4 h-4 text-amber-500" /> Database Backup & Reset
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Reset state or restore clean mock dataset records.
            </p>

            <div className="flex items-center justify-between p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs">
              <div>
                <span className="font-bold text-amber-900">Factory Data Reset</span>
                <p className="text-[11px] text-amber-700 mt-0.5">
                  Restores 12 default students, attendance logs, and notifications.
                </p>
              </div>
              <button
                onClick={() => setIsResetConfirmOpen(true)}
                className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl shadow-sm flex items-center gap-1 shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Data
              </button>
            </div>
          </Card>
        </div>

        {/* Right Column: User Management & Password */}
        <div className="lg:col-span-5 space-y-6">
          {/* Active System Accounts */}
          <Card className="p-6">
            <h3 className="font-bold text-sm text-slate-900 mb-3 flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-600" /> Authorized System Users
            </h3>

            <div className="space-y-3">
              {INITIAL_USERS.map(usr => (
                <div
                  key={usr.uid}
                  className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={usr.avatarUrl}
                      alt={usr.name}
                      className="w-9 h-9 rounded-full object-cover border border-slate-200"
                    />
                    <div>
                      <div className="font-bold text-slate-900">{usr.name}</div>
                      <div className="text-[11px] text-slate-400">{usr.email}</div>
                    </div>
                  </div>

                  <Badge variant={usr.role === 'admin' ? 'purple' : usr.role === 'teacher' ? 'info' : 'neutral'}>
                    {usr.role}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>

          {/* Password Change */}
          <Card className="p-6">
            <h3 className="font-bold text-sm text-slate-900 mb-3 flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-emerald-600" /> Account Security Credentials
            </h3>

            <form onSubmit={handlePasswordChange} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Current Password</label>
                <input
                  type="password"
                  required
                  value={passOld}
                  onChange={(e) => setPassOld(e.target.value)}
                  placeholder="••••••••"
                  className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">New Password</label>
                <input
                  type="password"
                  required
                  value={passNew}
                  onChange={(e) => setPassNew(e.target.value)}
                  placeholder="••••••••"
                  className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold transition-colors"
              >
                Update Password
              </button>
            </form>
          </Card>
        </div>
      </div>

      {/* Reset Confirmation Modal */}
      <Modal
        isOpen={isResetConfirmOpen}
        onClose={() => setIsResetConfirmOpen(false)}
        title="Confirm Factory Reset"
        maxWidth="sm"
      >
        <div className="space-y-4 text-xs">
          <p className="text-slate-600">
            Are you sure you want to reset all students, attendance, and scanner log history back to default seed data?
          </p>

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setIsResetConfirmOpen(false)}
              className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                resetAllDataToDefault();
                setIsResetConfirmOpen(false);
              }}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold shadow-md shadow-rose-600/20"
            >
              Confirm Reset
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
