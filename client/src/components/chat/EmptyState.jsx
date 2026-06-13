import { useChat } from '../../hooks/useChat';

const suggestions = [
  { icon: '💡', text: 'Explain quantum computing', desc: 'in simple terms' },
  { icon: '✍️', text: 'Write a creative story', desc: 'about a time traveler' },
  { icon: '🧑‍💻', text: 'Help me debug my code', desc: 'find and fix errors' },
  { icon: '📊', text: 'Analyze this data', desc: 'and provide insights' },
];

const EmptyState = () => {
  const { sendMessage } = useChat();

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 animate-fade-in">
      <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-violet-600 rounded-2xl flex items-center justify-center mb-6 shadow-xl shadow-primary-500/20">
        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
      </div>
      <h2 className="text-2xl font-bold text-dark-900 dark:text-dark-100 mb-2">How can I help you today?</h2>
      <p className="text-dark-500 mb-8 text-center max-w-md">Start a conversation or try one of these suggestions</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl w-full">
        {suggestions.map((s, i) => (
          <button
            key={i}
            onClick={() => sendMessage(`${s.text} ${s.desc}`)}
            className="flex items-start gap-3 p-4 rounded-xl border border-dark-200 dark:border-dark-700 hover:bg-dark-50 dark:hover:bg-dark-800 transition-all text-left group hover:border-primary-300 dark:hover:border-primary-700"
          >
            <span className="text-2xl">{s.icon}</span>
            <div>
              <p className="font-medium text-dark-800 dark:text-dark-200 text-sm">{s.text}</p>
              <p className="text-xs text-dark-400 dark:text-dark-500">{s.desc}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default EmptyState;
