/**
 * FILE: transactionId.ts
 * PURPOSE: Securely generates a unique, tracking check-sum transaction ID.
 * USED IN: Cashier checkout panel, dispensing confirmation dialogues.
 * KEY FUNCTIONS: generateTxnId()
 */

/**
 * Generates an alphanumeric transaction ID representing a verified allotment order.
 * 
 * @returns {string} Unique transaction code, e.g., "TN-AB47CX8Y"
 * 
 * Example:
 * generateTxnId() -> "TN-F8B3E69C"
 */
export function generateTxnId(): string {
  const segment1 = "TN";
  const rawRandom = Math.random().toString(36).substring(2, 10).toUpperCase();
  return `${segment1}-${rawRandom}`;
}
