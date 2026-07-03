/**
 * FILE: AppContext.tsx
 * PURPOSE: Master application provider and global states (Auth, language, theme)
 * DESIGN: Packages NotificationProvider and CitizenProvider modularly, and provides unified backward compatibility.
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuthUser, UserRole, AuditEntry } from '../types';
import i18n from '../lib/i18n';
import { NotificationProvider, useNotifications } from './NotificationContext';
import { CitizenProvider, useCitizenApp } from './CitizenContext';
import { safeStorage } from '../utils/safeStorage';

interface AppContextType {
  user: AuthUser | null;
  login: (username: string, role: UserRole, aadhaar?: string) => void;
  logout: () => void;
  language: string;
  setLanguage: (lang: string) => void;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  auditLogs: AuditEntry[];
  addAuditLog: (action: string, details: string, targetCitizenId?: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const saved = safeStorage.getItem('tnpds_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [language, setLanguageState] = useState(() => {
    return safeStorage.getItem('tnpds_lang') || 'en';
  });

  const [theme, setThemeState] = useState<'light' | 'dark'>(() => {
    return (safeStorage.getItem('tnpds_theme') as 'light' | 'dark') || 'light';
  });

  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>(() => {
    const saved = safeStorage.getItem('tnpds_audit');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    i18n.changeLanguage(language);
    safeStorage.setItem('tnpds_lang', language);
  }, [language]);

  useEffect(() => {
    safeStorage.setItem('tnpds_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const login = (username: string, role: UserRole, aadhaar?: string) => {
    const newUser: AuthUser = { 
      username, 
      role, 
      shopId: role === UserRole.CITIZEN ? undefined : 'TN-CB-1042', 
      district: 'Coimbatore',
      aadhaar: aadhaar || (role === UserRole.CITIZEN ? '9876 XXXX XX98' : undefined)
    };
    setUser(newUser);
    safeStorage.setItem('tnpds_user', JSON.stringify(newUser));
    addAuditLog('LOGIN', `User ${username} logged in as ${role}`);
  };

  const logout = () => {
    if (user) addAuditLog('LOGOUT', `User ${user.username} logged out`);
    setUser(null);
    safeStorage.removeItem('tnpds_user');
  };

  const setLanguage = (lang: string) => {
    setLanguageState(lang);
  };

  const setTheme = (t: 'light' | 'dark') => {
    setThemeState(t);
  };

  const addAuditLog = (action: string, details: string, targetCitizenId?: string) => {
    const newLog: AuditEntry = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      action,
      performedBy: user?.username || 'System',
      role: user?.role || UserRole.SHOP_STAFF,
      terminalId: 'TN-CB-1042',
      targetCitizenId,
      details,
    };
    const updated = [newLog, ...auditLogs].slice(0, 500);
    setAuditLogs(updated);
    safeStorage.setItem('tnpds_audit', JSON.stringify(updated));
  };

  return (
    <AppContext.Provider value={{
      user, login, logout, language, setLanguage, theme, setTheme, auditLogs, addAuditLog
    }}>
      <NotificationProvider>
        <CitizenProviderWrapper user={user}>
          {children}
        </CitizenProviderWrapper>
      </NotificationProvider>
    </AppContext.Provider>
  );
};

const CitizenProviderWrapper: React.FC<{ children: React.ReactNode; user: AuthUser | null }> = ({ children, user }) => {
  return (
    <CitizenProvider user={user}>
      {children}
    </CitizenProvider>
  );
};

// Clean hooks for the future developers as suggested in Step 5 of full code restructure docs:
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};

// Master compatibility hook that wraps everything for the old files without breaking anything
export const useAppContext = () => {
  const appCtx = useApp();
  const notifCtx = useNotifications();
  const citizenCtx = useCitizenApp();

  return {
    ...appCtx,
    ...notifCtx,
    ...citizenCtx,
    // Add compatibility aliases
    markNotificationRead: notifCtx.markRead,
    markAllNotificationsRead: notifCtx.markAllRead,
    clearAllNotifications: notifCtx.clearAll,
    checkUpcomingDryDays: () => {} // Unlocked and handled cleanly
  };
};
