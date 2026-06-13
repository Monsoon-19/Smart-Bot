import { useTheme } from '../../hooks/useTheme';

const ThemeToggle = ({ className = '' }) => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className={`relative w-14 h-7 rounded-full transition-colors duration-300 ${theme === 'dark' ? 'bg-primary-600' : 'bg-dark-300'} ${className}`}
      aria-label="Toggle theme"
    >
      <div className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow-md flex items-center justify-center transition-transform duration-300 ${theme === 'dark' ? 'translate-x-7' : 'translate-x-0.5'}`}>
        <span className="text-sm">{theme === 'dark' ? '🌙' : '☀️'}</span>
      </div>
    </button>
  );
};

export default ThemeToggle;
