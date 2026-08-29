import { useApp } from '@/context/AppContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  const icons = {
    success: <CheckCircle2 size={18} className="text-brand-500" />,
    error: <AlertCircle size={18} className="text-red-500" />,
    info: <Info size={18} className="text-blue-500" />,
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="flex items-center gap-3 animate-slide-in rounded-lg bg-white px-4 py-3 shadow-card-hover"
        >
          {icons[toast.type]}
          <span className="text-sm font-medium text-stone-800">{toast.message}</span>
          <button
            onClick={() => dismissToast(toast.id)}
            className="ml-2 text-stone-300 transition-colors hover:text-stone-600"
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
