import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertOctagon, ArrowRight, ShieldAlert, X } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';

export const CriticalBanner: React.FC = () => {
  const { notifications, markRead, dismissNotification, language } = useAppContext();
  const navigate = useNavigate();

  // Find first active, unread high-priority or critical alert
  const activeAlert = notifications.find(
    n => !n.read && !n.dismissed && (n.priority === 'CRITICAL' || n.priority === 'HIGH')
  );

  if (!activeAlert) return null;

  const isCritical = activeAlert.priority === 'CRITICAL';
  const displayTitle = language === 'ta' && activeAlert.titleTa ? activeAlert.titleTa : activeAlert.title;
  const displayDesc = language === 'ta' && activeAlert.descriptionTa ? activeAlert.descriptionTa : activeAlert.description;

  const handleAcknowledge = () => {
    markRead(activeAlert.id);
    if (activeAlert.actions && activeAlert.actions.length > 0) {
      const action = activeAlert.actions[0];
      if (action.type === 'navigate') {
        navigate(action.target);
      }
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -50, opacity: 0 }}
        transition={{ type: "spring", damping: 20, stiffness: 200 }}
        className="w-full bg-bg-surface border-b-2 border-error/50 relative overflow-hidden z-40 shadow-md font-sans"
      >
        {/* Pulsating danger light ray */}
        <div className={`absolute top-0 left-0 bottom-0 w-1.5 ${isCritical ? 'bg-error animate-pulse' : 'bg-warning'}`} />
        
        <div className="max-w-7xl mx-auto px-4 py-2.5 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`p-1.5 rounded-full ${isCritical ? 'bg-error/15 text-error animate-bounce' : 'bg-warning/15 text-warning'}`}>
              {isCritical ? <AlertOctagon size={16} /> : <ShieldAlert size={16} />}
            </div>
            
            <div className="text-left">
              <span className="text-[10px] font-black uppercase tracking-wider text-error block leading-none">
                {isCritical ? 'EMERGENCY SHIELD PROTOCOL' : 'HIGH RISK EXCEPTION WARNING'}
              </span>
              <h4 className="text-xs font-black text-text-primary mt-1 flex items-center gap-2">
                <span>{displayTitle}</span>
                <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                  activeAlert.priority === 'CRITICAL' ? 'bg-error text-white' : 'bg-warning text-primary'
                }`}>
                  {activeAlert.priority}
                </span>
              </h4>
              <p className="text-[11px] text-text-secondary mt-0.5 max-w-2xl font-medium leading-relaxed truncate">
                {displayDesc}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 max-md:w-full max-md:justify-end">
            <button
              onClick={handleAcknowledge}
              className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-lg shadow-sm flex items-center gap-1 transition-all active:scale-95 text-white ${
                isCritical ? 'bg-error hover:bg-error/90' : 'bg-text-primary hover:bg-text-primary/95'
              }`}
            >
              <span>{language === 'ta' ? 'அங்கீகரிக்கவும்' : 'Acknowledge Action'}</span>
              <ArrowRight size={12} />
            </button>
            
            <button
              onClick={() => dismissNotification(activeAlert.id)}
              className="p-1.5 text-text-muted hover:text-text-primary hover:bg-border/20 rounded-full transition-all"
              title="Dismiss banner"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
