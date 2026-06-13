import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useChat } from '../../hooks/useChat';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import SearchBar from '../ui/SearchBar';
import ThemeToggle from '../ui/ThemeToggle';
import Avatar from '../ui/Avatar';
import Modal from '../ui/Modal';
import { truncateText, formatDate } from '../../utils/helpers';

const Sidebar = ({ isOpen, onClose }) => {
  const { conversations, activeConversation, fetchConversations, selectConversation, createNewChat, removeConversation, renameConversation, clearAll, pagination } = useChat();
  const { user, logout } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [showDeleteAll, setShowDeleteAll] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchConversations({ search: searchQuery });
  }, [fetchConversations, searchQuery]);

  const handleSearch = useCallback((query) => {
    setSearchQuery(query);
  }, []);

  const handleNewChat = () => {
    createNewChat();
    onClose?.();
  };

  const handleSelect = (conv) => {
    selectConversation(conv);
    onClose?.();
  };

  const handleRename = async (id) => {
    if (!editTitle.trim()) return;
    try {
      await renameConversation(id, editTitle.trim());
      setEditingId(null);
      success('Chat renamed');
    } catch { error('Failed to rename'); }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    try {
      await removeConversation(id);
      success('Chat deleted');
    } catch { error('Failed to delete'); }
  };

  const handleDeleteAll = async () => {
    try {
      await clearAll();
      setShowDeleteAll(false);
      success('All chats deleted');
    } catch { error('Failed to delete'); }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const loadMore = () => {
    if (pagination.currentPage < pagination.totalPages) {
      fetchConversations({ page: pagination.currentPage + 1, search: searchQuery });
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose} />}

      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-dark-50 dark:bg-dark-900 border-r border-dark-100 dark:border-dark-800 flex flex-col transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        {/* Header */}
        <div className="p-4 space-y-3">
          <button onClick={handleNewChat} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-dark-200 dark:border-dark-700 hover:bg-dark-100 dark:hover:bg-dark-800 transition-colors text-sm font-medium text-dark-700 dark:text-dark-300">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            New Chat
          </button>
          <SearchBar onSearch={handleSearch} placeholder="Search chats..." />
        </div>

        {/* Conversations list */}
        <div className="flex-1 overflow-y-auto px-2 space-y-0.5">
          {conversations.map((conv) => (
            <div
              key={conv._id}
              onClick={() => handleSelect(conv)}
              className={`group flex items-center gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition-colors ${
                activeConversation?._id === conv._id
                  ? 'bg-dark-200 dark:bg-dark-700'
                  : 'hover:bg-dark-100 dark:hover:bg-dark-800'
              }`}
            >
              <svg className="w-4 h-4 text-dark-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>

              {editingId === conv._id ? (
                <input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  onBlur={() => handleRename(conv._id)}
                  onKeyDown={(e) => e.key === 'Enter' && handleRename(conv._id)}
                  className="flex-1 bg-white dark:bg-dark-800 px-2 py-0.5 rounded text-sm focus:outline-none focus:ring-1 focus:ring-primary-500"
                  autoFocus
                  onClick={(e) => e.stopPropagation()}
                />
              ) : (
                <span className="flex-1 text-sm text-dark-700 dark:text-dark-300 truncate">{truncateText(conv.title, 30)}</span>
              )}

              {/* Actions (visible on hover) */}
              <div className="hidden group-hover:flex items-center gap-0.5 shrink-0">
                <button
                  onClick={(e) => { e.stopPropagation(); setEditingId(conv._id); setEditTitle(conv.title); }}
                  className="p-1 rounded hover:bg-dark-200 dark:hover:bg-dark-600 text-dark-400"
                  title="Rename"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                </button>
                <button onClick={(e) => handleDelete(conv._id, e)} className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30 text-dark-400 hover:text-red-500" title="Delete">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            </div>
          ))}

          {/* Load more */}
          {pagination.currentPage < pagination.totalPages && (
            <button onClick={loadMore} className="w-full py-2 text-xs text-primary-500 hover:text-primary-600 font-medium">
              Load more...
            </button>
          )}

          {conversations.length === 0 && (
            <div className="text-center py-8 text-dark-400 text-sm">No conversations yet</div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-dark-100 dark:border-dark-800 space-y-2">
          {conversations.length > 0 && (
            <button onClick={() => setShowDeleteAll(true)} className="w-full text-xs text-dark-400 hover:text-red-500 py-1.5 transition-colors">
              Delete all chats
            </button>
          )}

          <div className="flex items-center justify-between">
            <ThemeToggle />
            <div className="flex items-center gap-2">
              <button onClick={() => navigate('/settings')} className="btn-ghost p-1.5" title="Settings">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              </button>
            </div>
          </div>

          {/* User info */}
          <div className="flex items-center gap-2 p-2 rounded-xl hover:bg-dark-100 dark:hover:bg-dark-800 cursor-pointer" onClick={() => navigate('/profile')}>
            <Avatar name={user?.name} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-dark-800 dark:text-dark-200 truncate">{user?.name}</p>
              <p className="text-xs text-dark-400 truncate">{user?.email}</p>
            </div>
            <button onClick={(e) => { e.stopPropagation(); handleLogout(); }} className="text-dark-400 hover:text-red-500 p-1" title="Logout">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            </button>
          </div>
        </div>
      </aside>

      <Modal isOpen={showDeleteAll} onClose={() => setShowDeleteAll(false)} title="Delete all chats?" onConfirm={handleDeleteAll} confirmText="Delete All" confirmClass="btn-danger">
        <p>This will delete all your conversations. This action cannot be undone.</p>
      </Modal>
    </>
  );
};

export default Sidebar;
