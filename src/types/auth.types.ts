/**
 * FILE: auth.types.ts
 * PURPOSE: Type definitions and interfaces for authentication and role-based access control (RBAC).
 * USED IN: Entire application via useAuth hook & contexts.
 * KEY FUNCTIONS: Defines UserRole enum and AuthUser / AuditEntry interfaces.
 */

export enum UserRole {
  SHOP_STAFF = 'Shop Staff',
  SHOP_SUPERVISOR = 'Shop Supervisor',
  DISTRICT_OFFICER = 'District Officer',
  STATE_ADMIN = 'State Admin',
  CITIZEN = 'Citizen'
}

export type Role = UserRole;

export interface AuthUser {
  username: string;
  role: UserRole;
  shopId?: string;
  district?: string;
  aadhaar?: string;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  action: string;
  performedBy: string;
  role: UserRole;
  terminalId: string;
  targetCitizenId?: string;
  details: string;
  isTampered?: boolean;
}
