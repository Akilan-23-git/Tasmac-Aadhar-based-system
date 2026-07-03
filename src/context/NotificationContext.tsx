/**
 * FILE: NotificationContext.tsx
 * PURPOSE: Global state for all notification actions (add, read, dismiss)
 * USED IN: Entire app via useNotifications() hook
 * KEY FUNCTIONS: addNotification(), markRead(), markAllRead(), dismissNotification()
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { AppNotification, NotificationPreferences } from '../types';
import { safeStorage } from '../utils/safeStorage';

interface Toast {
  id: string;
  title: string;
  description?: string;
  priority: "CRITICAL" | "HIGH" | "NORMAL" | "LOW";
  icon?: string;
  action?: { label: string; onClick: () => void };
}

interface NotificationContextType {
  notifications: AppNotification[];
  unreadCount: number;
  unreadCriticalCount: number;
  notificationPreferences: NotificationPreferences;
  quietHoursActive: boolean;
  addNotification: (partial: Partial<AppNotification>) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  dismissNotification: (id: string) => void;
  deleteNotification: (id: string) => void;
  clearAll: () => void;
  markDropdownOpened: () => void;
  updateNotificationPreferences: (prefs: Partial<NotificationPreferences>) => void;
  toasts: Toast[];
  addToast: (type: 'success' | 'error' | 'warning' | 'info', message: string) => void;
  removeToast: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

const SEED_NOTIFICATIONS: AppNotification[] = [
  {
    id: "seed-1",
    type: "DRY_DAY",
    priority: "CRITICAL",
    title: "Dry Day Tomorrow — Election Day",
    titleTa: "நாளை மது விடுமுறை நாள் — தேர்தல் நாள்",
    description: "All TASMAC terminals lock at midnight. Complete shift closure by 11:45 PM and print final daily report.",
    descriptionTa: "இன்று இரவு நள்ளிரவிலிருந்து அனைத்து முனையங்களும் பூட்டப்படும். இரவு 11:45 மணிக்குள் ஷிப்ட் மூடவும்.",
    icon: "🔒",
    color: "#ef4444",
    timestamp: new Date(Date.now() - 1000 * 60 * 30),
    read: false,
    dismissed: false,
    role: "ALL",
    source: "SYSTEM",
    actions: [
      { label: "View Calendar", labelTa: "நாட்காட்டி பார்", type: "navigate", target: "/calendar", style: "primary" },
      { label: "Acknowledge", labelTa: "ஒப்புக்கொள்", type: "function", target: "acknowledge", style: "secondary" }
    ],
    aiSuggestion: "Close shift 15 minutes early. Print daily report before terminal locks. Notify all staff."
  },
  {
    id: "seed-2",
    type: "HIGH_RISK",
    priority: "HIGH",
    title: "High Risk Citizen — Immediate Attention",
    titleTa: "அதிக ஆபத்து குடிமகன் — உடனடி கவனம் தேவை",
    description: "Selvapandi Nadar (score: 87) has hit weekly limit for 4th consecutive week. Counseling referral strongly recommended.",
    descriptionTa: "செல்வபாண்டி நாடார் (மதிப்பெண்: 87) தொடர்ந்து 4வது வாரமாக வரம்பை எட்டியுள்ளார்.",
    icon: "⚠️",
    color: "#ef4444",
    timestamp: new Date(Date.now() - 1000 * 60 * 120),
    read: false,
    dismissed: false,
    role: ["SHOP_SUPERVISOR", "DISTRICT_OFFICER", "STATE_ADMIN"],
    source: "SYSTEM",
    citizenId: "5555666677771",
    citizenName: "Selvapandi Nadar",
    actions: [
      { label: "View Profile", labelTa: "சுயவிவரம் பார்", type: "navigate", target: "/lookup", style: "primary" },
      { label: "Generate Referral", labelTa: "பரிந்துரை உருவாக்கு", type: "function", target: "openReferralModal", style: "danger" }
    ],
    aiSuggestion: "Escalating pattern detected over 4 weeks. Recommend immediate de-addiction referral and voluntary 30-day exclusion discussion."
  },
  {
    id: "seed-3",
    type: "UNDERAGE_ATTEMPT",
    priority: "HIGH",
    title: "3 Underage Attempts Blocked This Shift",
    titleTa: "இந்த ஷிப்டில் 3 வயது குறைந்தோர் தடுக்கப்பட்டனர்",
    description: "3 citizens below age 21 attempted purchases in last 2 hours at Gandhipuram TASMAC. All blocked by system.",
    descriptionTa: "கடந்த 2 மணி நேரத்தில் 21 வயதிற்கு குறைந்த 3 குடிமக்கள் வாங்க முயன்றனர். அனைவரும் தடுக்கப்பட்டனர்.",
    icon: "🚫",
    color: "#f97316",
    timestamp: new Date(Date.now() - 1000 * 60 * 45),
    read: false,
    dismissed: false,
    role: ["SHOP_SUPERVISOR", "DISTRICT_OFFICER", "STATE_ADMIN"],
    source: "SYSTEM",
    actions: [
      { label: "View Logs", labelTa: "பதிவுகள் பார்", type: "navigate", target: "/logs", style: "primary" },
      { label: "Flag Location", labelTa: "இடத்தை கொடியிடு", type: "function", target: "flagLocation", style: "secondary" }
    ],
    aiSuggestion: "3 underage attempts in 2 hours is above normal threshold. Recommend alerting local enforcement and reviewing CCTV."
  }
];

const DEFAULT_PREFERENCES: NotificationPreferences = {
  enabledTypes: {
    DRY_DAY: true,
    HIGH_RISK: true,
    UNDERAGE_ATTEMPT: true,
    QUOTA_LIMIT: true,
    SHOP_VOLUME: true,
    REFERRAL: true,
    SELF_EXCLUSION: true,
    SYSTEM: true,
    REPORT: false,
    SHIFT: false,
  },
  pushEnabled: false,
  soundEnabled: true,
  quietHours: {
    enabled: false,
    from: "22:00",
    to: "08:00",
  },
  showAiSuggestions: true,
  groupSimilar: true,
  autoMarkReadOnView: true,
};

const playNotificationSound = (priority: "CRITICAL" | "HIGH" | "NORMAL" | "LOW") => {
  try {
    const playBeep = (freq: number, gainVal: number, duration: number, delayMs: number) => {
      setTimeout(() => {
        try {
          const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
          if (!AudioContextClass) return;
          const ctx = new AudioContextClass();
          const oscillator = ctx.createOscillator();
          const gainNode = ctx.createGain();
          
          oscillator.connect(gainNode);
          gainNode.connect(ctx.destination);
          
          oscillator.frequency.value = freq;
          gainNode.gain.setValueAtTime(gainVal, ctx.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
          
          oscillator.start(ctx.currentTime);
          oscillator.stop(ctx.currentTime + duration);
        } catch (e) {
          // Silent catch
        }
      }, delayMs);
    };

    if (priority === "CRITICAL") {
      playBeep(880, 0.3, 0.1, 0);
      playBeep(880, 0.3, 0.1, 150);
      playBeep(880, 0.3, 0.1, 300);
    } else if (priority === "HIGH") {
      playBeep(660, 0.2, 0.15, 0);
      playBeep(660, 0.2, 0.15, 200);
    } else {
      playBeep(440, 0.1, 0.2, 0);
    }
  } catch (err) {
    console.error("Web Audio API blocked or unsupported", err);
  }
};

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = safeStorage.getItem('tnpds_notifications');
    if (!saved) return SEED_NOTIFICATIONS;
    try {
      return JSON.parse(saved).map((n: any) => ({ ...n, timestamp: new Date(n.timestamp) }));
    } catch {
      return SEED_NOTIFICATIONS;
    }
  });

  const [notificationPreferences, setNotificationPreferences] = useState<NotificationPreferences>(() => {
    const saved = safeStorage.getItem('tnpds_notif_preferences');
    return saved ? JSON.parse(saved) : DEFAULT_PREFERENCES;
  });

  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    safeStorage.setItem('tnpds_notifications', JSON.stringify(notifications));
  }, [notifications]);

  const addToast = (type: 'success' | 'error' | 'warning' | 'info', message: string) => {
    const id = Math.random().toString(36).substr(2, 9);
    const priorityMap = { error: "HIGH" as const, warning: "NORMAL" as const, success: "LOW" as const, info: "LOW" as const };
    const iconMap = { error: "🚨", warning: "⚠️", success: "✅", info: "ℹ️" };
    
    setToasts((prev) => [...prev, { id, title: message, priority: priorityMap[type], icon: iconMap[type] }].slice(-3));
    if (notificationPreferences.soundEnabled) {
      playNotificationSound(priorityMap[type]);
    }
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const addNotification = (partial: Partial<AppNotification>) => {
    const id = "notif_" + Date.now();
    const newNotif: AppNotification = {
      id,
      type: "SYSTEM",
      read: false,
      dismissed: false,
      timestamp: new Date(),
      role: "ALL",
      source: "SYSTEM",
      actions: [],
      icon: "🔔",
      color: "#6366f1",
      priority: "NORMAL",
      title: "",
      titleTa: "",
      description: "",
      descriptionTa: "",
      ...partial
    };

    setNotifications((prev) => [newNotif, ...prev].slice(0, 100));
    if (notificationPreferences.soundEnabled) {
      playNotificationSound(newNotif.priority);
    }
  };

  const markRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true, readAt: new Date() } : n)));
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true, readAt: new Date() })));
  };

  const dismissNotification = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, dismissed: true } : n)));
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const markDropdownOpened = () => {
    setNotifications((prev) => prev.map((n) => (n.priority !== "CRITICAL" ? { ...n, read: true } : n)));
  };

  const updateNotificationPreferences = (prefs: Partial<NotificationPreferences>) => {
    setNotificationPreferences((prev) => {
      const updated = { ...prev, ...prefs };
      safeStorage.setItem('tnpds_notif_preferences', JSON.stringify(updated));
      return updated;
    });
  };

  const unreadCount = notifications.filter((n) => !n.read && !n.dismissed).length;
  const unreadCriticalCount = notifications.filter((n) => !n.read && !n.dismissed && n.priority === "CRITICAL").length;

  return (
    <NotificationContext.Provider value={{
      notifications, unreadCount, unreadCriticalCount, notificationPreferences, quietHoursActive: false,
      addNotification, markRead, markAllRead, dismissNotification, deleteNotification, clearAll,
      markDropdownOpened, updateNotificationPreferences, toasts, addToast, removeToast
    }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotifications must be used within NotificationProvider');
  return context;
};
