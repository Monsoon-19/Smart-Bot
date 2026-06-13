import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getSharedChat } from '../services/shareService';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import CodeBlock from '../components/chat/CodeBlock';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { formatTimestamp } from '../utils/helpers';

const SharedChatPage = () => {
  const { shareId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchShared = async () => {
      try {
        const { data: result } = await getSharedChat(shareId);
        setData(result);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load shared chat');
      }
      setLoading(false);
    };
    fetchShared();
  }, [shareId]);

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-white dark:bg-dark-950"><LoadingSpinner size="lg" /></div>;
  if (error) return <div className="min-h-screen flex items-center justify-center bg-white dark:bg-dark-950"><div className="text-center"><p className="text-4xl mb-4">🔗</p><p className="text-dark-500">{error}</p></div></div>;

  return (
    <div className="min-h-screen bg-white dark:bg-dark-950">
      <header className="border-b border-dark-100 dark:border-dark-800 p-4">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-violet-600 rounded-lg flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
          </div>
          <div>
            <h1 className="font-semibold text-dark-900 dark:text-dark-100">{data.conversation?.title}</h1>
            <p className="text-xs text-dark-400">Shared conversation (read-only)</p>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto">
        {data.messages?.map((msg) => (
          <div key={msg._id} className={`flex gap-4 px-4 py-6 md:px-8 ${msg.role !== 'user' ? 'bg-dark-50/50 dark:bg-dark-900/50' : ''}`}>
            <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-emerald-500' : 'bg-gradient-to-br from-primary-500 to-violet-600'}`}>
              <span className="text-white text-xs font-bold">{msg.role === 'user' ? 'U' : 'AI'}</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-semibold text-dark-800 dark:text-dark-200">{msg.role === 'user' ? 'User' : 'AI'}</span>
                <span className="text-xs text-dark-400">{formatTimestamp(msg.timestamp)}</span>
              </div>
              <div className="markdown-content text-dark-800 dark:text-dark-200 text-[15px]">
                <ReactMarkdown remarkPlugins={[remarkGfm]} components={{
                  code({ inline, className, children, ...props }) {
                    if (inline) return <code className={className} {...props}>{children}</code>;
                    return <CodeBlock className={className}>{children}</CodeBlock>;
                  },
                }}>{msg.content}</ReactMarkdown>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SharedChatPage;
