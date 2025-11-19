export enum UserRole {
  STUDENT = 'STUDENT',
  ADMIN = 'ADMIN'
}

export interface User {
  id: string;
  username: string; // Student Code or 'admin'
  fullName: string;
  className?: string; // Only for students
  role: UserRole;
}

export enum ReportType {
  EMERGENCY = 'EMERGENCY',
  INCIDENT = 'INCIDENT',
  ANONYMOUS = 'ANONYMOUS'
}

export enum ReportStatus {
  PENDING = 'PENDING', // Đang chờ
  PROCESSING = 'PROCESSING', // Đang xử lý
  RESOLVED = 'RESOLVED' // Đã giải quyết
}

export interface Reply {
  id: string;
  authorName: string;
  content: string;
  createdAt: string;
  role: UserRole;
}

export interface Report {
  id: string;
  studentId?: string; // Null if anonymous
  studentName?: string; // Null if anonymous
  studentClass?: string;
  type: ReportType;
  title?: string;
  content: string;
  status: ReportStatus;
  createdAt: string;
  replies: Reply[];
}

export interface ForumPost {
  id: string;
  studentId: string;
  studentName: string;
  title: string;
  content: string;
  createdAt: string;
  replies: Reply[];
}

// Valid Student Data Structure
export interface ValidStudent {
  code: string;
  name: string;
  className: string;
}