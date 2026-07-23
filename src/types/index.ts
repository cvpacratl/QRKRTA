export type UserRole = 'admin' | 'teacher' | 'staff';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
  avatarUrl?: string;
  status: 'active' | 'inactive';
  createdAt: string;
}

export type StudentStatus = 'active' | 'inactive' | 'suspended';

export interface Student {
  id: string; // Student ID e.g., STU-2026-001
  name: string;
  class: string; // e.g. "10"
  section: string; // e.g. "A"
  rollNumber: string;
  guardianName: string;
  guardianPhone: string;
  photoUrl?: string;
  gender: 'male' | 'female' | 'other';
  bloodGroup?: string;
  address?: string;
  status: StudentStatus;
  createdAt: string;
}

export type AttendanceStatus = 'present' | 'absent' | 'late';

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  class: string;
  section: string;
  rollNumber: string;
  date: string; // YYYY-MM-DD
  scanTime: string; // HH:mm:ss
  status: AttendanceStatus;
  method: 'qr' | 'manual';
  lateReason?: string;
  recordedBy: string;
  createdAt: string;
}

export type BagStatus = 'checked' | 'flagged_unsafe' | 'pending';

export interface BagCheckRecord {
  id: string;
  studentId: string;
  studentName: string;
  class: string;
  section: string;
  rollNumber: string;
  status: BagStatus;
  unsafeItems?: string[]; // e.g. ['knife', 'scissors', 'energy_drink']
  notes?: string;
  staffName: string;
  timestamp: string; // ISO date string
  date: string; // YYYY-MM-DD
}

export type LunchStatus = 'delivered' | 'pending';

export interface LunchRecord {
  id: string;
  studentId: string;
  studentName: string;
  class: string;
  section: string;
  rollNumber: string;
  status: LunchStatus;
  deliveredBy: string;
  timestamp: string; // ISO date string
  date: string; // YYYY-MM-DD
  mealType?: string; // 'Standard', 'Vegetarian', 'Allergy-Free'
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'announcement' | 'alert' | 'system' | 'attendance' | 'security';
  targetRole?: UserRole | 'all';
  read: boolean;
  date: string;
  authorName: string;
}

export interface SchoolSettings {
  schoolName: string;
  schoolCode: string;
  address: string;
  phone: string;
  email: string;
  academicYear: string;
  activeTerm: string;
  principalName: string;
  enableDuplicateScanLockoutMinutes: number;
  qrPrefix: string;
  darkModeDefault: boolean;
  themeColor: string;
}

export interface DashboardStats {
  totalStudents: number;
  presentToday: number;
  absentToday: number;
  lateToday: number;
  lunchDeliveredToday: number;
  bagsCheckedToday: number;
  bagsFlaggedToday: number;
  attendancePercentage: number;
}
