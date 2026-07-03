import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'motion/react';
import { Monitor, Search, LayoutDashboard, FileText, Settings } from 'lucide-react';
import { cn } from '../lib/utils';
import { useTranslation } from 'react-i18next';
import { useAppContext } from '../context/AppContext';
import { UserRole } from '../types';

export const MobileNav: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAppContext();
  
  const items = [
    { icon: Monitor, label: t('nav.shopTerminal'), path: '/', roles: [UserRole.SHOP_STAFF, UserRole.SHOP_SUPERVISOR, UserRole.DISTRICT_OFFICER, UserRole.STATE_ADMIN] },
    { icon: Search, label: t('nav.citizenLookup'), path: '/lookup', roles: [UserRole.SHOP_SUPERVISOR, UserRole.DISTRICT_OFFICER, UserRole.STATE_ADMIN] },
    { icon: LayoutDashboard, label: t('nav.adminDashboard'), path: '/dashboard', roles: [UserRole.DISTRICT_OFFICER, UserRole.STATE_ADMIN] },
    { icon: FileText, label: t('nav.transactionLogs'), path: '/logs', roles: [UserRole.SHOP_SUPERVISOR, UserRole.DISTRICT_OFFICER, UserRole.STATE_ADMIN] },
    { icon: Settings, label: t('nav.settings'), path: '/settings', roles: [UserRole.SHOP_STAFF, UserRole.SHOP_SUPERVISOR, UserRole.DISTRICT_OFFICER, UserRole.STATE_ADMIN] },
  ];

  const filteredItems = items.filter(item => user && item.roles.includes(user.role));

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-[72px] bg-bg-surface border-t-2 border-border z-50 md:hidden flex items-center justify-around px-1 pb-safe shadow-[0_-4px_24px_rgba(0,0,0,0.15)]">
      {filteredItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          className="contents"
        >
          {({ isActive }) => (
            <motion.div
              whileTap={{ scale: 0.9 }}
              className={cn(
                "flex flex-col items-center justify-center gap-1 w-full h-full relative transition-colors duration-200",
                isActive ? "text-primary bg-primary-light/5" : "text-text-muted"
              )}
            >
              {isActive && (
                <motion.div 
                  layoutId="mobileNavActive"
                  className="absolute top-0 left-1/4 right-1/4 h-1 bg-primary rounded-b-full shadow-[0_2px_8px_rgba(139,0,0,0.4)]" 
                />
              )}
              <item.icon size={22} className={cn("transition-all", isActive && "scale-110 drop-shadow-sm")} />
              <span className={cn(
                "text-[9px] uppercase tracking-tighter truncate max-w-[64px]", 
                isActive ? "font-black" : "font-bold opacity-60"
              )}>
                {item.label.split(' ')[0]}
              </span>
            </motion.div>
          )}
        </NavLink>
      ))}
    </nav>
  );
};
