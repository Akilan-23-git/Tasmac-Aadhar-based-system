import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAppContext } from '../context/AppContext';
import { CheckCircle, AlertCircle, Info, XCircle, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useAppContext();

  const getIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle className="text-success" size={20} />;
      case 'error': return <XCircle className="text-error" size={20} />;
      case 'warning': return <AlertCircle className="text-warning" size={20} />;
      default: return <Info className="text-primary" size={20} />;
    }
  };

  const getBg = (type: string) => {
    switch (type) {
      case 'success': return 'bg-success/10 border-success/20';
      case 'error': return 'bg-error/10 border-error/20';
      case 'warning': return 'bg-warning/10 border-warning/20';
      default: return 'bg-primary/10 border-primary/20';
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 20, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 20, scale: 0.9 }}
            className={`pointer-events-auto min-w-[300px] max-w-[400px] p-4 rounded-xl border flex items-start gap-3 shadow-lg backdrop-blur-md ${getBg(toast.type)}`}
          >
            <div className="mt-0.5">{getIcon(toast.type)}</div>
            <div className="flex-1 text-sm font-medium text-text">{toast.message}</div>
            <button 
              onClick={() => removeToast(toast.id)}
              className="text-text/40 hover:text-text/80 transition-colors"
            >
              <X size={16} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
