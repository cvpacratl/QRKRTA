import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Student,
  AttendanceRecord,
  BagCheckRecord,
  LunchRecord,
  NotificationItem,
  SchoolSettings,
  DashboardStats,
  AttendanceStatus,
  BagStatus,
  LunchStatus
} from '../types';
import {
  INITIAL_STUDENTS,
  INITIAL_ATTENDANCE,
  INITIAL_BAG_CHECKS,
  INITIAL_LUNCH_RECORDS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SCHOOL_SETTINGS
} from '../lib/mockData';

interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

interface ScanLog {
  id: string;
  studentId: string;
  studentName: string;
  class: string;
  section: string;
  action: 'attendance' | 'bag' | 'lunch';
  status: string;
  timestamp: string;
  details?: string;
}

interface AppContextType {
  // Navigation active tab
  activeTab: string;
  setActiveTab: (tab: string) => void;

  // Students
  students: Student[];
  addStudent: (student: Omit<Student, 'id' | 'createdAt'>) => void;
  updateStudent: (id: string, updated: Partial<Student>) => void;
  deleteStudent: (id: string) => void;
  importStudentsCSV: (imported: Student[]) => void;

  // Attendance
  attendance: AttendanceRecord[];
  markAttendanceQR: (studentId: string, recordedBy?: string) => { success: boolean; message: string; record?: AttendanceRecord };
  markAttendanceManual: (studentId: string, status: AttendanceStatus, lateReason?: string, recordedBy?: string) => void;

  // Bags Inspection
  bags: BagCheckRecord[];
  verifyBagQR: (studentId: string, status: BagStatus, unsafeItems?: string[], notes?: string, staffName?: string) => { success: boolean; message: string };

  // Lunch Delivery
  lunch: LunchRecord[];
  deliverLunchQR: (studentId: string, deliveredBy?: string, mealType?: string) => { success: boolean; message: string };

  // Notifications
  notifications: NotificationItem[];
  addNotification: (notif: Omit<NotificationItem, 'id' | 'date' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  clearAllNotifications: () => void;

  // Settings
  settings: SchoolSettings;
  updateSettings: (newSettings: Partial<SchoolSettings>) => void;
  resetAllDataToDefault: () => void;

  // Real-time Scan Session History
  scanHistory: ScanLog[];
  clearScanHistory: () => void;

  // Stats
  getDashboardStats: () => DashboardStats;

  // Toast System
  toasts: ToastMessage[];
  showToast: (title: string, description?: string, type?: ToastMessage['type']) => void;
  removeToast: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'qr_school_app_state_v1';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_students`);
    return saved ? JSON.parse(saved) : INITIAL_STUDENTS;
  });

  const [attendance, setAttendance] = useState<AttendanceRecord[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_attendance`);
    return saved ? JSON.parse(saved) : INITIAL_ATTENDANCE;
  });

  const [bags, setBags] = useState<BagCheckRecord[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_bags`);
    return saved ? JSON.parse(saved) : INITIAL_BAG_CHECKS;
  });

  const [lunch, setLunch] = useState<LunchRecord[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_lunch`);
    return saved ? JSON.parse(saved) : INITIAL_LUNCH_RECORDS;
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_notifs`);
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  const [settings, setSettings] = useState<SchoolSettings>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_settings`);
    return saved ? JSON.parse(saved) : INITIAL_SCHOOL_SETTINGS;
  });

  const [scanHistory, setScanHistory] = useState<ScanLog[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Sync state to local storage
  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_students`, JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_attendance`, JSON.stringify(attendance));
  }, [attendance]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_bags`, JSON.stringify(bags));
  }, [bags]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_lunch`, JSON.stringify(lunch));
  }, [lunch]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_notifs`, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_settings`, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    document.documentElement.classList.remove('dark');
  }, []);

  const showToast = (title: string, description?: string, type: ToastMessage['type'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`;
    setToasts(prev => [...prev, { id, title, description, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Student actions
  const addStudent = (st: Omit<Student, 'id' | 'createdAt'>) => {
    const newId = `STU-${1000 + students.length + 1}`;
    const newStudent: Student = {
      ...st,
      id: newId,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setStudents(prev => [newStudent, ...prev]);
    showToast('Student Added', `${newStudent.name} (${newStudent.id}) enrolled in Class ${newStudent.class}-${newStudent.section}`, 'success');
  };

  const updateStudent = (id: string, updated: Partial<Student>) => {
    setStudents(prev => prev.map(s => s.id === id ? { ...s, ...updated } : s));
    showToast('Student Updated', `Student record ${id} modified successfully.`, 'info');
  };

  const deleteStudent = (id: string) => {
    const target = students.find(s => s.id === id);
    setStudents(prev => prev.filter(s => s.id !== id));
    showToast('Student Deleted', `Removed ${target?.name || id} from database.`, 'warning');
  };

  const importStudentsCSV = (imported: Student[]) => {
    setStudents(prev => [...imported, ...prev]);
    showToast('Import Successful', `Imported ${imported.length} new student records from CSV.`, 'success');
  };

  // Attendance actions
  const markAttendanceQR = (studentId: string, recordedBy = 'QR Scanner') => {
    const today = new Date().toISOString().split('T')[0];
    const student = students.find(s => s.id.toLowerCase() === studentId.toLowerCase() || s.id.replace(/[^0-9]/g, '') === studentId.replace(/[^0-9]/g, ''));
    
    if (!student) {
      showToast('Student Not Found', `No student record matches ID: ${studentId}`, 'error');
      return { success: false, message: `Student ID ${studentId} not found in system` };
    }

    // Check duplicate check-in today
    const existing = attendance.find(a => a.studentId === student.id && a.date === today);
    const nowTime = new Date().toTimeString().split(' ')[0];

    if (existing) {
      showToast('Duplicate Scan Locked', `${student.name} already checked in today at ${existing.scanTime}`, 'warning');
      return { success: false, message: `${student.name} already checked in today at ${existing.scanTime}` };
    }

    // Check if late (after 08:15 AM)
    const isLate = new Date().getHours() > 8 || (new Date().getHours() === 8 && new Date().getMinutes() > 15);
    const status: AttendanceStatus = isLate ? 'late' : 'present';

    const newRecord: AttendanceRecord = {
      id: `att-${Date.now()}`,
      studentId: student.id,
      studentName: student.name,
      class: student.class,
      section: student.section,
      rollNumber: student.rollNumber,
      date: today,
      scanTime: nowTime,
      status,
      method: 'qr',
      recordedBy,
      createdAt: new Date().toISOString(),
    };

    setAttendance(prev => [newRecord, ...prev]);

    // Log to scan history stream
    setScanHistory(prev => [{
      id: `log-${Date.now()}`,
      studentId: student.id,
      studentName: student.name,
      class: student.class,
      section: student.section,
      action: 'attendance',
      status: status.toUpperCase(),
      timestamp: nowTime,
      details: isLate ? 'Marked Late (After 08:15 AM)' : 'Punctual Check-In'
    }, ...prev]);

    showToast(
      status === 'late' ? 'Late Attendance Marked' : 'Attendance Marked Present',
      `${student.name} (${student.class}-${student.section}) - ${nowTime}`,
      status === 'late' ? 'warning' : 'success'
    );

    return { success: true, message: `Attendance recorded for ${student.name}`, record: newRecord };
  };

  const markAttendanceManual = (studentId: string, status: AttendanceStatus, lateReason?: string, recordedBy = 'Manual Entry') => {
    const today = new Date().toISOString().split('T')[0];
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    const nowTime = new Date().toTimeString().split(' ')[0];
    
    setAttendance(prev => {
      const filtered = prev.filter(a => !(a.studentId === studentId && a.date === today));
      const record: AttendanceRecord = {
        id: `att-${Date.now()}`,
        studentId: student.id,
        studentName: student.name,
        class: student.class,
        section: student.section,
        rollNumber: student.rollNumber,
        date: today,
        scanTime: nowTime,
        status,
        method: 'manual',
        lateReason,
        recordedBy,
        createdAt: new Date().toISOString(),
      };
      return [record, ...filtered];
    });

    showToast('Attendance Updated', `${student.name} set to ${status.toUpperCase()}`, 'info');
  };

  // Bag Verification
  const verifyBagQR = (studentId: string, status: BagStatus, unsafeItems?: string[], notes?: string, staffName = 'Security Kiosk') => {
    const today = new Date().toISOString().split('T')[0];
    const student = students.find(s => s.id.toLowerCase() === studentId.toLowerCase());

    if (!student) {
      showToast('Student Not Found', `ID ${studentId} not recognized`, 'error');
      return { success: false, message: `Student ID ${studentId} not found` };
    }

    const nowTime = new Date().toTimeString().split(' ')[0];
    const newRecord: BagCheckRecord = {
      id: `bag-${Date.now()}`,
      studentId: student.id,
      studentName: student.name,
      class: student.class,
      section: student.section,
      rollNumber: student.rollNumber,
      status,
      unsafeItems,
      notes,
      staffName,
      timestamp: new Date().toISOString(),
      date: today,
    };

    setBags(prev => [newRecord, ...prev]);

    setScanHistory(prev => [{
      id: `log-${Date.now()}`,
      studentId: student.id,
      studentName: student.name,
      class: student.class,
      section: student.section,
      action: 'bag',
      status: status === 'flagged_unsafe' ? 'UNSAFE ITEMS FLAGGED' : 'BAG CLEARED',
      timestamp: nowTime,
      details: unsafeItems?.join(', ') || 'No prohibited items'
    }, ...prev]);

    if (status === 'flagged_unsafe') {
      showToast('SECURITY WARNING', `Prohibited items flagged for ${student.name}!`, 'error');
    } else {
      showToast('Bag Verified', `${student.name}'s bag checked & clear.`, 'success');
    }

    return { success: true, message: `Bag inspection recorded for ${student.name}` };
  };

  // Lunch Delivery
  const deliverLunchQR = (studentId: string, deliveredBy = 'Cafeteria Counter', mealType = 'Standard Meal') => {
    const today = new Date().toISOString().split('T')[0];
    const student = students.find(s => s.id.toLowerCase() === studentId.toLowerCase());

    if (!student) {
      showToast('Student Not Found', `ID ${studentId} not found`, 'error');
      return { success: false, message: `Student ID ${studentId} not found` };
    }

    // Check duplicate lunch claim today
    const existing = lunch.find(l => l.studentId === student.id && l.date === today && l.status === 'delivered');
    if (existing) {
      const claimTime = new Date(existing.timestamp).toLocaleTimeString();
      showToast('Duplicate Meal Claimed!', `${student.name} already claimed lunch today at ${claimTime}`, 'warning');
      return { success: false, message: `${student.name} already received lunch today!` };
    }

    const nowIso = new Date().toISOString();
    const nowTime = new Date().toTimeString().split(' ')[0];

    const newRecord: LunchRecord = {
      id: `lnc-${Date.now()}`,
      studentId: student.id,
      studentName: student.name,
      class: student.class,
      section: student.section,
      rollNumber: student.rollNumber,
      status: 'delivered',
      deliveredBy,
      timestamp: nowIso,
      date: today,
      mealType,
    };

    setLunch(prev => [newRecord, ...prev]);

    setScanHistory(prev => [{
      id: `log-${Date.now()}`,
      studentId: student.id,
      studentName: student.name,
      class: student.class,
      section: student.section,
      action: 'lunch',
      status: 'LUNCH DELIVERED',
      timestamp: nowTime,
      details: mealType
    }, ...prev]);

    showToast('Lunch Delivered', `${student.name} verified for ${mealType}`, 'success');
    return { success: true, message: `Lunch verified for ${student.name}` };
  };

  // Notifications
  const addNotification = (notif: Omit<NotificationItem, 'id' | 'date' | 'read'>) => {
    const newNotif: NotificationItem = {
      ...notif,
      id: `notif-${Date.now()}`,
      date: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
      read: false,
    };
    setNotifications(prev => [newNotif, ...prev]);
    showToast('Broadcast Sent', `Notification "${newNotif.title}" posted.`, 'info');
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
    showToast('Notifications Cleared', 'All notifications cleared.', 'info');
  };

  const updateSettings = (newSettings: Partial<SchoolSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
    showToast('Settings Saved', 'School configuration updated.', 'success');
  };

  const resetAllDataToDefault = () => {
    setStudents(INITIAL_STUDENTS);
    setAttendance(INITIAL_ATTENDANCE);
    setBags(INITIAL_BAG_CHECKS);
    setLunch(INITIAL_LUNCH_RECORDS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setSettings(INITIAL_SCHOOL_SETTINGS);
    setScanHistory([]);
    showToast('System Reset', 'All database records reset to factory default state.', 'warning');
  };

  const clearScanHistory = () => setScanHistory([]);

  // Analytics computation
  const getDashboardStats = (): DashboardStats => {
    const today = new Date().toISOString().split('T')[0];
    const totalStudents = students.filter(s => s.status === 'active').length;
    const todayAtt = attendance.filter(a => a.date === today);

    const presentToday = todayAtt.filter(a => a.status === 'present').length;
    const lateToday = todayAtt.filter(a => a.status === 'late').length;
    const absentToday = Math.max(0, totalStudents - (presentToday + lateToday));

    const lunchDeliveredToday = lunch.filter(l => l.date === today && l.status === 'delivered').length;
    const bagsCheckedToday = bags.filter(b => b.date === today && b.status === 'checked').length;
    const bagsFlaggedToday = bags.filter(b => b.date === today && b.status === 'flagged_unsafe').length;

    const attendancePercentage = totalStudents > 0 ? Math.round(((presentToday + lateToday) / totalStudents) * 100) : 0;

    return {
      totalStudents,
      presentToday,
      absentToday,
      lateToday,
      lunchDeliveredToday,
      bagsCheckedToday,
      bagsFlaggedToday,
      attendancePercentage,
    };
  };

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        students,
        addStudent,
        updateStudent,
        deleteStudent,
        importStudentsCSV,
        attendance,
        markAttendanceQR,
        markAttendanceManual,
        bags,
        verifyBagQR,
        lunch,
        deliverLunchQR,
        notifications,
        addNotification,
        markNotificationRead,
        clearAllNotifications,
        settings,
        updateSettings,
        resetAllDataToDefault,
        scanHistory,
        clearScanHistory,
        getDashboardStats,
        toasts,
        showToast,
        removeToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
