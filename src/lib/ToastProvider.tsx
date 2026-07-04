import React, { createContext, useContext, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType, duration?: number) => void;
  success: (message: string, duration?: number) => void;
  error: (message: string, duration?: number) => void;
  warning: (message: string, duration?: number) => void;
  info: (message: string, duration?: number) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const hideToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: ToastType = 'info', duration = 4000) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type, duration }]);
    
    if (duration > 0) {
      setTimeout(() => {
        hideToast(id);
      }, duration);
    }
  }, [hideToast]);

  const success = useCallback((message: string, duration?: number) => showToast(message, 'success', duration), [showToast]);
  const error = useCallback((message: string, duration?: number) => showToast(message, 'error', duration), [showToast]);
  const warning = useCallback((message: string, duration?: number) => showToast(message, 'warning', duration), [showToast]);
  const info = useCallback((message: string, duration?: number) => showToast(message, 'info', duration), [showToast]);

  return (
    <ToastContext.Provider value={{ showToast, success, error, warning, info }}>
      {children}
      
      {/* Toast Container - Stacked in the top right with defensive spacing */}
      <div 
        id="toast-notification-container" 
        className="fixed top-6 right-6 z-[9999] flex flex-col gap-3 w-full max-w-sm pointer-events-none"
      >
        <AnimatePresence>
          {toasts.map((toast) => {
            let icon = <Info className="w-5 h-5" />;
            let styles = "";
            
            switch (toast.type) {
              case 'success':
                icon = <CheckCircle className="w-5 h-5 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />;
                styles = "bg-emerald-50 border-emerald-200/80 text-emerald-900 dark:bg-emerald-950/50 dark:border-emerald-800/60 dark:text-emerald-200 shadow-emerald-100/20 dark:shadow-none";
                break;
              case 'error':
                icon = <AlertTriangle className="w-5 h-5 text-rose-500 dark:text-rose-400 shrink-0 mt-0.5" />;
                styles = "bg-rose-50 border-rose-200/80 text-rose-900 dark:bg-rose-950/50 dark:border-rose-800/60 dark:text-rose-200 shadow-rose-100/20 dark:shadow-none";
                break;
              case 'warning':
                icon = <AlertCircle className="w-5 h-5 text-amber-500 dark:text-amber-400 shrink-0 mt-0.5" />;
                styles = "bg-amber-50 border-amber-200/80 text-amber-900 dark:bg-amber-950/50 dark:border-amber-800/60 dark:text-amber-200 shadow-amber-100/20 dark:shadow-none";
                break;
              case 'info':
                icon = <Info className="w-5 h-5 text-sky-500 dark:text-sky-400 shrink-0 mt-0.5" />;
                styles = "bg-sky-50 border-sky-200/80 text-sky-900 dark:bg-sky-950/50 dark:border-sky-800/60 dark:text-sky-200 shadow-sky-100/20 dark:shadow-none";
                break;
            }

            return (
              <motion.div
                key={toast.id}
                id={`toast-item-${toast.id}`}
                initial={{ opacity: 0, y: -16, scale: 0.92, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.95, y: -8, filter: "blur(2px)", transition: { duration: 0.15 } }}
                layout
                className={`pointer-events-auto flex items-start gap-3 p-4 rounded-2xl border shadow-xl ${styles} font-sans text-xs font-bold leading-relaxed tracking-wide select-none`}
              >
                {icon}
                <div className="flex-1 pr-2">
                  {toast.message}
                </div>
                <button
                  id={`toast-close-${toast.id}`}
                  onClick={() => hideToast(toast.id)}
                  className="text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-300 cursor-pointer transition-colors p-1 rounded-lg hover:bg-slate-500/10 shrink-0 -mt-1 -mr-1"
                  aria-label="Close notification"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};
