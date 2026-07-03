/**
 * FILE: quotaRules.ts
 * PURPOSE: System constants representing daily limits, weekly limits, and age restrictions for purchasing.
 * USED IN: Eligibility checks, quota calculations, and settings panels.
 * KEY CONSTANTS: QUOTA_RULES
 */

import { QuotaRules } from "../types";

export const QUOTA_RULES: QuotaRules = {
  minAge: 21,
  dailyLimit: 1,
  weeklyLimit: 6
};
