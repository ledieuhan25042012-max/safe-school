import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../App';
import { apiGetReports } from '../services/mockBackend';
import { Report, ReportType } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Star, ArrowRight } from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadData = async () => {
        if (!user) return;
        setLoading(true);
        const data = await apiGetReports(user);
        setReports(data);
        setLoading(false);
    };
    loadData();
  }, [user]);

  // Mock data matching Screenshot 26 values roughly
  const stats = {
      incident: reports.filter(r => r.type === ReportType.INCIDENT).length + 12, // +12 mock base
      opinion: reports.filter(r => r.type === ReportType.ANONYMOUS).length + 38,
      contact: 30,
      chat: 32,
  };

  const pieData = [
      { name: 'vụ việc được báo cáo', value: stats.incident, color: '#22d3ee' }, // cyan
      { name: 'học sinh tham gia ý kiến', value: stats.opinion, color: '#3b82f6' }, // blue
      { name: 'mức độ nhận liên hệ của học sinh', value: stats.contact, color: '#6366f1' }, // indigo
      { name: 'học sinh tìm đến robot để trò chuyện', value: stats.chat, color: '#8b5cf6' }, // violet
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
        
        {/* Header / Screenshot 25 style */}
        <div className="text-center mb-8">
             <h1 className="text-3xl font-bold text-slate-800">phần dành cho quản lý</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-8 rounded-3xl shadow-lg flex items-center justify-center cursor-pointer hover:shadow-xl transition-shadow border-2 border-slate-50">
                 <span className="text-xl font-bold text-slate-800">biểu đồ</span>
            </div>
            <div className="bg-white p-8 rounded-3xl shadow-lg flex items-center justify-center cursor-pointer hover:shadow-xl transition-shadow border-2 border-slate-50">
                 <span className="text-xl font-bold text-slate-800">phân tích dữ liệu</span>
            </div>
        </div>

        {/* Analytics Card - Screenshot 27 */}
        <div className="bg-gradient-to-r from-safe-yellow to-safe-pink p-8 rounded-3xl shadow-lg relative overflow-hidden">
            <div className="absolute top-4 left-4">
                <ArrowRight className="w-12 h-12 text-black transform -rotate-45" />
            </div>
            <h2 className="text-2xl font-bold text-center mb-6">Phân tích dữ liệu tuần...</h2>
            
            <div className="space-y-3 text-slate-600 font-medium max-w-2xl mx-auto">
                <p>• Nguy cơ xảy bạo lực học đường là: <span className="font-bold text-slate-800">Thấp</span></p>
                <p>• Vấn đề được đề cập thường xuyên: <span className="font-bold text-slate-800">Áp lực học tập</span></p>
                <p>• Các ý kiến của học sinh có khả quan không: <span className="font-bold text-slate-800">Có</span></p>
                <p>• Gợi ý một số việc giúp cải thiện vấn đề trên: <span className="font-bold text-slate-800">Tổ chức ngoại khóa</span></p>
            </div>

            <div className="mt-8 text-center">
                <h3 className="text-lg font-medium mb-3">Đánh giá mức độ hiệu quả của ứng dụng</h3>
                <div className="flex justify-center gap-2">
                    {[1,2,3,4,5].map(s => (
                        <Star key={s} className="w-8 h-8 text-white fill-current opacity-80" />
                    ))}
                </div>
            </div>
        </div>

        {/* Chart Section - Screenshot 26 */}
        <div className="bg-blue-50 p-6 rounded-3xl">
            <h2 className="text-xl font-bold text-center text-slate-800 mb-6">Bảng thống kê về việc học sinh sử dụng ứng dụng</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                <div className="h-80 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={pieData}
                                cx="50%"
                                cy="50%"
                                outerRadius={100}
                                fill="#8884d8"
                                dataKey="value"
                                label={({name, value}) => `${value}`}
                            >
                                {pieData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend layout="vertical" verticalAlign="middle" align="left" />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* Simple Grid Table */}
                <div className="bg-white rounded-xl border-2 border-blue-200 overflow-hidden">
                    <div className="grid grid-cols-2 bg-blue-100 font-bold text-slate-700 p-4 text-center border-b-2 border-blue-200">
                        <div>ý kiến của học sinh</div>
                        <div>báo cáo vụ việc từ học sinh</div>
                    </div>
                    <div className="grid grid-cols-2 divide-x-2 divide-blue-200">
                         <div className="h-24 border-b-2 border-blue-200"></div>
                         <div className="h-24 border-b-2 border-blue-200"></div>
                         <div className="h-24 border-b-2 border-blue-200"></div>
                         <div className="h-24 border-b-2 border-blue-200"></div>
                         <div className="h-24"></div>
                         <div className="h-24"></div>
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
};

export default AdminDashboard;