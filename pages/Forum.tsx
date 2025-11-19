import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../App';
import { apiCreateForumPost, apiGetForumPosts, apiReplyForum } from '../services/mockBackend';
import { ForumPost } from '../types';
import Button from '../components/Button';
import { MessageSquare, User, Plus, MessageCircle } from 'lucide-react';

const Forum = () => {
  const { user } = useContext(AuthContext);
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [showNewPost, setShowNewPost] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [replyContent, setReplyContent] = useState<{[key: string]: string}>({});
  const [loading, setLoading] = useState(false);

  const loadPosts = async () => {
      setLoading(true);
      const data = await apiGetForumPosts();
      setPosts(data);
      setLoading(false);
  };

  useEffect(() => {
      loadPosts();
  }, []);

  const handleCreatePost = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!user) return;
      await apiCreateForumPost(user, newTitle, newContent);
      setNewTitle('');
      setNewContent('');
      setShowNewPost(false);
      loadPosts();
  };

  const handleReply = async (postId: string) => {
      if (!user || !replyContent[postId]) return;
      await apiReplyForum(postId, user, replyContent[postId]);
      setReplyContent({...replyContent, [postId]: ''});
      loadPosts();
  }

  return (
    <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-800">Diễn đàn Hỏi - Đáp</h1>
                <p className="text-slate-500 text-sm">Chia sẻ thắc mắc, nhận giải đáp từ thầy cô và bạn bè.</p>
            </div>
            <Button onClick={() => setShowNewPost(!showNewPost)}>
                <Plus className="w-4 h-4 mr-2" />
                Đặt câu hỏi
            </Button>
        </div>

        {showNewPost && (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-6 animate-in fade-in slide-in-from-top-4">
                <h3 className="font-bold text-lg mb-4">Tạo câu hỏi mới</h3>
                <form onSubmit={handleCreatePost} className="space-y-4">
                    <input 
                        type="text" 
                        placeholder="Tiêu đề câu hỏi..." 
                        className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-primary"
                        value={newTitle}
                        onChange={e => setNewTitle(e.target.value)}
                        required
                    />
                    <textarea 
                        placeholder="Nội dung chi tiết..." 
                        className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-primary h-32 resize-none"
                        value={newContent}
                        onChange={e => setNewContent(e.target.value)}
                        required
                    ></textarea>
                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setShowNewPost(false)}>Hủy</Button>
                        <Button type="submit">Đăng bài</Button>
                    </div>
                </form>
            </div>
        )}

        <div className="space-y-6">
            {loading ? (
                <div className="text-center py-10 text-slate-400">Đang tải...</div>
            ) : posts.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl border border-dashed border-slate-300">
                    <MessageSquare className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500">Chưa có thảo luận nào. Hãy là người đầu tiên!</p>
                </div>
            ) : (
                posts.map(post => (
                    <div key={post.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center">
                                <User className="w-5 h-5 text-slate-500" />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-800 text-lg leading-tight">{post.title}</h3>
                                <p className="text-xs text-slate-500">
                                    Đăng bởi <span className="font-medium text-slate-700">{post.studentName}</span> • {new Date(post.createdAt).toLocaleDateString('vi-VN')}
                                </p>
                            </div>
                        </div>
                        
                        <div className="text-slate-700 mb-6 leading-relaxed pl-13">
                            {post.content}
                        </div>

                        <div className="bg-slate-50 rounded-xl p-4 space-y-4">
                            {post.replies.map(reply => (
                                <div key={reply.id} className="flex gap-3">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${reply.role === 'ADMIN' ? 'bg-secondary text-white' : 'bg-white border text-slate-600'}`}>
                                        {reply.authorName.charAt(0)}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold text-sm text-slate-800">{reply.authorName}</span>
                                            {reply.role === 'ADMIN' && <span className="text-[10px] bg-secondary/10 text-secondary px-1.5 rounded border border-secondary/20">Giáo viên</span>}
                                        </div>
                                        <p className="text-sm text-slate-600 mt-0.5">{reply.content}</p>
                                    </div>
                                </div>
                            ))}
                            
                            <div className="flex gap-2 mt-4">
                                <input 
                                    type="text"
                                    placeholder="Viết bình luận..."
                                    className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-primary"
                                    value={replyContent[post.id] || ''}
                                    onChange={(e) => setReplyContent({...replyContent, [post.id]: e.target.value})}
                                />
                                <button 
                                    className="text-primary p-2 hover:bg-primary/10 rounded-lg transition-colors"
                                    onClick={() => handleReply(post.id)}
                                >
                                    <MessageCircle className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    </div>
                ))
            )}
        </div>
    </div>
  );
};

export default Forum;