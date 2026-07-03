/**
 * FILE: transaction.types.ts
 * PURPOSE: Interface definitions representing purchase transactions in TASMAC shops.
 * USED IN: Shop terminal components, citizen portals, transaction/audit log lists, and contexts.
 * KEY FUNCTIONS: Defines the structure of Transaction records.
 */

export interface Transaction {
  id: string;
  txnId?: string;
  date: string;
  time: string;
  shopId: string;
  shopName: string;
  productId: string;
  productName: string;
  status: 'SUCCESS' | 'LIMIT_BLOCKED' | 'UNDERAGE_BLOCKED' | 'EXCLUSION_BLOCKED';
  citizenName: string;
  citizenAadhaar: string;
  qrDataUrl?: string;
}
