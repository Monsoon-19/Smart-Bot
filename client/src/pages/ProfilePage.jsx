import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useChat } from '../hooks/useChat';
import api from '../services/api';
import Avatar from '../components/ui/Avatar';
import { formatDate } from '../utils/helpers';

const ProfilePage = () => {
  const { user } = useAuth();
  const { conversations } = useChat();
  const navigate = useNavigate();
  const [usage, setUsage] = useState(null);

  useEffect(() => {
    const fetchUsage = async () => {
      try {
        const { data } = await api.get('/usage?days=30');
        setUsage(data.totals);
      } catch { /* ignore */ }
    };
    fetchUsage();
  }, []);

  return (
    <div className="min-h-screen bg-dark-50 dark:bg-dark-950 p-4 md:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <button onClick={() => navigate('/')} className="btn-ghost flex items-center gap-2 text-sm text-dark-500">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          Back to Chat
        </button>

        <div className="card p-8">
          <div className="flex items-center gap-4 mb-6">
            <Avatar name={user?.name} size="lg" />
            <div>
              <h1 className="text-xl font-bold text-dark-900 dark:text-dark-100">{user?.name}</h1>
              <p className="text-dark-500">{user?.email}</p>
              <p className="text-xs text-dark-400 mt-1">Joined {formatDate(user?.createdAt)}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-dark-50 dark:bg-dark-800 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-primary-500">{conversations.length}</p>
              <p className="text-xs text-dark-400 mt-1">Total Chats</p>
            </div>
            <div className="bg-dark-50 dark:bg-dark-800 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-emerald-500">{usage?.requestCount || 0}</p>
              <p className="text-xs text-dark-400 mt-1">Messages (30d)</p>
            </div>
            <div className="bg-dark-50 dark:bg-dark-800 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-amber-500">{usage?.totalTokens?.toLocaleString() || 0}</p>
              <p className="text-xs text-dark-400 mt-1">Tokens Used</p>
            </div>
            <div className="bg-dark-50 dark:bg-dark-800 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-violet-500">{usage?.promptTokens?.toLocaleString() || 0}</p>
              <p className="text-xs text-dark-400 mt-1">Prompt Tokens</p>
            </div>
          </div>
        </div>

        {/* Recent chats */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-dark-900 dark:text-dark-100 mb-4">Recent Chats</h2>
          {conversations.length === 0 ? (
            <p className="text-dark-400 text-sm text-center py-4">No chats yet</p>
          ) : (
            <div className="space-y-2">
              {conversations.slice(0, 10).map((conv) => (
                <div key={conv._id} onClick={() => navigate('/')} className="flex items-center justify-between p-3 rounded-xl hover:bg-dark-50 dark:hover:bg-dark-800 cursor-pointer transition-colors">
                  <span className="text-sm text-dark-700 dark:text-dark-300 truncate">{conv.title}</span>
                  <span className="text-xs text-dark-400 shrink-0 ml-2">{formatDate(conv.updatedAt)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
