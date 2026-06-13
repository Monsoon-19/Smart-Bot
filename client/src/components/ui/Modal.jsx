const Modal = ({ isOpen, onClose, title, children, onConfirm, confirmText = 'Confirm', confirmClass = 'btn-primary' }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      <div
        className="relative bg-white dark:bg-dark-900 rounded-2xl shadow-2xl w-full max-w-md p-6 animate-bounce-in"
        onClick={(e) => e.stopPropagation()}
      >
        {title && <h3 className="text-lg font-semibold text-dark-900 dark:text-dark-100 mb-4">{title}</h3>}
        <div className="text-dark-600 dark:text-dark-400 mb-6">{children}</div>
        <div className="flex justify-end gap-3">
          <button onClick={onClose} className="btn-ghost">Cancel</button>
          {onConfirm && <button onClick={onConfirm} className={confirmClass}>{confirmText}</button>}
        </div>
      </div>
    </div>
  );
};

export default Modal;
