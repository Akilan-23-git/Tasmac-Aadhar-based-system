import React from 'react';
import { motion } from 'motion/react';
import { X, Bell, Trash2, CheckSquare, ExternalLink } from 'lucide-react';
import { CitizenNotification } from '../types';
import { useAppContext } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';

interface CitizenNotificationsSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CitizenNotificationsSheet: React.FC<CitizenNotificationsSheetProps> = ({ isOpen, onClose }) => {
  const { 
    citizenNotifications, 
    markCitizenNotificationRead, 
    markAllCitizenNotificationsRead, 
    clearCitizenNotifications,
    language
  } = useAppContext();

  const navigate = useNavigate();

  if (!isOpen) return null;

  const isTamil = language === 'ta';

  const handleActionClick = (notif: CitizenNotification) => {
    markCitizenNotificationRead(notif.id);
    onClose();
    if (notif.actionRoute) {
      navigate(notif.actionRoute);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center">
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
      />

      {/* Sheet panel */}
      <motion.div 
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 220 }}
        className="relative w-full max-w-lg bg-bg-surface rounded-t-[30px] shadow-2xl border-t border-border z-10 overflow-hidden flex flex-col max-h-[85vh]"
      >
        {/* Drag Handle Bar */}
        <div className="w-full flex justify-center py-3">
          <div className="w-12 h-1.5 bg-border rounded-full" />
        </div>

        {/* Header container */}
        <div className="px-5 pb-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <Bell size={18} />
            </div>
            <div>
              <h3 className="text-sm font-black text-text-primary uppercase tracking-tight">
                {isTamil ? 'அறிவிப்புகள்' : 'Notifications'}
              </h3>
              <p className="text-[10px] font-mono text-text-muted">
                {citizenNotifications.length} {isTamil ? 'செய்திகள்' : 'alerts'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {citizenNotifications.length > 0 && (
              <>
                <button 
                  onClick={markAllAllRead}
                  title={isTamil ? "அனைத்தையும் படிக்கவும்" : "Mark all as read"}
                  className="p-2 text-text-muted hover:text-success hover:bg-success/5 rounded-full transition-colors active:scale-90 border-none bg-transparent"
                >
                  <CheckSquare size={16} />
                </button>
                <button 
                  onClick={clearAllNotifications}
                  title={isTamil ? "அனைத்தையும் நீக்கு" : "Clear all"}
                  className="p-2 text-text-muted hover:text-error hover:bg-error/5 rounded-full transition-colors active:scale-90 border-none bg-transparent"
                >
                  <Trash2 size={16} />
                </button>
              </>
            )}
            <button 
              onClick={onClose}
              className="p-2 text-text-muted hover:text-text-primary hover:bg-border/30 rounded-full transition-colors active:scale-90 border-none bg-transparent"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Notifications list */}
        <div className="flex-1 overflow-y-auto min-h-0 divide-y divide-border/60 p-5 space-y-3">
          {citizenNotifications.length === 0 ? (
            <div className="py-20 text-center space-y-3">
              <span className="text-4xl">📭</span>
              <p className="text-xs text-text-muted font-bold uppercase tracking-tight">
                {isTamil ? 'புதிய அறிவிப்புகள் எதுவும் இல்லை' : 'No new notifications'}
              </p>
            </div>
          ) : (
            citizenNotifications.map((notif) => {
              const notifTitle = isTamil && notif.titleTa ? notif.titleTa : notif.title;
              const notifMsg = isTamil && notif.messageTa ? notif.messageTa : notif.message;
              const actionLabel = isTamil && notif.actionLabelTa ? notif.actionLabelTa : notif.actionLabel;

              return (
                <div 
                  key={notif.id}
                  className={`flex gap-3.5 p-4 rounded-2xl transition-all border ${
                    notif.read 
                      ? 'bg-bg-surface border-border/40 opacity-70' 
                      : 'bg-primary/5 border-primary/20 shadow-sm shadow-primary/5'
                  }`}
                >
                  {/* Status Indicator Bar */}
                  <div 
                    className="w-1 rounded-full shrink-0" 
                    style={{ backgroundColor: notif.color || '#3b82f6' }}
                  />

                  {/* Icon Indicator */}
                  <div 
                    className="w-9 h-9 rounded-full flex items-center justify-center text-base shrink-0 select-none shadow-sm"
                    style={{ backgroundColor: `${notif.color || '#3b82f6'}20` }}
                  >
                    {notif.icon || '🔔'}
                  </div>

                  {/* Message details */}
                  <div className="flex-1 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs font-black text-text-primary leading-snug">
                        {notifTitle}
                      </h4>
                      {!notif.read && (
                        <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block mt-1 shrink-0 animate-ping" />
                      )}
                    </div>
                    <p className="text-[11px] text-text-muted leading-relaxed font-medium">
                      {notifMsg}
                    </p>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-[9px] font-mono text-text-muted">
                        {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>

                      <div className="flex items-center gap-2">
                        {actionLabel && notif.actionRoute && (
                          <button
                            onClick={() => handleActionClick(notif)}
                            className="flex items-center gap-1.5 px-3 py-1 bg-primary text-white text-[10px] font-black uppercase rounded-lg shadow-sm hover:bg-primary-hover active:scale-95 transition-all text-center border-none"
                          >
                            {actionLabel} <ExternalLink size={10} />
                          </button>
                        )}
                        {!notif.read && (
                          <button
                            onClick={() => markCitizenNotificationRead(notif.id)}
                            className="text-[9px] font-bold text-primary hover:underline uppercase tracking-tight border-none bg-transparent"
                          >
                            {isTamil ? 'படித்ததாகக் குறி' : 'Mark active'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </motion.div>
    </div>
  );

  function markAllAllRead() {
    markAllCitizenNotificationsRead();
  }

  function clearAllNotifications() {
    clearCitizenNotifications();
  }
};
