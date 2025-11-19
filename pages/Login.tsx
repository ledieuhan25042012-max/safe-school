import React, { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../App';
import { apiLogin, apiVerify2FA } from '../services/mockBackend';
import Button from '../components/Button';
import { UserRole } from '../types';
import { GraduationCap, Users, ShieldCheck, LogIn } from 'lucide-react';

const Login = () => {
  const { login } = useContext(AuthContext);
  const [step, setStep] = useState<'ROLE' | 'CREDENTIALS' | '2FA'>('ROLE');
  const [role, setRole] = useState<UserRole | 'ADMIN_APP' | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [twoFACode, setTwoFACode] = useState('');
  const [serverCode, setServerCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tempUser, setTempUser] = useState<any>(null);

  const handleRoleSelect = (selected: UserRole | 'ADMIN_APP') => {
      setRole(selected);
      setStep('CREDENTIALS');
      setError('');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const loginUser = role === 'ADMIN_APP' ? 'admin' : username;

    try {
      const res = await apiLogin(loginUser, password);
      if (res.success) {
        if (res.require2FA) {
          setStep('2FA');
          setServerCode(res.message || '');
          setTempUser(res.user);
          // Mock SMS display
          console.log("2FA CODE:", res.message);
          alert(`[MÔ PHỎNG SMS] Mã xác thực của bạn là: ${res.message}`);
        } else if (res.user) {
          login(res.user);
        }
      } else {
        setError(res.message || 'Đăng nhập thất bại');
      }
    } catch (err) {
      setError('Lỗi hệ thống');
    } finally {
      setLoading(false);
    }
  };

  const handle2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const isValid = await apiVerify2FA(twoFACode, serverCode);
    if (isValid && tempUser) {
      login(tempUser);
    } else {
      setError('Mã xác thực không đúng.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-safe-bg flex flex-col items-center justify-center p-4 font-sans">
      <div className="text-center mb-6 animate-float">
        <h1 className="text-4xl font-bold text-slate-800 drop-shadow-sm">Đăng ký tài khoản</h1>
        {/* The screenshot says "Đăng ký tài khoản" as header even for login flow, but visually it serves as entry */}
      </div>

      <div className="w-full max-w-md bg-safe-blue p-8 rounded-3xl shadow-2xl relative overflow-hidden">
         {/* Decorative circle */}
         <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/20 rounded-full"></div>

         {step === 'ROLE' && (
             <div className="space-y-4">
                <h2 className="text-xl font-bold text-center text-white mb-6">vai trò của bạn</h2>
                
                <button onClick={() => handleRoleSelect(UserRole.STUDENT)} className="w-full bg-white hover:bg-slate-50 text-slate-800 font-bold py-3 px-6 rounded-full shadow-lg flex items-center justify-between transform transition hover:scale-105">
                    <span>học sinh</span>
                    <GraduationCap className="w-6 h-6 text-slate-700" />
                </button>

                <button onClick={() => handleRoleSelect(UserRole.ADMIN)} className="w-full bg-white hover:bg-slate-50 text-slate-800 font-bold py-3 px-6 rounded-full shadow-lg flex items-center justify-between transform transition hover:scale-105">
                    <span>giáo viên</span>
                    <Users className="w-6 h-6 text-safe-orange" />
                </button>

                <button onClick={() => handleRoleSelect('ADMIN_APP')} className="w-full bg-white hover:bg-slate-50 text-slate-800 font-bold py-3 px-6 rounded-full shadow-lg flex items-center justify-center transform transition hover:scale-105">
                    <span>quản lý ứng dụng</span>
                </button>
             </div>
         )}

         {step === 'CREDENTIALS' && (
             <form onSubmit={handleLogin} className="space-y-6 animate-in fade-in">
                <h2 className="text-xl font-bold text-center text-white mb-2">
                    {role === UserRole.STUDENT ? 'Đăng nhập học sinh' : role === UserRole.ADMIN ? 'Đăng nhập giáo viên' : 'Quản trị viên'}
                </h2>
                
                {error && <div className="bg-red-100 text-red-600 p-3 rounded-lg text-center text-sm font-bold">{error}</div>}

                {role !== 'ADMIN_APP' && (
                    <div>
                        <label className="text-white font-semibold text-sm ml-2">Đăng nhập bằng mã học sinh/gmail</label>
                        <input 
                            type="text" 
                            className="w-full mt-1 px-5 py-3 rounded-full bg-white border-2 border-transparent focus:border-safe-orange outline-none text-center font-semibold text-slate-700 placeholder-slate-300"
                            placeholder="nhập mã hs/gmail..."
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </div>
                )}

                <div>
                    <label className="text-white font-semibold text-sm ml-2">Mật khẩu</label>
                    <input 
                        type="password" 
                        className="w-full mt-1 px-5 py-3 rounded-full bg-white border-2 border-transparent focus:border-safe-orange outline-none text-center font-semibold text-slate-700 placeholder-slate-300"
                        placeholder="••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>

                <button type="submit" disabled={loading} className="w-full bg-safe-red hover:bg-red-500 text-white font-bold py-3 rounded-full shadow-lg transform transition active:scale-95 disabled:opacity-70">
                    {loading ? 'Đang xử lý...' : 'Hoàn thành'}
                </button>

                <button type="button" onClick={() => setStep('ROLE')} className="w-full text-white/80 text-sm hover:underline">
                    Quay lại chọn vai trò
                </button>

                {role === UserRole.STUDENT && (
                    <div className="text-center mt-4">
                         <Link to="/register" className="text-white font-bold hover:underline">Chưa có tài khoản? Đăng ký ngay</Link>
                    </div>
                )}
             </form>
         )}

         {step === '2FA' && (
             <form onSubmit={handle2FA} className="space-y-6 animate-in fade-in">
                <h2 className="text-xl font-bold text-center text-white">Xác thực bảo mật (2FA)</h2>
                <p className="text-white/90 text-center text-sm">Vui lòng nhập mã 6 số đã được gửi.</p>
                
                {error && <div className="bg-red-100 text-red-600 p-3 rounded-lg text-center text-sm font-bold">{error}</div>}

                <input 
                    type="text" 
                    maxLength={6}
                    className="w-full px-5 py-4 rounded-xl bg-white border-2 border-transparent focus:border-safe-orange outline-none text-center font-bold text-2xl tracking-widest text-slate-800"
                    placeholder="000000"
                    value={twoFACode}
                    onChange={(e) => setTwoFACode(e.target.value)}
                    required
                />

                <button type="submit" disabled={loading} className="w-full bg-safe-green hover:bg-green-400 text-slate-800 font-bold py-3 rounded-full shadow-lg">
                    {loading ? 'Đang xác thực...' : 'Xác nhận'}
                </button>
             </form>
         )}
      </div>
    </div>
  );
};

export default Login;