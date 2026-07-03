/**
 * FILE: citizen.types.ts
 * PURPOSE: Core types representing Citizen profiles, demographic data, quota rules, and override systems.
 * USED IN: Citizen contexts, terminal verification systems, lookup pages, and eligibility utilities.
 * KEY FUNCTIONS: Defines Citizen, MedicalOverride, SelfExclusion, QuotaRules, Product, and ShopLocation structures.
 */

import { Transaction } from "./transaction.types";

export type StatusType = "ALLOWED" | "BLOCKED" | "UNDERAGE" | "LIMIT" | "HIGH" | "MODERATE" | "LOW";

export interface MedicalOverride {
  active: boolean;
  expiryDate: string;
  bottlesPerDay: number;
  doctorName: string;
  doctorRegNo: string;
}

export interface SelfExclusion {
  active: boolean;
  endDate?: string;
  type?: 'voluntary' | 'family';
}

export interface Citizen {
  id: string; // Aadhaar ID
  name: string;
  dob: string;
  district: string;
  photo: string; // Initials placeholder
  history: Transaction[];
  riskScore: number;
  selfExclusion?: SelfExclusion;
  medicalOverride?: MedicalOverride;
}

export interface QuotaRules {
  minAge: number;
  dailyLimit: number;
  weeklyLimit: number;
}

export interface Product {
  id: string;
  label: string;
  emoji: string;
  category: 'spirits' | 'beer' | 'wine';
}

export interface ShopLocation {
  id: string;
  name: string;
  district: string;
  lat: number;
  lng: number;
}
