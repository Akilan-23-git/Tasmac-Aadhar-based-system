/**
 * FILE: notification.types.ts
 * PURPOSE: Interfaces and types for staff alerts, critical system notifications, and citizen warnings.
 * USED IN: Notification systems, headers, bell icons, sheets, dropdowns, and admin simulator.
 * KEY FUNCTIONS: Defines Notification, AppNotification, and CitizenNotification interfaces.
 */

export interface Notification {
  id: string;
  type: "QUOTA_LIMIT" | "UNDERAGE_ATTEMPT" | "HIGH_RISK" | "DRY_DAY" | "SHOP_VOLUME" | "REFERRAL" | "SELF_EXCLUSION" | "SYSTEM" | "REPORT" | "QUOTA_RESET" | "SUSPICIOUS" | "OVERRIDE" | "SHIFT" | "FAMILY_EXCLUSION";
  priority: "CRITICAL" | "HIGH" | "NORMAL" | "LOW";
  title: string;
  titleTa: string;
  description: string;
  descriptionTa: string;
  timestamp: Date;
  read: boolean;
  readAt?: Date;
  dismissed: boolean;
  role: "ALL" | Array<"SHOP_STAFF" | "SHOP_SUPERVISOR" | "DISTRICT_OFFICER" | "STATE_ADMIN">;
  source: string;
  citizenId?: string;
  citizenName?: string;
  shopId?: string;
  actions: Array<{
    label: string;
    labelTa: string;
    type: "navigate" | "function";
    target: string;
    style: "primary" | "secondary" | "danger";
  }>;
  aiSuggestion?: string;
  icon: string;
  color: string;
  expiresAt?: Date;
}

export type AppNotification = Notification;
export type NotificationType = Notification["type"];
export type NotificationPriority = Notification["priority"];

export interface CitizenNotification {
  id: string;
  type: "QUOTA_WARNING" | "LIMIT_REACHED" | "DRY_DAY" | 
        "EXCLUSION_CONFIRMED" | "QUOTA_RESET" | 
        "RISK_AWARENESS" | "REFERRAL_CONFIRMED" | "WELCOME";
  title: string;        // English
  titleTa: string;      // Tamil
  message: string;      // English (plain, friendly language)
  messageTa: string;    // Tamil
  timestamp: string | Date;
  read: boolean;
  icon: string;
  color: string;
  actionLabel?: string;
  actionLabelTa?: string;
  actionRoute?: string;
}

export interface NotificationPreferences {
  enabledTypes: {
    DRY_DAY: boolean;
    HIGH_RISK: boolean;
    UNDERAGE_ATTEMPT: boolean;
    QUOTA_LIMIT: boolean;
    SHOP_VOLUME: boolean;
    REFERRAL: boolean;
    SELF_EXCLUSION: boolean;
    SYSTEM: boolean;
    REPORT: boolean;
    SHIFT: boolean;
  };
  pushEnabled: boolean;
  soundEnabled: boolean;
  quietHours: {
    enabled: boolean;
    from: string;
    to: string;
  };
  showAiSuggestions: boolean;
  groupSimilar: boolean;
  autoMarkReadOnView: boolean;
}
