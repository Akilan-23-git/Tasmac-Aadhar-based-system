/**
 * FILE: translations.ts
 * PURPOSE: Centralized dictionary for English and Tamil localization content.
 * USED IN: App localization setup (i18n.ts) and custom useLanguage modules.
 * KEY CONSTANTS: translations
 */

export const translations = {
  en: {
    nav: {
      terminal: "Shop Terminal",
      lookup: "Citizen Lookup",
      dashboard: "Admin Dashboard",
      logs: "Transaction Logs",
      map: "District Map",
      calendar: "Dry Day Calendar",
      notifications: "Notifications",
      settings: "Settings"
    },
    status: {
      allowed: "Eligible for Purchase",
      blocked: "Purchase Blocked",
      underage: "Age Restriction",
      dailyLimit: "Daily Limit Reached",
      weeklyLimit: "Weekly Limit Reached"
    },
    buttons: {
      verify: "Verify Citizen",
      dispense: "Confirm & Dispense",
      referral: "Refer to Counseling",
      print: "Print Receipt",
      next: "Scan Next Citizen",
      logout: "Logout"
    },
    risk: {
      low: "Low Risk",
      moderate: "Moderate Risk",
      high: "High Risk"
    }
  },
  ta: {
    nav: {
      terminal: "கடை முனையம்",
      lookup: "குடிமகன் தேடல்",
      dashboard: "நிர்வாக டாஷ்போர்டு",
      logs: "பரிவர்த்தனை பதிவுகள்",
      map: "மாவட்ட வரைபடம்",
      calendar: "மது விலக்கு நாட்காட்டி",
      notifications: "அறிவிப்புகள்",
      settings: "அமைப்புகள்"
    },
    status: {
      allowed: "கொள்முதல் தகுதி உள்ளது",
      blocked: "கொள்முதல் தடுக்கப்பட்டது",
      underage: "வயது கட்டுப்பாடு",
      dailyLimit: "தினசரி வரம்பு நிறைந்தது",
      weeklyLimit: "வாராந்திர வரம்பு நிறைந்தது"
    },
    buttons: {
      verify: "குடிமகனை சரிபார்",
      dispense: "உறுதிப்படுத்து & வழங்கு",
      referral: "ஆலோசனைக்கு பரிந்துரை",
      print: "ரசீது அச்சிடு",
      next: "அடுத்த குடிமகனை ஸ்கேன் செய்",
      logout: "வெளியேறு"
    },
    risk: {
      low: "குறைந்த ஆபத்து",
      moderate: "நடுத்தர ஆபத்து",
      high: "அதிக ஆபத்து"
    }
  }
};

export type TranslationKey = typeof translations.en;
