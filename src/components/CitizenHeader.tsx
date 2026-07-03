import React from 'react';
import { Bell, User, LogOut } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';

import { EMBLEM_URL } from './Emblem';
import { CitizenNotificationsSheet } from './CitizenNotificationsSheet';

export const CitizenHeader: React.FC = () => {
  const { user, logout, citizenNotifications, markAllCitizenNotificationsRead } = useAppContext();
  const [showDropdown, setShowDropdown] = React.useState(false);
  const [showNotifications, setShowNotifications] = React.useState(false);
  const navigate = useNavigate();

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const unreadCount = citizenNotifications.filter((n) => !n.read).length;

  const handleToggleNotifications = () => {
    if (!showNotifications) {
      markAllCitizenNotificationsRead();
    }
    setShowNotifications(!showNotifications);
  };

  return (
    <header className="fixed top-0 left-0 right-0 h-12 bg-primary z-50 flex items-center justify-between px-4 shadow-lg">
      <div className="flex items-center gap-2" onClick={() => navigate('/citizen/home')}>
        <img src={EMBLEM_URL} alt="TN Logo" className="h-8 w-8 drop-shadow-md" />
        <span className="text-white font-black text-sm tracking-widest uppercase">TASMAC</span>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative">
          <button 
            type="button"
            onClick={handleToggleNotifications}
            className="relative text-white/95 hover:text-white transition-colors border-none bg-transparent outline-none active:scale-95 flex items-center justify-center p-1"
            id="citizen-bell-button"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-gold rounded-full border-2 border-primary animate-pulse" />
            )}
          </button>

          <AnimatePresence>
            {showNotifications && (
              <CitizenNotificationsSheet isOpen={showNotifications} onClose={() => setShowNotifications(false)} />
            )}
          </AnimatePresence>
        </div>
        
        <div className="relative">
          <button 
            onClick={() => setShowDropdown(!showDropdown)}
            className="w-8 h-8 rounded-full border-2 border-white/30 flex items-center justify-center bg-white/10 text-white text-xs font-black overflow-hidden active:scale-95 transition-all"
          >
            {user?.username ? getInitials(user.username) : <User size={16} />}
          </button>

          <AnimatePresence>
            {showDropdown && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowDropdown(false)} />
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-3 w-48 bg-bg-surface rounded-2xl shadow-2xl border border-border z-50 p-2 overflow-hidden"
                >
                  <div className="p-3 border-b border-border/50">
                    <div className="text-sm font-black text-text-primary uppercase truncate">{user?.username}</div>
                    <div className="text-[10px] font-mono text-text-muted mt-0.5">{user?.aadhaar || '9876 XXXX XX98'}</div>
                  </div>
                  <button 
                    onClick={logout}
                    className="w-full flex items-center gap-3 p-3 text-error hover:bg-error-bg rounded-xl transition-all text-xs font-black uppercase tracking-tight"
                  >
                    <LogOut size={16} /> Logout / வெளிநிறுத்தம்
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};
