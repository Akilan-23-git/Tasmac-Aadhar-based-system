import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Sun, Moon, Bell, User } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { useAppContext } from '../context/AppContext';

import { Emblem } from './Emblem';
import { NotificationDropdown } from './NotificationDropdown';

export const Header: React.FC = () => {
  const { t } = useTranslation();
  const { language, setLanguage, user, notifications, unreadCount, markDropdownOpened } = useAppContext();
  const [time, setTime] = useState(new Date());
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleToggleNotifications = () => {
    if (!showNotifications) {
      markDropdownOpened();
    }
    setShowNotifications(!showNotifications);
  };

  return (
    <header className="fixed top-0 left-0 right-0 h-[48px] md:h-16 bg-primary z-[60] border-b border-gold/30 flex items-center px-4 justify-between text-white overflow-hidden shadow-lg">
      {/* Left side */}
      <div className="flex items-center gap-2 md:gap-3">
        <Emblem height={28} className="md:h-[36px]" onDark />
        <div className="w-px h-6 md:h-8 bg-white/20 mx-0.5 md:mx-1" />
        <div className="flex flex-col">
          <span className="font-serif-tamil text-[11px] md:text-[13px] leading-tight font-bold whitespace-nowrap">
            தமிழ்நாடு அரசு
          </span>
          <span className="font-sans text-[9px] md:text-[10px] opacity-80 font-black tracking-tight uppercase whitespace-nowrap">
            TASMAC <span className="hidden md:inline">— TNPDS Liquor Control System</span>
          </span>
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3 md:gap-4">
        {/* Live Clock - Hidden on Mobile */}
        <div className="hidden md:flex flex-col items-end mr-2 font-mono">
          <span className="text-[10px] leading-none opacity-60">
            {time.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}
          </span>
          <span className="text-sm font-bold leading-none mt-1">
            {time.toLocaleTimeString(undefined, { hour12: true, hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        {/* Lang Toggle Pill */}
        <button 
          onClick={() => setLanguage(language === 'en' ? 'ta' : 'en')}
          className="bg-white/15 hover:bg-white/25 px-2.5 py-1 rounded-full text-[10px] font-extrabold tracking-tighter transition-all border border-white/10 uppercase active:scale-95"
        >
          {language === 'en' ? 'தமிழ்' : 'English'}
        </button>

        {/* Notifications & User */}
        <div className="flex items-center gap-1 md:gap-2 relative">
          <button 
            type="button"
            onClick={handleToggleNotifications}
            className="relative p-1.5 md:p-2 hover:bg-white/10 rounded-full transition-colors cursor-pointer text-white bg-transparent border-none outline-none active:scale-95 transition-all"
            id="officer-bell-button"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[14px] h-[14px] px-1 bg-gold text-primary text-[8px] font-black rounded-full flex items-center justify-center ring-2 ring-primary animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {showNotifications && (
              <>
                <div className="fixed inset-0 z-[80] bg-black/60 backdrop-blur-[2px]" onClick={() => setShowNotifications(false)} />
                <NotificationDropdown onClose={() => setShowNotifications(false)} />
              </>
            )}
          </AnimatePresence>
          
          <div className="hidden md:flex items-center gap-2 bg-white/10 px-2 py-1.5 rounded-xl border border-white/10">
            <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center border border-white/20">
              <User size={16} />
            </div>
            <div className="text-left">
              <div className="text-[10px] font-bold opacity-60 leading-none">ROLE</div>
              <div className="text-[11px] font-black tracking-tight uppercase">{user?.role?.split(' ')[0] || 'GUEST'}</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
