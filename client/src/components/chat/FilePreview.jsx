import { formatFileSize } from '../../utils/helpers';

const fileIcons = {
  'application/pdf': '📄',
  'text/plain': '📝',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '📃',
};

const FilePreview = ({ file, onRemove }) => {
  const icon = fileIcons[file?.type] || '📎';

  return (
    <div className="relative group flex items-center gap-2 px-3 py-2 bg-dark-100 dark:bg-dark-800 rounded-lg border border-dark-200 dark:border-dark-700">
      <span className="text-xl">{icon}</span>
      <div className="min-w-0">
        <p className="text-sm font-medium text-dark-800 dark:text-dark-200 truncate">{file?.name}</p>
        <p className="text-xs text-dark-400">{formatFileSize(file?.size || 0)}</p>
      </div>
      {onRemove && (
        <button onClick={onRemove} className="ml-auto text-dark-400 hover:text-red-500 transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      )}
    </div>
  );
};

export default FilePreview;
