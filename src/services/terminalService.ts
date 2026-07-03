import { Citizen, Transaction } from "../types";

export const calculateAge = (dob: string): number => {
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
};

export interface QuotaStatus {
  dailyUsed: number;
  weeklyUsed: number;
  eligible: boolean;
  reason?: 'UNDERAGE' | 'DAILY_LIMIT' | 'WEEKLY_LIMIT' | 'SELF_EXCLUDED' | 'OVERRIDE_ACTIVE';
}

export const checkQuota = (citizen: Citizen): QuotaStatus => {
  const age = calculateAge(citizen.dob);
  if (age < 21 && (!citizen.medicalOverride?.active)) {
    return { dailyUsed: 0, weeklyUsed: 0, eligible: false, reason: 'UNDERAGE' };
  }

  if (citizen.selfExclusion?.active) {
    const endDate = citizen.selfExclusion.endDate ? new Date(citizen.selfExclusion.endDate) : null;
    if (!endDate || endDate > new Date()) {
      return { dailyUsed: 0, weeklyUsed: 0, eligible: false, reason: 'SELF_EXCLUDED' };
    }
  }

  const todayStr = new Date().toISOString().split('T')[0];
  const last7Days = new Date();
  last7Days.setDate(last7Days.getDate() - 7);

  const todayPurchases = citizen.history.filter(h => h.date === todayStr && h.status === 'SUCCESS');
  const weeklyPurchases = citizen.history.filter(h => new Date(h.date) >= last7Days && h.status === 'SUCCESS');

  const dailyLimit = citizen.medicalOverride?.active ? citizen.medicalOverride.bottlesPerDay : 1;
  const weeklyLimit = 6;

  if (todayPurchases.length >= dailyLimit) {
    return { dailyUsed: todayPurchases.length, weeklyUsed: weeklyPurchases.length, eligible: false, reason: 'DAILY_LIMIT' };
  }

  if (weeklyPurchases.length >= weeklyLimit) {
    return { dailyUsed: todayPurchases.length, weeklyUsed: weeklyPurchases.length, eligible: false, reason: 'WEEKLY_LIMIT' };
  }

  return { 
    dailyUsed: todayPurchases.length, 
    weeklyUsed: weeklyPurchases.length, 
    eligible: true, 
    reason: citizen.medicalOverride?.active ? 'OVERRIDE_ACTIVE' : undefined 
  };
};

export interface RiskFactor {
  name: string;
  points: number;
}

export const calculateRiskScore = (citizen: Citizen): { score: number; factors: RiskFactor[] } => {
  let score = 0;
  const factors: RiskFactor[] = [];

  const last30Days = new Date();
  last30Days.setDate(last30Days.getDate() - 30);
  const recentHistory = citizen.history.filter(h => new Date(h.date) >= last30Days);

  // Daily hits
  const dates = recentHistory.map(h => h.date);
  const dailyCounts: Record<string, number> = {};
  dates.forEach(d => dailyCounts[d] = (dailyCounts[d] || 0) + 1);
  
  const dailyLimitHits = Object.values(dailyCounts).filter(c => c >= 1).length; // Simplified for demo
  if (dailyLimitHits > 0) {
    const pts = Math.min(dailyLimitHits * 8, 40);
    score += pts;
    factors.push({ name: "Frequent Daily Purchase", points: pts });
  }

  // Late night
  const lateNight = recentHistory.filter(h => parseInt(h.time.split(':')[0]) >= 20).length;
  if (lateNight > 0) {
    const pts = lateNight * 3;
    score += pts;
    factors.push({ name: "Late Night Purchases", points: pts });
  }

  // Multiple shops
  const uniqueShops = new Set(recentHistory.map(h => h.shopId)).size;
  if (uniqueShops > 1) {
    const pts = (uniqueShops - 1) * 10;
    score += pts;
    factors.push({ name: "Multiple Shops Visited", points: pts });
  }

  // Escalating trend (Mocked logic)
  if (recentHistory.length > 10) {
    score += 20;
    factors.push({ name: "Escalating Trend", points: 20 });
  }

  return { score: Math.min(score, 100), factors };
};
