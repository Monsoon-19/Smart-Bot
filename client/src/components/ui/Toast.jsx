import { useToast } from '../../hooks/useToast';

const Toast = () => {
  const { toasts, removeToast } = useToast();

  const icons = {
    success: '✓', error: '✕', info: 'ℹ',
  };

  const colors = {
    success: 'bg-emerald-500', error: 'bg-red-500', info: 'bg-primary-500',
  };

  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`animate-slide-up flex items-center gap-3 px-4 py-3 rounded-xl text-white shadow-2xl min-w-[280px] max-w-[400px] ${colors[toast.type]}`}
        >
          <span className="text-lg font-bold">{icons[toast.type]}</span>
          <p className="flex-1 text-sm font-medium">{toast.message}</p>
          <button onClick={() => removeToast(toast.id)} className="opacity-70 hover:opacity-100 text-lg">×</button>
        </div>
      ))}
    </div>
  );
};

export default Toast;
