import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../App';
import { apiCreateReport, apiGetReports } from '../services/mockBackend';
import { ReportType, Report } from '../types';
import { Bot, Send, MapPin, Camera, Image as ImageIcon, Smile, MoreHorizontal, X, Phone } from 'lucide-react';

// Sub-components for different views to keep this file manageable
const RobotHelper = () => (
  <div className="fixed bottom-4 right-4 z-50 animate-bounce-slow cursor-pointer group">
      <a href="#/chat-ai" className="relative block">
        <div className="w-16 h-16 bg-slate-800 rounded-full border-4 border-slate-200 flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
            <div className="text-3xl">🤖</div>
        </div>
        <div className="absolute -top-16 -left-32 bg-white p-3 rounded-2xl rounded-br-none shadow-lg w-40 text-xs text-slate-600 bubble-tail-left opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            Nếu bạn gặp vấn đề hãy kể cho nhí nhố nhá
        </div>
      </a>
  </div>
);

const StudentDashboard = () => {
  const { user } = useContext(AuthContext);
  const [view, setView] = useState<'MENU' | 'EMERGENCY' | 'REPORT' | 'LETTER' | 'CONTACT'>('MENU');
  const [reports, setReports] = useState<Report[]>([]);

  // --- EMERGENCY VIEW ---
  const EmergencyView = () => {
      const [location, setLocation] = useState('');
      const [sent, setSent] = useState(false);

      const handleSend = async () => {
          if (!user) return;
          await apiCreateReport({
              studentId: user.id,
              studentName: user.fullName,
              studentClass: user.className,
              type: ReportType.EMERGENCY,
              content: `Vị trí: ${location || 'Không xác định'}`,
              title: 'SOS KHẨN CẤP'
          });
          setSent(true);
          setTimeout(() => setView('MENU'), 3000);
      };

      if (sent) return (
          <div className="flex flex-col items-center justify-center h-[60vh] text-center animate-in zoom-in">
              <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-4">
                  <div className="w-16 h-16 bg-green-500 rounded-full animate-ping"></div>
              </div>
              <h2 className="text-2xl font-bold text-slate-800">Đã gửi báo cáo!</h2>
              <p className="text-slate-600 mt-2">Giáo viên sẽ hỗ trợ bạn ngay lập tức.</p>
          </div>
      );

      return (
          <div className="space-y-6 pt-8">
              <h2 className="text-3xl font-bold text-center text-slate-800">Báo cáo khẩn cấp</h2>
              
              <button 
                  onClick={handleSend}
                  className="w-full bg-safe-orange hover:bg-orange-500 text-slate-900 font-bold text-xl py-6 rounded-full shadow-xl flex items-center justify-center gap-3 transform active:scale-95 transition-all animate-pulse-fast"
              >
                  Báo cáo ngay ⚠️
              </button>

              <div className="bg-white p-2 rounded-2xl shadow-inner flex items-center">
                  <div className="bg-red-300 p-2 rounded-xl text-white">
                      <MapPin className="w-6 h-6" />
                  </div>
                  <input 
                    type="text" 
                    className="w-full p-3 outline-none font-medium text-slate-600 bg-transparent placeholder-slate-400"
                    placeholder="vị trí (ví dụ: Nhà vệ sinh tầng 2)..."
                    value={location}
                    onChange={e => setLocation(e.target.value)}
                  />
              </div>
              <div className="h-64 bg-white rounded-3xl shadow-sm border-2 border-dashed border-slate-200 flex items-center justify-center text-slate-300">
                  (Bản đồ vị trí mô phỏng)
              </div>
          </div>
      );
  };

  // --- REPORT INCIDENT VIEW (Chat Style) ---
  const ReportView = () => {
      const [msg, setMsg] = useState('');
      const [chatLog, setChatLog] = useState<{sender: 'user'|'bot', text: string}[]>([
          { sender: 'bot', text: 'câu trả lời sẽ xuất hiện tại đây' }
      ]);

      useEffect(() => {
        // Load existing reports to simulate history
        apiGetReports(user!).then(data => {
            const incident = data.find(r => r.type === ReportType.INCIDENT);
            if(incident) {
                 setChatLog(prev => [...prev, { sender: 'user', text: incident.content }]);
                 if(incident.replies.length > 0) {
                     incident.replies.forEach(r => {
                         setChatLog(prev => [...prev, { sender: 'bot', text: r.content }]);
                     })
                 }
            }
        })
      }, []);

      const handleSend = async () => {
          if (!msg.trim()) return;
          const newLogs = [...chatLog, { sender: 'user' as const, text: msg }];
          setChatLog(newLogs);
          
          await apiCreateReport({
              studentId: user!.id,
              studentName: user!.fullName,
              studentClass: user!.className,
              type: ReportType.INCIDENT,
              content: msg,
              title: 'Báo cáo vụ việc'
          });
          setMsg('');
          setTimeout(() => {
              setChatLog([...newLogs, { sender: 'bot', text: 'Đã nhận báo cáo. Thầy cô sẽ phản hồi sớm!' }]);
          }, 1000);
      };

      return (
          <div className="flex flex-col h-[80vh]">
              <h2 className="text-2xl font-bold text-center mb-4">Báo cáo vụ việc</h2>
              <div className="flex-1 overflow-y-auto space-y-4 p-2">
                  {chatLog.map((c, i) => (
                      <div key={i} className={`flex ${c.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[80%] p-4 rounded-2xl text-sm font-medium ${c.sender === 'user' ? 'bg-blue-500 text-white rounded-br-none' : 'bg-safe-green text-slate-800 rounded-bl-none'}`}>
                              {c.text}
                          </div>
                      </div>
                  ))}
              </div>
              <div className="mt-4 relative">
                  <input 
                    type="text" 
                    className="w-full bg-white rounded-full pl-6 pr-12 py-4 shadow-lg outline-none text-slate-700"
                    placeholder="Nhập nội dung báo cáo ..."
                    value={msg}
                    onChange={e => setMsg(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSend()}
                  />
                  <button onClick={handleSend} className="absolute right-2 top-2 bg-blue-500 p-2 rounded-full text-white hover:bg-blue-600">
                      <Send className="w-5 h-5" />
                  </button>
              </div>
          </div>
      );
  };

  // --- LETTER VIEW (Anonymous) ---
  const LetterView = () => {
      const [step, setStep] = useState(1);
      const [content, setContent] = useState('');
      const [isAnonymous, setIsAnonymous] = useState(false);

      const handleSend = async () => {
          await apiCreateReport({
              studentId: isAnonymous ? undefined : user!.id,
              studentName: isAnonymous ? undefined : user!.fullName,
              studentClass: isAnonymous ? undefined : user!.className,
              type: isAnonymous ? ReportType.ANONYMOUS : ReportType.INCIDENT,
              content: content,
              title: isAnonymous ? 'Thư ẩn danh' : 'Ý kiến học sinh'
          });
          setStep(3); // Success
      };

      if (step === 1) return (
          <div className="flex flex-col items-center pt-10 space-y-6">
              <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-2">
                  Ý kiến của em 📩
              </h2>
              
              <div className="w-full aspect-[4/3] bg-safe-pink rounded-xl flex items-center justify-center relative shadow-inner overflow-hidden cursor-pointer hover:scale-105 transition-transform" onClick={() => setStep(2)}>
                  {/* Envelope Design */}
                  <div className="absolute inset-0 border-[20px] border-safe-pink/50 z-10 pointer-events-none"></div>
                  <div className="bg-white w-24 h-24 rotate-45 transform translate-y-12"></div>
                  <div className="absolute text-white text-4xl font-bold drop-shadow-md">
                      Bắt đầu viết
                  </div>
                  <div className="absolute bottom-10 text-white/80 font-bold">♥</div>
              </div>

              <div className="bg-white p-4 rounded-full shadow flex items-center gap-3 w-full">
                 <div className={`w-12 h-6 rounded-full p-1 transition-colors cursor-pointer ${isAnonymous ? 'bg-slate-400' : 'bg-green-400'}`} onClick={() => setIsAnonymous(!isAnonymous)}>
                     <div className={`w-4 h-4 bg-white rounded-full shadow-sm transform transition-transform ${isAnonymous ? 'translate-x-6' : 'translate-x-0'}`}></div>
                 </div>
                 <span className="font-bold text-slate-600">{isAnonymous ? 'Chế độ ẩn danh (Bật)' : 'Chế độ ẩn danh (Tắt)'}</span>
                 <User className="ml-auto text-slate-400" />
              </div>

              <div className="bg-white p-4 rounded-xl border-2 border-slate-800 relative mt-4 max-w-xs text-center text-sm">
                  <div className="absolute -left-2 top-4 w-4 h-4 bg-white border-l-2 border-b-2 border-slate-800 rotate-45"></div>
                  Hãy bắt đầu viết ra ý kiến của mình với thầy cô nhé
              </div>
              <Bot className="w-16 h-16 text-slate-800" />
          </div>
      );

      if (step === 2) return (
          <div className="h-full flex flex-col">
              <div className="bg-[#fdf6e3] border-8 border-double border-blue-200 p-6 h-[60vh] shadow-xl relative" style={{ backgroundImage: 'linear-gradient(#e5e7eb 1px, transparent 1px)', backgroundSize: '100% 2rem', lineHeight: '2rem' }}>
                  <div className="text-right text-slate-500 italic mb-4">Thứ .... ngày ...... tháng ..... năm ....</div>
                  <textarea 
                      className="w-full h-full bg-transparent outline-none text-slate-800 text-lg resize-none font-medium"
                      placeholder="Bắt đầu viết tại đây..."
                      value={content}
                      onChange={e => setContent(e.target.value)}
                      autoFocus
                  ></textarea>
                  <button 
                    onClick={handleSend}
                    className="absolute bottom-4 right-4 text-2xl font-bold text-slate-800 hover:text-primary"
                  >
                      xong
                  </button>
              </div>
          </div>
      );

      return (
        <div className="flex flex-col items-center pt-20">
             <div className="text-6xl mb-4">🕊️</div>
             <h2 className="text-3xl font-bold text-safe-pink mb-2">Đã gửi thư!</h2>
             <p className="text-slate-500 mb-8">Cảm ơn em đã chia sẻ.</p>
             <button onClick={() => {setContent(''); setStep(1); setView('MENU')}} className="bg-safe-blue text-white px-8 py-3 rounded-full font-bold shadow-lg">
                 Quay lại
             </button>
        </div>
      );
  };

  // --- CONTACT VIEW ---
  const ContactView = () => (
      <div className="flex flex-col items-center justify-center h-[70vh] space-y-8">
          <h2 className="text-3xl font-bold text-slate-800">liên hệ với giáo viên</h2>
          <div className="w-48 h-48 bg-white rounded-full border-8 border-black flex items-center justify-center shadow-2xl cursor-pointer hover:scale-105 transition-transform active:scale-95">
              <Phone className="w-24 h-24 text-black fill-current" />
          </div>
          <p className="text-2xl font-light text-slate-600">liên hệ ngay nào</p>
      </div>
  );

  // --- MAIN MENU ---
  if (view === 'MENU') {
      return (
          <div className="h-full flex flex-col justify-center space-y-6">
              <button onClick={() => setView('EMERGENCY')} className="bg-safe-red hover:bg-red-500 text-white p-6 rounded-3xl shadow-lg transform transition hover:scale-105 flex items-center justify-between">
                  <span className="text-2xl font-bold">Báo cáo khẩn cấp</span>
                  <span className="text-4xl">🚨</span>
              </button>

              <button onClick={() => setView('REPORT')} className="bg-safe-pink hover:bg-pink-400 text-slate-800 p-6 rounded-3xl shadow-lg transform transition hover:scale-105 flex items-center justify-between">
                  <span className="text-2xl font-bold">Báo cáo vụ việc</span>
                  <span className="text-4xl">📮</span>
              </button>

              <button onClick={() => setView('LETTER')} className="bg-safe-green hover:bg-green-400 text-slate-800 p-6 rounded-3xl shadow-lg transform transition hover:scale-105 flex items-center justify-between">
                  <span className="text-2xl font-bold">Ý kiến của em</span>
                  <span className="text-4xl">📩</span>
              </button>

              <div className="mt-8 flex justify-center">
                  <button onClick={() => setView('CONTACT')} className="flex items-center gap-2 text-slate-600 font-bold bg-white px-6 py-3 rounded-full shadow-sm hover:bg-slate-50">
                      <Phone className="w-5 h-5" />
                      Liên hệ với giáo viên
                  </button>
              </div>

              <RobotHelper />
          </div>
      );
  }

  return (
      <div className="h-full flex flex-col">
           {/* Back button handled by Layout in Mobile Header, but we can add local back if needed */}
           <div className="flex-1">
              {view === 'EMERGENCY' && <EmergencyView />}
              {view === 'REPORT' && <ReportView />}
              {view === 'LETTER' && <LetterView />}
              {view === 'CONTACT' && <ContactView />}
           </div>
      </div>
  );
};

export default StudentDashboard;