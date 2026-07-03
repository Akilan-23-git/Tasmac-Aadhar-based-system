/**
 * FILE: dateHelpers.ts
 * PURPOSE: Pure helper functions for formatting, calculating relative time, and retrieving week intervals.
 * USED IN: Audit logs, charts, lists, and pages displaying dates.
 * KEY FUNCTIONS: formatDate(), relativeTime(), getWeekDates()
 */

/**
 * Formats a Date object or ISO string to an English local date style.
 * 
 * @param dateInput - Date string or Date object
 * @returns {string} e.g. "23 Jun 2026"
 * 
 * Example:
 * formatDate("2026-06-23") -> "23 Jun 2026"
 */
export function formatDate(dateInput: string | Date): string {
  if (!dateInput) return "";
  const dateObj = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(dateObj.getTime())) return "";

  const day = dateObj.getDate();
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const month = months[dateObj.getMonth()];
  const year = dateObj.getFullYear();

  return `${day} ${month} ${year}`;
}

/**
 * Computes a relative friendly time string (e.g. "3 hours ago", "Yesterday").
 * 
 * @param dateInput - Date string or Date object
 * @returns {string} Friendly elapsed time phrase
 * 
 * Example:
 * relativeTime("2026-06-23T04:10:29Z") -> "3 hours ago"
 */
export function relativeTime(dateInput: string | Date): string {
  if (!dateInput) return "";
  const dateObj = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(dateObj.getTime())) return "";

  const now = new Date();
  const diffInMs = now.getTime() - dateObj.getTime();
  const diffInSecs = Math.floor(diffInMs / 1000);
  const diffInMins = Math.floor(diffInSecs / 60);
  const diffInHours = Math.floor(diffInMins / 60);
  const diffInDays = Math.floor(diffInHours / 24);

  if (diffInSecs < 60) {
    return "just now";
  }
  if (diffInMins < 60) {
    return `${diffInMins} minute${diffInMins > 1 ? 's' : ''} ago`;
  }
  if (diffInHours < 24) {
    return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
  }
  if (diffInDays === 1) {
    return "Yesterday";
  }
  if (diffInDays < 7) {
    return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
  }
  return formatDate(dateObj);
}

/**
 * Retrieves the start date and end date for the current calendar week (Monday to Sunday).
 * 
 * @param date - Pivot date (defaults to today)
 * @returns {Object} Keys: startOfWeek, endOfWeek corresponding to date ISO strings
 */
export function getWeekDates(date: Date = new Date()): { startOfWeek: Date; endOfWeek: Date } {
  const currentDay = date.getDay();
  // Adjust so Monday is day 0, Sunday is day 6
  const distanceToMonday = currentDay === 0 ? -6 : 1 - currentDay;

  const startOfWeek = new Date(date);
  startOfWeek.setDate(date.getDate() + distanceToMonday);
  startOfWeek.setHours(0, 0, 0, 0);

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);
  endOfWeek.setHours(23, 59, 59, 999);

  return { startOfWeek, endOfWeek };
}
