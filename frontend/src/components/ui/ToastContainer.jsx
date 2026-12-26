import React from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { useToast } from '../../context/ToastContext.jsx';

export function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  const styles = {
    success: {
      icon: CheckCircle2,
      border: 'border-teal-200',
      iconColor: 'text-teal-600',
      bar: 'bg-teal-600',
    },
    error: {
      icon: AlertCircle,
      border: 'border-rose-200',
      iconColor: 'text-rose-600',
      bar: 'bg-rose-600',
    },
    warning: {
      icon: AlertTriangle,
      border: 'border-amber-200',
      iconColor: 'text-amber-600',
      bar: 'bg-amber-500',
    },
    info: {
      icon: Info,
      border: 'border-navy-200',
      iconColor: 'text-navy-700',
      bar: 'bg-navy-800',
    },
  };

  return (
    <div
      className="fixed bottom-20 right-4 left-4 sm:left-auto sm:right-5 md:bottom-5 z-[60] flex flex-col gap-2.5 sm:w-full sm:max-w-sm pointer-events-none no-print"
      aria-live="polite"
    >
      {toasts.map((t) => {
        const cfg = styles[t.type] || styles.info;
        const Icon = cfg.icon;
        return (
          <div
            key={t.id}
            className={`pointer-events-auto relative overflow-hidden rounded-xl border ${cfg.border} bg-white p-3.5 shadow-elevated animate-slide-in-right`}
          >
            <div className={`absolute left-0 top-0 bottom-0 w-1 ${cfg.bar}`} />
            <div className="flex items-start gap-3 pl-1.5">
              <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${cfg.iconColor}`} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900">{t.title}</p>
                {t.message && (
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{t.message}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => removeToast(t.id)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
