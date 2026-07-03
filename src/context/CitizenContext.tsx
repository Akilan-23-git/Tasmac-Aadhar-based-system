/**
 * FILE: CitizenContext.tsx
 * PURPOSE: Managing state, auto-generated alerts, and voluntary restrictions for local citizens in the portal.
 * USED IN: Citizen mobile layout and Citizen screens (home, history, limits)
 * KEY FUNCTIONS: addCitizenNotification(), triggerCitizenAutoNotifications()
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { CitizenNotification, AuthUser, UserRole } from '../types';
import { DRY_DAYS } from '../data/mockData';
import { safeStorage } from '../utils/safeStorage';

interface CitizenContextType {
  citizenNotifications: CitizenNotification[];
  addCitizenNotification: (notif: Omit<CitizenNotification, 'id' | 'timestamp' | 'read'>) => void;
  markCitizenNotificationRead: (id: string) => void;
  markAllCitizenNotificationsRead: () => void;
  clearCitizenNotifications: () => void;
  triggerCitizenAutoNotifications: (weeklyUsed: number, todayUsed: number, riskScore: number, user: AuthUser | null) => void;
}

const CitizenContext = createContext<CitizenContextType | undefined>(undefined);

export const CitizenProvider: React.FC<{ children: React.ReactNode; user: AuthUser | null }> = ({ children, user }) => {
  const [citizenNotifications, setCitizenNotifications] = useState<CitizenNotification[]>([]);

  useEffect(() => {
    if (user && user.role === UserRole.CITIZEN) {
      const citizenId = user.aadhaar || '9876-XXXX-XX98';
      const key = `tnpds_citizen_notif_${citizenId}`;
      const saved = safeStorage.getItem(key);
      let parsed: CitizenNotification[] = [];
      const thresholdTime = Date.now() - 30 * 24 * 60 * 60 * 1000;
      
      if (saved) {
        try {
          const raw = JSON.parse(saved) as CitizenNotification[];
          parsed = raw.filter(n => new Date(n.timestamp).getTime() > thresholdTime);
        } catch (e) {
          console.error("Error parsing citizen notifications", e);
        }
      }
      
      if (parsed.length === 0) {
        const welcomeSeed: CitizenNotification = {
          id: "cit_seed_welcome",
          type: "WELCOME",
          title: "Welcome to TASMAC TNPDS",
          titleTa: "TASMAC TNPDS-க்கு வரவேற்கிறோம்",
          message: "You can check your remaining quota, view purchase history and set self-exclusion from this app.",
          messageTa: "இந்த ஆப்பிலிருந்து உங்கள் மீதமுள்ள ஒதுக்கீட்டை சரிபார்க்கலாம், வாங்கிய வரலாற்றை பார்க்கலாம்.",
          timestamp: new Date().toISOString(),
          read: false,
          icon: "👋",
          color: "#22c55e"
        };
        parsed = [welcomeSeed];
      }
      safeStorage.setItem(key, JSON.stringify(parsed));
      setCitizenNotifications(parsed);
    } else {
      setCitizenNotifications([]);
    }
  }, [user]);

  const addCitizenNotification = (partial: Omit<CitizenNotification, 'id' | 'timestamp' | 'read'>) => {
    if (!user) return;
    const citizenId = user.aadhaar || '9876-XXXX-XX98';
    const key = `tnpds_citizen_notif_${citizenId}`;
    const todayStr = new Date().toDateString();
    
    setCitizenNotifications((prev) => {
      const isDuplicate = prev.some(n => {
        const sameType = n.type === partial.type;
        const sameDay = new Date(n.timestamp).toDateString() === todayStr;
        return sameType && sameDay;
      });
      
      if (isDuplicate) return prev;
      
      const newNotif: CitizenNotification = {
        id: "cit_notif_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
        timestamp: new Date().toISOString(),
        read: false,
        ...partial
      };
      
      const updated = [newNotif, ...prev].slice(0, 30);
      safeStorage.setItem(key, JSON.stringify(updated));
      return updated;
    });
  };

  const markCitizenNotificationRead = (id: string) => {
    if (!user) return;
    const citizenId = user.aadhaar || '9876-XXXX-XX98';
    const key = `tnpds_citizen_notif_${citizenId}`;
    setCitizenNotifications((prev) => {
      const updated = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
      safeStorage.setItem(key, JSON.stringify(updated));
      return updated;
    });
  };

  const markAllCitizenNotificationsRead = () => {
    if (!user) return;
    const citizenId = user.aadhaar || '9876-XXXX-XX98';
    const key = `tnpds_citizen_notif_${citizenId}`;
    setCitizenNotifications((prev) => {
      const updated = prev.map((n) => ({ ...n, read: true }));
      safeStorage.setItem(key, JSON.stringify(updated));
      return updated;
    });
  };

  const clearCitizenNotifications = () => {
    if (!user) return;
    const citizenId = user.aadhaar || '9876-XXXX-XX98';
    const key = `tnpds_citizen_notif_${citizenId}`;
    setCitizenNotifications([]);
    safeStorage.setItem(key, JSON.stringify([]));
  };

  const triggerCitizenAutoNotifications = (weeklyUsed: number, todayUsed: number, riskScore: number) => {
    if (!user || user.role !== UserRole.CITIZEN) return;
    
    if (weeklyUsed >= 4) {
      addCitizenNotification({
        type: "QUOTA_WARNING",
        title: "Quota Running Low",
        titleTa: "ஒதுக்கீடு குறைகிறது",
        message: `You have used ${weeklyUsed} of your 6 weekly bottles. Only ${6 - weeklyUsed} remaining this week.`,
        messageTa: `வாராந்திர 6 பாட்டில்களில் ${weeklyUsed} பயன்படுத்திவிட்டீர்கள். இந்த வாரம் ${6 - weeklyUsed} மட்டுமே மீதமுள்ளது.`,
        icon: "⚠️",
        color: "#f59e0b",
        actionLabel: "View Quota",
        actionLabelTa: "ஒதுக்கீடு பார்",
        actionRoute: "/citizen/home"
      });
    }

    if (todayUsed >= 1) {
      addCitizenNotification({
        type: "LIMIT_REACHED",
        title: "Daily Limit Reached",
        titleTa: "இன்றைய வரம்பு முடிந்தது",
        message: "You have reached your daily limit of 1 bottle. You can purchase again tomorrow.",
        messageTa: "இன்றைய 1 பாட்டில் வரம்பை நீங்கள் எட்டிவிட்டீர்கள். நீங்கள் நாளை மீண்டும் வாங்கலாம்.",
        icon: "🛑",
        color: "#ef4444"
      });
    }

    const tomorrowStr = (() => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      return tomorrow.toISOString().split('T')[0];
    })();

    const isTomorrowDry = DRY_DAYS.some(d => d.date === tomorrowStr);
    if (isTomorrowDry) {
      const reason = DRY_DAYS.find(d => d.date === tomorrowStr)?.reason || "Dry Day";
      addCitizenNotification({
        type: "DRY_DAY",
        title: `Dry Day Tomorrow (${reason})`,
        titleTa: `நாளை மது விடுமுறை நாள் (${reason})`,
        message: "TASMAC shops will be closed tomorrow. Plan accordingly.",
        messageTa: "நாளை கடைகள் மூடப்பட்டிருக்கும்.",
        icon: "🔒",
        color: "#ef4444"
      });
    }
  };

  return (
    <CitizenContext.Provider value={{
      citizenNotifications, addCitizenNotification, markCitizenNotificationRead,
      markAllCitizenNotificationsRead, clearCitizenNotifications, triggerCitizenAutoNotifications
    }}>
      {children}
    </CitizenContext.Provider>
  );
};

export const useCitizenApp = () => {
  const context = useContext(CitizenContext);
  if (!context) throw new Error('useCitizenApp must be used within CitizenProvider');
  return context;
};
