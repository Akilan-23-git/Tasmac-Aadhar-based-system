/**
 * FILE: i18n.ts
 * PURPOSE: Configures i18next engine for dual-language support (English and Tamil).
 * USED IN: Whole application via react-i18next provider.
 * KEY FUNCTIONS: Initializes i18n with translations dataset.
 */

import i18n from 'i18next';
import { initReactI18next as reactI18nInit } from 'react-i18next';
import { translations } from '../i18n/translations';

const resources = {
  en: {
    translation: {
      nav: {
        shopTerminal: translations.en.nav.terminal,
        citizenLookup: translations.en.nav.lookup,
        adminDashboard: translations.en.nav.dashboard,
        transactionLogs: translations.en.nav.logs,
        districtMap: translations.en.nav.map,
        dryDayCalendar: translations.en.nav.calendar,
        notifications: translations.en.nav.notifications,
        settings: translations.en.nav.settings,
      },
      status: {
        eligible: translations.en.status.allowed,
        underage: translations.en.status.underage,
        dailyLimit: translations.en.status.dailyLimit,
        weeklyLimit: translations.en.status.weeklyLimit,
        allowed: "ALLOWED",
        blocked: "BLOCKED",
        limitExceeded: "LIMIT EXCEEDED",
        highRisk: "HIGH RISK",
        moderateRisk: "MODERATE RISK",
        lowRisk: "LOW RISK",
        selfExcluded: "SELF-EXCLUDED — BLOCKED",
        terminalActive: "TERMINAL ACTIVE",
      },
      buttons: {
        verify: translations.en.buttons.verify,
        confirm: translations.en.buttons.dispense,
        refer: translations.en.buttons.referral,
        print: translations.en.buttons.print,
        scanNext: translations.en.buttons.next,
        selfExclude: "Register Self-Exclusion",
      }
    }
  },
  ta: {
    translation: {
      nav: {
        shopTerminal: translations.ta.nav.terminal,
        citizenLookup: translations.ta.nav.lookup,
        adminDashboard: translations.ta.nav.dashboard,
        transactionLogs: translations.ta.nav.logs,
        districtMap: translations.ta.nav.map,
        dryDayCalendar: translations.ta.nav.calendar,
        notifications: translations.ta.nav.notifications,
        settings: translations.ta.nav.settings,
      },
      status: {
        eligible: translations.ta.status.allowed,
        underage: translations.ta.status.underage,
        dailyLimit: translations.ta.status.dailyLimit,
        weeklyLimit: translations.ta.status.weeklyLimit,
        allowed: "அனுமதிக்கப்பட்டது",
        blocked: "தடுக்கப்பட்டது",
        limitExceeded: "வரம்பு மீறப்பட்டது",
        highRisk: "அதிக ஆபத்து",
        moderateRisk: "மிதமான ஆபத்து",
        lowRisk: "குறைந்த ஆபத்து",
        selfExcluded: "சுய விலக்கு — தடுக்கப்பட்டது",
        terminalActive: "முனையம் செயலில் உள்ளது",
      },
      buttons: {
        verify: translations.ta.buttons.verify,
        confirm: translations.ta.buttons.dispense,
        refer: translations.ta.buttons.referral,
        print: translations.ta.buttons.print,
        scanNext: translations.ta.buttons.next,
        selfExclude: "சுய விலக்கு பதிவு",
      }
    }
  }
};

i18n
  .use(reactI18nInit)
  .init({
    resources,
    lng: "en",
    fallbackLng: "en",
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
