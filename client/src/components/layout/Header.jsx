import { useState } from 'react';
import { useChat } from '../../hooks/useChat';
import { useToast } from '../../hooks/useToast';
import { exportAsTxt, exportAsPdf } from '../../utils/exportChat';
import { createShare } from '../../services/shareService';
import { copyToClipboard } from '../../utils/helpers';

const Header = ({ onToggleSidebar }) => {
  const { activeConversation, messages } = useChat();
  const { success, error } = useToast();
  const [showExport, setShowExport] = useState(false);

  const handleExportTxt = () => {
    exportAsTxt(messages, activeConversation?.title || 'Chat');
    setShowExport(false);
    success('Exported as TXT');
  };

  const handleExportPdf = () => {
    exportAsPdf(messages, activeConversation?.title || 'Chat');
    setShowExport(false);
    success('Exported as PDF');
  };

  const handleShare = async () => {
    if (!activeConversation) return;
    try {
      const { data } = await createShare(activeConversation._id);
      await copyToClipboard(data.shareUrl);
      success('Share link copied!');
    } catch (err) {
      error(err.response?.data?.message || 'Failed to share');
    }
  };

  return (
    <header className="h-14 border-b border-dark-100 dark:border-dark-800 bg-white dark:bg-dark-950 flex items-center justify-between px-4 shrink-0">
      {/* Left: sidebar toggle */}
      <div className="flex items-center gap-3">
        <button onClick={onToggleSidebar} className="lg:hidden btn-ghost p-1.5">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
        </button>
        <h1 className="text-sm font-semibold text-dark-800 dark:text-dark-200 truncate max-w-[300px]">
          {activeConversation?.title || 'New Chat'}
        </h1>
      </div>

      {/* Right: actions */}
      {activeConversation && messages.length > 0 && (
        <div className="flex items-center gap-1">
          <button onClick={handleShare} className="btn-ghost text-sm flex items-center gap-1.5 text-dark-500" title="Share">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
            Share
          </button>

          <div className="relative">
            <button onClick={() => setShowExport(!showExport)} className="btn-ghost text-sm flex items-center gap-1.5 text-dark-500">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
              Export
            </button>

            {showExport && (
              <div className="absolute right-0 top-full mt-1 w-44 bg-white dark:bg-dark-800 rounded-xl shadow-xl border border-dark-100 dark:border-dark-700 py-1 z-50 animate-fade-in">
                <button onClick={handleExportTxt} className="w-full text-left px-4 py-2 text-sm text-dark-700 dark:text-dark-300 hover:bg-dark-50 dark:hover:bg-dark-700">📄 Export as TXT</button>
                <button onClick={handleExportPdf} className="w-full text-left px-4 py-2 text-sm text-dark-700 dark:text-dark-300 hover:bg-dark-50 dark:hover:bg-dark-700">📑 Export as PDF</button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
