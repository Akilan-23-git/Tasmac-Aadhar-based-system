/**
 * FILE: csvExport.ts
 * PURPOSE: Securely generates and triggers the download of standard spreadsheet CSV reports from object collections.
 * USED IN: Audit logs page, settings screens, and general tables.
 * KEY FUNCTIONS: generateCSV()
 */

/**
 * Creates and downloads a CSV spreadsheet from structured array data.
 * 
 * @param headers - Column label names
 * @param rows - Multi-value array representation of data cells
 * @param filename - Target filename representation
 * 
 * Example:
 * generateCSV(["Date", "Action"], [["2026-06-23", "Login"]], "audit_log.csv")
 */
export function generateCSV(headers: string[], rows: string[][], filename: string): void {
  // 1. Build CSV content string
  const formattedHeaders = headers.map(h => `"${h.replace(/"/g, '""')}"`).join(",");
  const formattedRows = rows.map(row => 
    row.map(cell => `"${(cell || "").split('"').join('""')}"`).join(",")
  );
  
  const csvContent = [formattedHeaders, ...formattedRows].join("\n");
  
  // 2. Wrap inside Blob
  const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  
  // 3. Trigger immediate virtual anchor click
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
