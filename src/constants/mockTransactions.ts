/**
 * FILE: mockTransactions.ts
 * PURPOSE: Generating mock transaction records representing store visits and dispensing history.
 * USED IN: Audit logs page, admin KPI calculations, charts, and dashboards.
 * KEY CONSTANTS: MOCK_TRANSACTIONS
 */

import { Transaction } from "../types";
import { CITIZENS } from "./citizens";
import { PRODUCTS } from "./products";
import { SHOP_LOCATIONS } from "./shops";

/**
 * Procedurally generates arbitrary historical transaction logs.
 */
export const generateTransactions = (count: number): Transaction[] => {
  const txs: Transaction[] = [];
  const statuses: ('SUCCESS' | 'LIMIT_BLOCKED' | 'UNDERAGE_BLOCKED' | 'EXCLUSION_BLOCKED')[] = [
    'SUCCESS', 'SUCCESS', 'SUCCESS', 'SUCCESS', 
    'LIMIT_BLOCKED', 'UNDERAGE_BLOCKED', 'EXCLUSION_BLOCKED'
  ];
  
  for (let i = 0; i < count; i++) {
    const citizen = CITIZENS[Math.floor(Math.random() * CITIZENS.length)];
    const product = PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)];
    const shop = SHOP_LOCATIONS[Math.floor(Math.random() * SHOP_LOCATIONS.length)];
    
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 14));
    
    const txnId = `TN-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
    txs.push({
      id: `TX-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      txnId: txnId,
      date: date.toISOString().split('T')[0],
      time: `${10 + Math.floor(Math.random() * 11)}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}:00`,
      shopId: shop.id,
      shopName: shop.name,
      productId: product.id,
      productName: product.label,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      citizenName: citizen.name,
      citizenAadhaar: citizen.id
    });
  }
  
  // Sort descending by date/time
  return txs.sort((a, b) => {
    const aTime = new Date(`${a.date}T${a.time}`).getTime();
    const bTime = new Date(`${b.date}T${b.time}`).getTime();
    return bTime - aTime;
  });
};

export const MOCK_TRANSACTIONS: Transaction[] = generateTransactions(60);
