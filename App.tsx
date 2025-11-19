import React, { useState, useEffect, useCallback } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { User, UserRole } from './types';
import { LogOut, Menu, X, BarChart2, Mic, Home, ArrowLeft } from 'lucide-react';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AIChat from './pages/AIChat';
import Forum from './pages/Forum';

// Auth Context Simulation
export const AuthContext = React.createContext<{
  user: User | null;
  login: (u: User) => void;
  logout: () => void;
}>({
  user: null,
  login: () => {},
  logout: () => {},
});

const PrivateRoute = ({ children, allowedRoles }: { children: JSX.Element, allowedRoles?: UserRole[] }) => {
  const { user } = React.useContext(AuthContext);
  if (!user) return <Navigate to="/login" />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" />;
  return children;
};

// --- ADMIN LAYOUT (Sidebar Dashboard) ---
const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  const { user, logout } = React.useContext(AuthContext);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen flex bg-slate-50 font-sans">
      <div className={`fixed inset-0 bg-black/50 z-40 lg:hidden ${isSidebarOpen ? 'block' : 'hidden'}`} onClick={() => setIsSidebarOpen(false)}></div>

      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transform transition-transform duration-300 lg:transform-none ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-full flex flex-col">
          <div className="p-6 border-b flex items-center justify-between">
            <div className="flex items-center space-x-2 text-primary">
              <BarChart2 className="w-8 h-8" />
              <span className="text-xl font-bold tracking-tight">SAFE ADMIN</span>
            </div>
            <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-slate-500"><X className="w-6 h-6" /></button>
          </div>

          <div className="p-6 border-b bg-blue-50">
             <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg shadow">A</div>
                <div>
                    <p className="font-semibold text-slate-800">Quản trị viên</p>
                    <p className="text-xs text-slate-500">Admin Panel</p>
                </div>
             </div>
          </div>

          <nav className="flex-1 p-4 space-y-1">
            <a href="#/" className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${location.pathname === '/' ? 'bg-primary/10 text-primary font-bold' : 'text-slate-600 hover:bg-slate-100'}`}>
              <BarChart2 className="w-5 h-5" /> <span>Tổng quan</span>
            </a>
            <a href="#/forum" className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${location.pathname === '/forum' ? 'bg-primary/10 text-primary font-bold' : 'text-slate-600 hover:bg-slate-100'}`}>
              <Mic className="w-5 h-5" /> <span>Diễn đàn</span>
            </a>
          </nav>

          <div className="p-4 border-t">
            <button onClick={logout} className="flex items-center space-x-3 w-full px-4 py-3 text-red-500 hover:bg-red-50 rounded-lg transition-colors font-medium">
              <LogOut className="w-5 h-5" /> <span>Đăng xuất</span>
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <header className="bg-white shadow-sm z-30 lg:hidden flex items-center justify-between p-4">
            <span className="font-bold text-primary">SAFE ADMIN</span>
            <button onClick={() => setIsSidebarOpen(true)}><Menu className="w-6 h-6" /></button>
        </header>
        <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-50">{children}</div>
      </main>
    </div>
  );
};

// --- STUDENT LAYOUT (Mobile App Style) ---
const StudentLayout = ({ children }: { children: React.ReactNode }) => {
  const { user, logout } = React.useContext(AuthContext);
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <div className="min-h-screen bg-safe-bg flex justify-center relative overflow-hidden">
      {/* Decorative Background Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-64 h-64 bg-white/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-80 h-80 bg-safe-pink/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-md bg-white/90 min-h-screen shadow-2xl relative flex flex-col">
        {/* Mobile Header */}
        <header className="p-4 bg-white/80 backdrop-blur-md sticky top-0 z-20 border-b border-slate-100 flex justify-between items-center">
          {isHome ? (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white font-bold">
                {user?.fullName.charAt(0)}
              </div>
              <span className="font-bold text-slate-700 truncate max-w-[150px]">{user?.fullName}</span>
            </div>
          ) : (
            <a href="#/" className="flex items-center text-slate-600 hover:text-primary transition-colors">
               <ArrowLeft className="w-6 h-6 mr-1" /> Quay lại
            </a>
          )}
          
          <button onClick={logout} className="p-2 text-red-400 hover:bg-red-50 rounded-full" title="Đăng xuất">
            <LogOut className="w-5 h-5" />
          </button>
        </header>

        <main className="flex-1 overflow-y-auto p-4 relative z-10 scrollbar-hide">
          {children}
        </main>
      </div>
    </div>
  );
};

const App = () => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('SAFE_SCHOOL_SESSION');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const login = useCallback((u: User) => {
    setUser(u);
    localStorage.setItem('SAFE_SCHOOL_SESSION', JSON.stringify(u));
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('SAFE_SCHOOL_SESSION');
    window.location.hash = '/login';
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      <Router>
        <Routes>
          <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
          <Route path="/register" element={!user ? <Register /> : <Navigate to="/" />} />
          
          <Route path="/" element={
            <PrivateRoute>
              {user?.role === UserRole.ADMIN ? (
                <AdminLayout><AdminDashboard /></AdminLayout>
              ) : (
                <StudentLayout><StudentDashboard /></StudentLayout>
              )}
            </PrivateRoute>
          } />

          <Route path="/chat-ai" element={
            <PrivateRoute allowedRoles={[UserRole.STUDENT]}>
              <StudentLayout><AIChat /></StudentLayout>
            </PrivateRoute>
          } />

          <Route path="/forum" element={
            <PrivateRoute>
               {user?.role === UserRole.ADMIN ? (
                  <AdminLayout><Forum /></AdminLayout>
               ) : (
                  <StudentLayout><Forum /></StudentLayout>
               )}
            </PrivateRoute>
          } />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthContext.Provider>
  );
};

export default App;