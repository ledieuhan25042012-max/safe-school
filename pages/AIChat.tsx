import React, { useState, useContext, useRef, useEffect } from 'react';
import { AuthContext } from '../App';
import { chatWithGemini } from '../services/geminiService';
import { Bot, Send, Smile } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
}

const AIChat = () => {
  const { user } = useContext(AuthContext);
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'model', content: `Xin chào cậu, tớ là Nhí Nhố! 🤖\nTớ sẽ giúp cậu phổ biến cách sử dụng ứng dụng và trò chuyện cùng cậu khi cậu gặp vấn đề.\nHãy cứ mạnh dạn nói ra nhé! :333` }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const history = messages.map(m => ({ role: m.role, content: m.content }));
    const responseText = await chatWithGemini(userMsg.content, history);
    
    const botMsg: Message = { id: (Date.now() + 1).toString(), role: 'model', content: responseText || 'Hmm, tớ chưa hiểu lắm, nói lại xem nào?' };
    setMessages(prev => [...prev, botMsg]);
    setLoading(false);
  };

  return (
    <div className="h-[calc(100vh-100px)] flex flex-col">
        {/* Header Area matching Screenshot 3 visual vibe */}
        <div className="flex items-start gap-4 mb-6 animate-in slide-in-from-left">
            <div className="w-20 h-20 bg-slate-800 rounded-full border-4 border-slate-200 flex items-center justify-center shadow-xl flex-shrink-0">
                 <Bot className="w-10 h-10 text-white" />
            </div>
            <div className="bg-white border-2 border-black rounded-3xl rounded-tl-none p-4 shadow-lg relative">
                <p className="text-slate-800 font-medium leading-relaxed">
                    xin chào cậu, tớ là <span className="font-bold">nhí nhố</span>. tớ sẽ giúp cậu phổ biến cách sử dụng ứng dụng và trò chuyện cùng cậu!
                </p>
            </div>
        </div>

        {/* Pattern Background Area */}
        <div className="flex-1 bg-[#bde0fe] rounded-3xl shadow-inner p-4 overflow-y-auto relative bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]">
             <div className="space-y-6">
                {messages.slice(1).map((msg) => (
                    <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {msg.role === 'model' && (
                            <div className="w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center mr-2 flex-shrink-0 border-2 border-white">
                                <Bot className="w-4 h-4 text-white" />
                            </div>
                        )}
                        <div className={`max-w-[80%] px-5 py-3 rounded-2xl text-sm font-medium shadow-md ${
                            msg.role === 'user' 
                            ? 'bg-white text-slate-800 rounded-br-none border-2 border-slate-100' 
                            : 'bg-[#caffbf] text-slate-800 rounded-bl-none border-2 border-green-200'
                        }`}>
                            {msg.content}
                        </div>
                    </div>
                ))}
                {loading && (
                    <div className="flex justify-start">
                        <div className="bg-white/50 px-4 py-2 rounded-full flex gap-1">
                             <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce"></div>
                             <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce delay-75"></div>
                             <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce delay-150"></div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
             </div>
        </div>

        {/* Input Area */}
        <div className="mt-4">
            <form onSubmit={handleSend} className="relative">
                <div className="bg-white rounded-full shadow-lg border-2 border-slate-100 flex items-center pl-6 pr-2 py-2">
                    <input 
                        type="text" 
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="nhập vấn đề của cậu vào đi nào ...." 
                        className="flex-1 outline-none bg-transparent placeholder-slate-300 font-medium text-slate-600"
                        disabled={loading}
                    />
                    <button 
                        type="submit"
                        className="bg-safe-pink text-white p-3 rounded-full hover:bg-pink-400 transition-colors"
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </div>
            </form>
        </div>
    </div>
  );
};

export default AIChat;