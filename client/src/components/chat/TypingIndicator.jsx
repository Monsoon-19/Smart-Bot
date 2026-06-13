const TypingIndicator = () => (
  <div className="flex items-center gap-1 px-4 py-3">
    <div className="flex gap-1">
      <div className="w-2 h-2 bg-dark-400 dark:bg-dark-500 rounded-full animate-pulse-dot" style={{ animationDelay: '0s' }} />
      <div className="w-2 h-2 bg-dark-400 dark:bg-dark-500 rounded-full animate-pulse-dot" style={{ animationDelay: '0.2s' }} />
      <div className="w-2 h-2 bg-dark-400 dark:bg-dark-500 rounded-full animate-pulse-dot" style={{ animationDelay: '0.4s' }} />
    </div>
    <span className="text-sm text-dark-500 ml-2">AI is thinking...</span>
  </div>
);

export default TypingIndicator;
