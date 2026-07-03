import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { Home, ClipboardList, Bell, ShieldOff, HelpCircle } from 'lucide-react';
import { cn } from '../lib/utils';
import { useTranslation } from 'react-i18next';

export const CitizenBottomNav: React.FC = () => {
  const { t } = useTranslation();
  const location = useLocation();

  const navItems = [
    { icon: Home, label: 'முகப்பு', en: 'Home', path: '/citizen/home' },
    { icon: ClipboardList, label: 'வரலாறு', en: 'History', path: '/citizen/history' },
    { icon: Bell, label: 'அறிவிப்பு', en: 'Alerts', path: '/citizen/home#alerts' },
    { icon: ShieldOff, label: 'தடை', en: 'Exclusion', path: '/citizen/exclusion' },
    { icon: HelpCircle, label: 'உதவி', en: 'Help', path: '/citizen/help' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-[72px] bg-bg-surface border-t-2 border-border z-50 flex items-center justify-around px-1 pb-safe shadow-[0_-4px_24px_rgba(0,0,0,0.15)]">
      {navItems.map((item) => {
        const isActive = location.pathname === item.path || (item.path.includes('#') && location.hash === '#alerts' && location.pathname === '/citizen/home');
        
        return (
          <NavLink
            key={item.path}
            to={item.path}
            className="contents"
          >
            <motion.div
              whileTap={{ scale: 0.9 }}
              className={cn(
                "flex flex-col items-center justify-center gap-1 w-full h-full relative transition-colors duration-200",
                isActive ? "text-primary bg-primary-light/5" : "text-text-muted"
              )}
            >
              {isActive && (
                <motion.div 
                  layoutId="citizenMobileNavActive"
                  className="absolute top-0 left-1/4 right-1/4 h-1 bg-primary rounded-b-full shadow-[0_2px_10px_rgba(0,85,164,0.4)]" 
                />
              )}
              <item.icon size={22} className={cn("transition-all", isActive && "scale-110 drop-shadow-sm")} />
              <div className="flex flex-col items-center -space-y-0.5">
                <span className={cn(
                  "text-[9px] font-black uppercase tracking-tighter truncate max-w-[64px]", 
                  isActive ? "text-primary" : "text-text-muted opacity-60"
                )}>
                  {item.label}
                </span>
                <span className={cn(
                  "text-[7px] font-bold uppercase tracking-widest truncate max-w-[64px]", 
                  isActive ? "text-primary/70" : "text-text-muted opacity-40"
                )}>
                  {item.en}
                </span>
              </div>
            </motion.div>
          </NavLink>
        );
      })}
    </nav>
  );
};
