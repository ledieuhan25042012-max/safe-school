import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRegister } from '../services/mockBackend';
import Button from '../components/Button';
import { ShieldAlert, UserPlus, Lock, Hash } from 'lucide-react';

const Register = () => {
  const navigate = useNavigate();
  const [studentCode, setStudentCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      setLoading(false);
      return;
    }

    try {
      const res = await apiRegister(studentCode, password);
      if (res.success) {
        setSuccess('Đăng ký thành công! Đang chuyển hướng...');
        setTimeout(() => navigate('/login'), 1500);
      } else {
        setError(res.message || 'Đăng ký thất bại.');
      }
    } catch (err) {
      setError('Lỗi hệ thống.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-white p-8 border-b">
           <div className="flex justify-center mb-4">
             <div className="bg-primary/10 p-3 rounded-full">
               <UserPlus className="w-8 h-8 text-primary" />
             </div>
           </div>
           <h2 className="text-2xl font-bold text-center text-slate-800">Kích hoạt tài khoản</h2>
           <p className="text-center text-slate-500 mt-1">Dành cho học sinh có mã số hợp lệ</p>
        </div>

        <div className="p-8">
          <form onSubmit={handleRegister} className="space-y-5">
            {error && <div className="p-3 bg-red-50 text-red-500 text-sm rounded-lg border border-red-100">{error}</div>}
            {success && <div className="p-3 bg-green-50 text-green-600 text-sm rounded-lg border border-green-100">{success}</div>}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Mã học sinh (Được cấp)</label>
              <div className="relative">
                <Hash className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  type="text"
                  value={studentCode}
                  onChange={(e) => setStudentCode(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                  placeholder="Ví dụ: 5140821837"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Mật khẩu mới</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                  placeholder="••••••"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Xác nhận mật khẩu</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                  placeholder="••••••"
                  required
                />
              </div>
            </div>

            <Button type="submit" isLoading={loading} fullWidth>Đăng ký</Button>

            <div className="text-center text-sm text-slate-500">
              Đã có tài khoản? <Link to="/login" className="text-primary font-medium hover:underline">Đăng nhập</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;