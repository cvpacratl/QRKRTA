import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { Card } from '../ui/Card';
import { Modal } from '../ui/Modal';
import {
  Bell,
  Plus,
  Search,
  CheckCircle2,
  Trash2,
  Megaphone,
  ShieldAlert,
  Info,
  Calendar
} from 'lucide-react';
import { UserRole } from '../../types';

export const NotificationsView: React.FC = () => {
  const { notifications, addNotification, markNotificationRead, clearAllNotifications } = useApp();
  const { user, role } = useAuth();

  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [titleInput, setTitleInput] = useState('');
  const [messageInput, setMessageInput] = useState('');
  const [typeInput, setTypeInput] = useState<'announcement' | 'alert' | 'system' | 'security'>('announcement');
  const [targetRoleInput, setTargetRoleInput] = useState<UserRole | 'all'>('all');

  const filtered = notifications.filter(n => {
    const matchesSearch = n.title.toLowerCase().includes(search.toLowerCase()) || n.message.toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType === 'all' || n.type === filterType;
    return matchesSearch && matchesType;
  });

  const handleCreateAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleInput || !messageInput) return;
    addNotification({
      title: titleInput,
      message: messageInput,
      type: typeInput,
      targetRole: targetRoleInput,
      authorName: user?.name || 'Administrator',
    });
    setTitleInput('');
    setMessageInput('');
    setIsAddOpen(false);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Bell className="w-5 h-5 text-blue-600" /> System Announcements & Alerts
          </h2>
          <p className="text-xs text-slate-500">
            Broadcasting alerts and campus notifications to faculty, staff, and guardians.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {notifications.length > 0 && (
            <button
              onClick={clearAllNotifications}
              className="px-3.5 py-2 text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl transition-colors flex items-center gap-1.5 border border-rose-200"
            >
              <Trash2 className="w-4 h-4" /> Clear All
            </button>
          )}

          {(role === 'admin' || role === 'teacher') && (
            <button
              onClick={() => setIsAddOpen(true)}
              className="px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md shadow-blue-600/20 flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-4 h-4" /> Post Broadcast
            </button>
          )}
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notifications..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 text-slate-900 rounded-xl border border-slate-200 focus:outline-none"
          />
        </div>

        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-3 py-2 bg-slate-50 text-slate-900 rounded-xl border border-slate-200 font-medium"
        >
          <option value="all">All Types</option>
          <option value="announcement">Announcements</option>
          <option value="security">Security Alerts</option>
          <option value="system">System Updates</option>
        </select>
      </div>

      {/* Notification Stream List */}
      <div className="space-y-3">
        {filtered.map(n => (
          <div
            key={n.id}
            onClick={() => markNotificationRead(n.id)}
            className={`p-4 rounded-2xl border shadow-sm transition-all cursor-pointer ${
              n.read
                ? 'bg-white border-slate-200 opacity-80'
                : 'bg-blue-50/80 border-blue-200'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className={`p-2.5 rounded-xl shrink-0 mt-0.5 ${
                  n.type === 'security' ? 'bg-rose-100 text-rose-700' :
                  n.type === 'announcement' ? 'bg-blue-100 text-blue-700' :
                  'bg-indigo-100 text-indigo-700'
                }`}>
                  {n.type === 'security' ? <ShieldAlert className="w-5 h-5" /> : <Megaphone className="w-5 h-5" />}
                </div>

                <div>
                  <h4 className="font-bold text-slate-900 text-sm leading-snug">
                    {n.title}
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {n.message}
                  </p>
                  <div className="flex items-center gap-3 mt-2 text-[10px] text-slate-400 font-medium">
                    <span>Posted by <strong className="text-slate-600">{n.authorName}</strong></span>
                    <span>•</span>
                    <span>{n.date}</span>
                  </div>
                </div>
              </div>

              {!n.read && (
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse shrink-0" title="Unread" />
              )}
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400 text-xs">
            No notification records available.
          </div>
        )}
      </div>

      {/* Broadcast Announcement Modal */}
      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Post Campus Announcement Broadcast"
        maxWidth="md"
      >
        <form onSubmit={handleCreateAnnouncement} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Announcement Headline *
            </label>
            <input
              type="text"
              required
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              placeholder="e.g. Mid-Term Security & QR Gate Inspection"
              className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Notice Type
              </label>
              <select
                value={typeInput}
                onChange={(e) => setTypeInput(e.target.value as any)}
                className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200"
              >
                <option value="announcement">General Announcement</option>
                <option value="security">Security Alert</option>
                <option value="system">System Maintenance</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Target Audience
              </label>
              <select
                value={targetRoleInput}
                onChange={(e) => setTargetRoleInput(e.target.value as any)}
                className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200"
              >
                <option value="all">Everyone (All Roles)</option>
                <option value="teacher">Faculty & Teachers Only</option>
                <option value="staff">Security & Staff Only</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Message Content *
            </label>
            <textarea
              rows={3}
              required
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              placeholder="Full announcement message text..."
              className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAddOpen(false)}
              className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-md shadow-blue-600/20"
            >
              Publish Broadcast
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
