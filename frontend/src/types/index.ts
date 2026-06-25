// src/types/index.ts

export type Role = "USER" | "ADMIN";

export interface User {
  id: string;
  name: string;
  job: string;
  phone: string;
  email: string;
  role: Role;
  picture?: string | null;
  isGoogleUser?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  requiredAttendance: number;
  isActive: boolean;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  _count?: { enrollments: number; attendances: number };
}

export type EnrollmentStatus = "PENDING" | "ACTIVE" | "CANCELLED";

export interface Enrollment {
  enrollmentId: string;
  status: EnrollmentStatus;
  appliedAt: string;
  event: Event;
  attendanceCount: number;
  certificate: Certificate | null;
  alreadyMarkedToday: boolean;
}

export interface Attendance {
  id: string;
  userId: string;
  eventId: string;
  name: string;
  job: string;
  phone: string;
  email: string;
  signature: string;
  attendanceDate: string;
  createdAt: string;
}

export interface Certificate {
  id: string;
  certificateCode: string;
  userId: string;
  eventId: string;
  attendedCount: number;
  issuedAt: string;
  event?: Event;
  user?: { name: string; job: string; email?: string };
}

export interface RosterEntry {
  enrollmentId: string;
  status: EnrollmentStatus;
  appliedAt: string;
  user: { id: string; name: string; job: string; phone: string; email: string };
  attendanceCount: number;
  hasCertificate: boolean;
  eligibleForCertificate: boolean;
}

// Comment Types
export interface Comment {
  id: string;
  content: string;
  userId: string;
  status: CommentStatus;
  createdAt: string;
  updatedAt: string;
  user?: {
    name: string;
    email: string;
    picture?: string | null;
  };
}

export type CommentStatus = "PENDING" | "APPROVED" | "REJECTED";

// Auth Types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  job: string;
  phone: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

// Generic API Response Types - Using generic types instead of any
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T = unknown> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Dashboard Stats
export interface DashboardStats {
  totalEvents: number;
  activeEvents: number;
  totalUsers: number;
  totalCertificates: number;
  totalAttendances: number;
  recentActivities: Activity[];
}

export interface Activity {
  id: string;
  type: "ENROLLMENT" | "ATTENDANCE" | "CERTIFICATE" | "COMMENT";
  message: string;
  createdAt: string;
  user?: {
    name: string;
  };
}

// Comment with User (for admin)
export interface AdminComment extends Comment {
  user: {
    name: string;
    email: string;
    picture?: string | null;
  };
}

// Event with Enrollments (for admin)
export interface AdminEvent extends Event {
  enrollments: {
    id: string;
    status: EnrollmentStatus;
    user: {
      name: string;
      email: string;
    };
  }[];
  attendances: {
    id: string;
    user: {
      name: string;
    };
    attendanceDate: string;
  }[];
}

// Notification Types
export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "INFO" | "SUCCESS" | "WARNING" | "ERROR";
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

// Settings Types
export interface UserSettings {
  id: string;
  userId: string;
  theme: "light" | "dark" | "system";
  notificationsEnabled: boolean;
  emailNotifications: boolean;
  createdAt: string;
  updatedAt: string;
}

// Search/Filter Types
export interface EventFilters {
  isActive?: boolean;
  search?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface UserFilters {
  role?: Role;
  search?: string;
  page?: number;
  limit?: number;
}

// Certificate Verification
export interface CertificateVerification {
  isValid: boolean;
  certificate?: Certificate;
  message?: string;
}

// Comment Form
export interface CommentFormData {
  content: string;
}

// Event Form
export interface EventFormData {
  title: string;
  description: string;
  date: string;
  requiredAttendance: number;
  isActive: boolean;
}

// User Profile Update
export interface ProfileUpdateData {
  name?: string;
  job?: string;
  phone?: string;
  picture?: string | null;
}