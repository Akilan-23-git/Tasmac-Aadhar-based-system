/**
 * FILE: dryDays.ts
 * PURPOSE: Schedule of dry days and public holidays when sales are forbidden.
 * USED IN: Dry day calendars, auto-lock middleware, and citizen warning alerts.
 * KEY CONSTANTS: DRY_DAYS
 */

export const DRY_DAYS = [
  { date: '2026-01-26', reason: 'Republic Day' },
  { date: '2026-04-14', reason: 'Tamil New Year' },
  { date: '2026-05-01', reason: 'Labour Day' },
  { date: '2026-05-18', reason: 'Election Day' },
  { date: '2026-08-15', reason: 'Independence Day' },
  { date: '2026-10-02', reason: 'Gandhi Jayanti' },
  { date: '2026-11-01', reason: 'Diwali' },
];
