import { User, UserRole, Report, ReportType, ReportStatus, Reply, ForumPost, ValidStudent } from '../types';
import { VALID_STUDENTS, ADMIN_PASSWORD } from '../constants';

// --- MOCK DATABASE (LocalStorage) ---
const DB_KEYS = {
  USERS: 'SAFE_SCHOOL_USERS',
  REPORTS: 'SAFE_SCHOOL_REPORTS',
  FORUM: 'SAFE_SCHOOL_FORUM',
};

const getDB = <T>(key: string, defaultVal: T): T => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : defaultVal;
};

const saveDB = (key: string, data: any) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// Initialize Admin if not exists
const initDB = () => {
  const users = getDB<User[]>(DB_KEYS.USERS, []);
  if (!users.find(u => u.username === 'admin')) {
    users.push({
      id: 'admin-id',
      username: 'admin',
      fullName: 'Quản trị viên',
      role: UserRole.ADMIN
    });
    saveDB(DB_KEYS.USERS, users);
  }
};
initDB();

// --- AUTH SERVICES ---

export const apiLogin = async (username: string, password: string): Promise<{ success: boolean; user?: User; message?: string; require2FA?: boolean }> => {
  await new Promise(r => setTimeout(r, 800)); // Simulate network delay

  const users = getDB<User[]>(DB_KEYS.USERS, []);
  
  // Admin Login
  if (username === 'admin') {
    if (password === ADMIN_PASSWORD) {
      const admin = users.find(u => u.username === 'admin');
      return { success: true, user: admin };
    }
    return { success: false, message: 'Sai mật khẩu admin.' };
  }

  // Student Login
  const user = users.find(u => u.username === username);
  if (!user) return { success: false, message: 'Tài khoản không tồn tại.' };

  // Mock Bcrypt check (In real app: bcrypt.compare)
  // For this demo, assuming password is '123456' for all newly registered or custom logic
  // We will skip complex password hashing for the purely frontend demo but simulated logic:
  if (password !== '123456') { 
      return { success: false, message: 'Mật khẩu không đúng.' };
  }

  // Trigger 2FA
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  console.log(`%c[SERVER LOG] 2FA CODE FOR ${username}: ${code}`, 'color: yellow; background: black; font-size: 16px; padding: 4px;');
  
  return { 
    success: true, 
    require2FA: true,
    user: user, // Return user but require 2FA verification step in UI
    message: code // In real app, this goes to SMS/Email. Here we pass it to UI helper or console.
  };
};

export const apiVerify2FA = async (inputCode: string, serverCode: string): Promise<boolean> => {
    await new Promise(r => setTimeout(r, 500));
    return inputCode === serverCode;
}

export const apiRegister = async (studentCode: string, password: string): Promise<{ success: boolean; message?: string }> => {
  await new Promise(r => setTimeout(r, 800));

  const validStudent = VALID_STUDENTS.find(s => s.code === studentCode);
  if (!validStudent) {
    return { success: false, message: 'Mã học sinh không hợp lệ hoặc không có trong danh sách.' };
  }

  const users = getDB<User[]>(DB_KEYS.USERS, []);
  if (users.find(u => u.username === studentCode)) {
    return { success: false, message: 'Tài khoản này đã được đăng ký.' };
  }

  // Create new user
  const newUser: User = {
    id: Date.now().toString(),
    username: studentCode,
    fullName: validStudent.name,
    className: validStudent.className,
    role: UserRole.STUDENT
  };

  // "Hash" password (mock)
  // In real app: user.password = bcrypt.hash(password)
  
  users.push(newUser);
  saveDB(DB_KEYS.USERS, users);

  return { success: true };
};

// --- REPORT SERVICES ---

export const apiCreateReport = async (report: Omit<Report, 'id' | 'createdAt' | 'replies' | 'status'>): Promise<Report> => {
  const reports = getDB<Report[]>(DB_KEYS.REPORTS, []);
  
  const newReport: Report = {
    ...report,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
    status: ReportStatus.PENDING,
    replies: []
  };

  if (newReport.type === ReportType.EMERGENCY) {
      console.log(`%c[URGENT] BÁO CÁO KHẨN CẤP TỪ HỌC SINH ${newReport.studentName} (${newReport.studentId})`, 'color: white; background: red; font-size: 20px; font-weight: bold; padding: 10px;');
  }

  reports.push(newReport);
  saveDB(DB_KEYS.REPORTS, reports);
  return newReport;
};

export const apiGetReports = async (user: User): Promise<Report[]> => {
  const reports = getDB<Report[]>(DB_KEYS.REPORTS, []);
  if (user.role === UserRole.ADMIN) {
    return reports.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
  // Student only sees their own reports (except anonymous ones which are generally not tracked back to user in UI list unless desired)
  return reports
    .filter(r => r.studentId === user.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const apiReplyReport = async (reportId: string, user: User, content: string): Promise<boolean> => {
    const reports = getDB<Report[]>(DB_KEYS.REPORTS, []);
    const index = reports.findIndex(r => r.id === reportId);
    if (index === -1) return false;

    const reply: Reply = {
        id: Date.now().toString(),
        authorName: user.fullName,
        content,
        createdAt: new Date().toISOString(),
        role: user.role
    };

    reports[index].replies.push(reply);
    
    // Update status if Admin replies
    if (user.role === UserRole.ADMIN && reports[index].status === ReportStatus.PENDING) {
        reports[index].status = ReportStatus.PROCESSING;
    }

    saveDB(DB_KEYS.REPORTS, reports);
    return true;
}

export const apiUpdateReportStatus = async (reportId: string, status: ReportStatus): Promise<boolean> => {
    const reports = getDB<Report[]>(DB_KEYS.REPORTS, []);
    const index = reports.findIndex(r => r.id === reportId);
    if (index === -1) return false;

    reports[index].status = status;
    saveDB(DB_KEYS.REPORTS, reports);
    return true;
}

// --- FORUM SERVICES ---

export const apiGetForumPosts = async (): Promise<ForumPost[]> => {
    return getDB<ForumPost[]>(DB_KEYS.FORUM, []).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const apiCreateForumPost = async (user: User, title: string, content: string): Promise<ForumPost> => {
    const posts = getDB<ForumPost[]>(DB_KEYS.FORUM, []);
    const newPost: ForumPost = {
        id: Date.now().toString(),
        studentId: user.id,
        studentName: user.fullName,
        title,
        content,
        createdAt: new Date().toISOString(),
        replies: []
    };
    posts.push(newPost);
    saveDB(DB_KEYS.FORUM, posts);
    return newPost;
};

export const apiReplyForum = async (postId: string, user: User, content: string): Promise<boolean> => {
    const posts = getDB<ForumPost[]>(DB_KEYS.FORUM, []);
    const index = posts.findIndex(p => p.id === postId);
    if (index === -1) return false;

    posts[index].replies.push({
        id: Date.now().toString(),
        authorName: user.fullName,
        content,
        createdAt: new Date().toISOString(),
        role: user.role
    });
    saveDB(DB_KEYS.FORUM, posts);
    return true;
}