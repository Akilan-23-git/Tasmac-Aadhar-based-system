import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { 
  Monitor, Search, LayoutDashboard, FileText, Map, 
  Calendar, Bell, Settings, Lock, RotateCcw, LogOut,
  UserCheck
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useAppContext } from '../context/AppContext';
import { UserRole } from '../types';

import { RoleSwitcherModal } from './RoleSwitcherModal';

export const Sidebar: React.FC = () => {
  const { t } = useTranslation();
  const { user, logout } = useAppContext();
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);

  const navItems = [
    { icon: Monitor, label: t('nav.shopTerminal'), path: '/', roles: [UserRole.SHOP_STAFF, UserRole.SHOP_SUPERVISOR, UserRole.DISTRICT_OFFICER, UserRole.STATE_ADMIN] },
    { icon: Search, label: t('nav.citizenLookup'), path: '/lookup', roles: [UserRole.SHOP_SUPERVISOR, UserRole.DISTRICT_OFFICER, UserRole.STATE_ADMIN] },
    { icon: LayoutDashboard, label: t('nav.adminDashboard'), path: '/dashboard', roles: [UserRole.DISTRICT_OFFICER, UserRole.STATE_ADMIN] },
    { icon: FileText, label: t('nav.transactionLogs'), path: '/logs', roles: [UserRole.SHOP_SUPERVISOR, UserRole.DISTRICT_OFFICER, UserRole.STATE_ADMIN] },
    { icon: Map, label: t('nav.districtMap'), path: '/map', roles: [UserRole.DISTRICT_OFFICER, UserRole.STATE_ADMIN] },
    { icon: Calendar, label: t('nav.dryDayCalendar'), path: '/calendar', roles: [UserRole.DISTRICT_OFFICER, UserRole.STATE_ADMIN] },
    { icon: Bell, label: t('nav.notifications'), path: '/notifications', roles: [UserRole.SHOP_STAFF, UserRole.SHOP_SUPERVISOR, UserRole.DISTRICT_OFFICER, UserRole.STATE_ADMIN] },
    { icon: Settings, label: t('nav.settings'), path: '/settings', roles: [UserRole.SHOP_STAFF, UserRole.SHOP_SUPERVISOR, UserRole.DISTRICT_OFFICER, UserRole.STATE_ADMIN] },
  ];

  const filteredItems = navItems.filter(item => user && item.roles.includes(user.role));

  return (
    <aside className={cn(
      "fixed left-0 top-16 bottom-0 bg-bg-surface border-r border-border z-40 transition-all duration-300 overflow-hidden",
      "w-0 md:w-16 lg:w-60 hidden md:flex flex-col"
    )}>
      {/* Terminal Info - Hidden on Tablet */}
      <div className="p-4 border-b border-border hidden lg:block overflow-hidden">
        <div className="bg-bg-surface-2 p-3 rounded-lg border border-border-strong space-y-1">
          <div className="text-[10px] font-bold text-text-muted flex items-center justify-between">
            <span className="truncate">TERMINAL ID</span>
            <div className="flex items-center gap-1 shrink-0">
              <div className="w-1.5 h-1.5 bg-success rounded-full animate-pulse" />
              <span className="text-success text-[8px] tracking-widest uppercase">Online</span>
            </div>
          </div>
          <div className="font-mono text-xs font-bold text-text-primary">TN-CB-1042</div>
          <div className="text-[10px] text-text-secondary truncate">Gandhipuram, Coimbatore</div>
        </div>
      </div>

      {/* Nav Link List */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 lg:px-3 space-y-2 custom-scrollbar overflow-x-hidden">
        {filteredItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            title={item.label}
            className={({ isActive }) => cn(
              "flex items-center gap-3 transition-all group relative h-10 lg:h-auto",
              "lg:px-4 lg:py-3 lg:rounded-xl lg:text-sm font-bold",
              isActive 
                ? "text-primary lg:bg-primary/10 lg:text-primary" 
                : "text-text-secondary hover:text-text-primary lg:hover:bg-bg-surface-2",
              "flex justify-center lg:justify-start"
            )}
          >
            {({ isActive }) => (
              <>
                <div className={cn(
                  "relative z-10 w-10 h-10 flex items-center justify-center rounded-xl transition-all",
                  isActive && "bg-primary text-white shadow-lg lg:bg-transparent lg:text-primary lg:shadow-none lg:w-auto lg:h-auto"
                )}>
                  <item.icon size={window.innerWidth < 1024 ? 20 : 18} className={cn(
                    "shrink-0 transition-transform group-hover:scale-110",
                    !isActive && "opacity-60 group-hover:opacity-100"
                  )} />
                </div>
                <span className={cn(
                  "truncate hidden lg:block uppercase tracking-wider text-[11px]",
                  isActive ? "text-primary" : "text-text-muted"
                )}>
                  {item.label}
                </span>
                {isActive && (
                   <motion.div 
                    layoutId="activeSide" 
                    className="absolute right-0 top-0 bottom-0 w-1 bg-primary rounded-l-full hidden lg:block" 
                   />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Sidebar Footer */}
      <div className="p-2 lg:p-4 border-t border-border space-y-2 overflow-hidden">
        <div className="flex items-center gap-2 px-3 py-2 bg-primary/5 rounded-lg border border-primary/20 overflow-hidden">
          <UserCheck size={14} className="text-primary shrink-0" />
          <span className="text-[11px] font-bold text-primary truncate hidden lg:block">{user?.role || 'Guest'}</span>
        </div>
        
        <button 
          onClick={() => setIsRoleModalOpen(true)}
          className="w-full flex items-center gap-2 px-3 py-2 text-[11px] font-bold text-primary hover:bg-primary/5 rounded transition-colors group text-left overflow-hidden"
          title="Switch Role"
        >
          <RotateCcw size={16} className="group-hover:rotate-180 transition-transform duration-500 shrink-0" />
          <span className="truncate hidden lg:block uppercase">SWITCH ROLE</span>
        </button>

        <button 
          onClick={logout}
          className="w-full flex items-center gap-2 px-3 py-2 text-[11px] font-bold text-text-muted hover:bg-error/5 hover:text-error rounded transition-colors text-left overflow-hidden"
          title="Sign Out"
        >
          <LogOut size={16} className="shrink-0" />
          <span className="truncate hidden lg:block uppercase">SIGN OUT</span>
        </button>
      </div>
      <RoleSwitcherModal isOpen={isRoleModalOpen} onClose={() => setIsRoleModalOpen(false)} />
    </aside>
  );
};
