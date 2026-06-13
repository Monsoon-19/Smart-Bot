import { useState, memo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import CodeBlock from './CodeBlock';
import Avatar from '../ui/Avatar';
import { useAuth } from '../../hooks/useAuth';
import { useChat } from '../../hooks/useChat';
import { useToast } from '../../hooks/useToast';
import { copyToClipboard, formatTimestamp, wordCount, charCount } from '../../utils/helpers';

const MessageBubble = memo(({ message }) => {
  const { user } = useAuth();
  const { deleteMsg, editMsg, regenerateMessage } = useChat();
  const { success, error } = useToast();
  const [showActions, setShowActions] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);

  const isUser = message.role === 'user';

  const handleCopy = async () => {
    await copyToClipboard(message.content);
    success('Copied to clipboard');
  };

  const handleDelete = async () => {
    try {
      await deleteMsg(message._id);
      success('Message deleted');
    } catch { error('Failed to delete'); }
  };

  const handleEdit = async () => {
    if (editContent.trim() === message.content.trim()) {
      setIsEditing(false);
      return;
    }
    try {
      await editMsg(message._id, editContent);
      setIsEditing(false);
      success('Message edited');
    } catch { error('Failed to edit'); }
  };

  const handleRegenerate = async () => {
    try {
      await regenerateMessage(message._id);
    } catch { error('Failed to regenerate'); }
  };

  return (
    <div
      className={`group flex gap-4 px-4 py-6 md:px-8 lg:px-16 xl:px-32 animate-fade-in ${isUser ? '' : 'bg-dark-50/50 dark:bg-dark-900/50'}`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      {/* Avatar */}
      {isUser ? (
        <Avatar name={user?.name || 'U'} size="sm" />
      ) : (
        <div className="w-7 h-7 bg-gradient-to-br from-primary-500 to-violet-600 rounded-full flex items-center justify-center shrink-0">
          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
        </div>
      )}

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-semibold text-dark-800 dark:text-dark-200">{isUser ? 'You' : 'AI'}</span>
          <span className="text-xs text-dark-400">{formatTimestamp(message.timestamp)}</span>
          {message.editedAt && <span className="text-xs text-dark-400 italic">(edited)</span>}
        </div>

        {isEditing ? (
          <div className="space-y-2">
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="input-field min-h-[80px] text-sm"
              autoFocus
            />
            <div className="flex gap-2">
              <button onClick={handleEdit} className="btn-primary text-sm py-1.5 px-3">Save & Submit</button>
              <button onClick={() => { setIsEditing(false); setEditContent(message.content); }} className="btn-ghost text-sm py-1.5 px-3">Cancel</button>
            </div>
          </div>
        ) : (
          <>
            {/* Attachments */}
            {message.attachments?.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-2">
                {message.attachments.map((att, i) => (
                  att.type?.startsWith('image/') ? (
                    <img key={i} src={att.url} alt={att.name} className="w-32 h-32 object-cover rounded-lg" />
                  ) : (
                    <div key={i} className="flex items-center gap-2 px-3 py-1.5 bg-dark-100 dark:bg-dark-800 rounded-lg text-sm">📎 {att.name}</div>
                  )
                ))}
              </div>
            )}

            {/* Message Content */}
            <div className="markdown-content text-dark-800 dark:text-dark-200 text-[15px]">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ inline, className, children, ...props }) {
                    if (inline) return <code className={className} {...props}>{children}</code>;
                    return <CodeBlock className={className}>{children}</CodeBlock>;
                  },
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          </>
        )}

        {/* Actions */}
        {showActions && !isEditing && (
          <div className="flex items-center gap-1 mt-2 animate-fade-in">
            <button onClick={handleCopy} className="btn-ghost text-xs py-1 px-2 text-dark-400 hover:text-dark-600 dark:hover:text-dark-300" title="Copy">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
            </button>
            {isUser && (
              <button onClick={() => setIsEditing(true)} className="btn-ghost text-xs py-1 px-2 text-dark-400 hover:text-dark-600 dark:hover:text-dark-300" title="Edit">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
              </button>
            )}
            {!isUser && (
              <button onClick={handleRegenerate} className="btn-ghost text-xs py-1 px-2 text-dark-400 hover:text-dark-600 dark:hover:text-dark-300" title="Regenerate">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
              </button>
            )}
            <button onClick={handleDelete} className="btn-ghost text-xs py-1 px-2 text-dark-400 hover:text-red-500" title="Delete">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            </button>
            <span className="text-[10px] text-dark-400 ml-2">{wordCount(message.content)}w · {charCount(message.content)}c</span>
          </div>
        )}
      </div>
    </div>
  );
});

MessageBubble.displayName = 'MessageBubble';
export default MessageBubble;
