import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const TOAST_STYLES = {
  success: {
    icon: CheckCircle2,
    classes:
      'border-emerald-200 bg-emerald-50/95 text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-950/90 dark:text-emerald-200',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
  },
  error: {
    icon: AlertCircle,
    classes:
      'border-rose-200 bg-rose-50/95 text-rose-900 dark:border-rose-500/30 dark:bg-rose-950/90 dark:text-rose-200',
    iconColor: 'text-rose-600 dark:text-rose-400',
  },
  info: {
    icon: Info,
    classes:
      'border-indigo-200 bg-indigo-50/95 text-indigo-900 dark:border-indigo-500/30 dark:bg-indigo-950/90 dark:text-indigo-200',
    iconColor: 'text-indigo-600 dark:text-indigo-400',
  },
};

export default function Toast({ toast, onClose }) {
  if (!toast) return null;
  const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
  const Icon = style.icon;

  return (
    <div className="fixed bottom-5 right-5 z-[60] max-w-sm animate-fade-in">
      <div
        className={`flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-xl backdrop-blur-md ${style.classes}`}
        role="status"
      >
        <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${style.iconColor}`} />
        <p className="text-sm font-medium leading-snug">{toast.message}</p>
        <button
          onClick={onClose}
          className="ml-1 rounded-lg p-0.5 opacity-60 transition hover:opacity-100"
          aria-label="Dismiss notification"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
