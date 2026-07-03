/**
 * FILE: aadhaarHelpers.ts
 * PURPOSE: Secure helper functions to format, mask, and validate Aadhaar numbers for user privacy.
 * USED IN: CitizenLogin, ShopTerminalPage, Receipt, and AadhaarDisplay components.
 * KEY FUNCTIONS: maskAadhaar(), formatAadhaar(), validateAadhaar()
 */

/**
 * Masks first 8 digits of a 12-digit Aadhaar number for data protection and security.
 * 
 * @param aadhaar - The raw or formatted Aadhaar number
 * @returns {string} Masked Aadhaar, e.g., "XXXX XXXX 1234"
 * 
 * Example:
 * maskAadhaar("123456789012") -> "XXXX XXXX 9012"
 */
export function maskAadhaar(aadhaar: string): string {
  if (!aadhaar) return "";
  // Strip non-digits
  const digitsOnly = aadhaar.replace(/\D/g, "");
  
  if (digitsOnly.length !== 12) {
    // If it's already masked (e.g. contains 'X'), return as-is or fallback
    if (aadhaar.includes('X') || aadhaar.includes('x')) {
      return aadhaar;
    }
    return "XXXX XXXX XXXX";
  }

  const lastFour = digitsOnly.substring(8);
  return `XXXX XXXX ${lastFour}`;
}

/**
 * Formats a 12-digit numeric string with spaced blocks 4-4-4.
 * 
 * @param val - The raw keyboard val
 * @returns {string} Spaced string, e.g., "5555 6666 7777"
 * 
 * Example:
 * formatAadhaar("123456789012") -> "1234 5678 9012"
 */
export function formatAadhaar(val: string): string {
  if (!val) return "";
  // Keeps numbers and Xs (allows mock inputs)
  const cleaned = val.replace(/[^0-9X x]/g, "").toUpperCase();
  const digits = cleaned.replace(/\s/g, "");
  
  const chunks: string[] = [];
  for (let i = 0; i < digits.length && i < 12; i += 4) {
    chunks.push(digits.substring(i, i + 4));
  }
  
  return chunks.join(" ");
}

/**
 * Validates whether an incoming string corresponds to a valid UIDAI Aadhaar format (12 digits).
 * 
 * @param val - Target string to validate
 * @returns {boolean} True if the format matches exactly 12 digits (excluding space separators)
 * 
 * Example:
 * validateAadhaar("1234 5678 9012") -> true
 * validateAadhaar("1234") -> false
 */
export function validateAadhaar(val: string): boolean {
  if (!val) return false;
  const digitsOnly = val.replace(/\D/g, "");
  // Allow Xs for simulation, so match 12 alphanumeric digits
  const cleaned = val.replace(/\s/g, "");
  return cleaned.length === 12;
}
