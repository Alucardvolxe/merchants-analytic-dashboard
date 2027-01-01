/**
 * Period-boundary rules shared by every metric.
 *
 * Weekly: "a week ago" means the whole previous calendar week, Monday through
 * Sunday (not a rolling 7 days from today).
 *
 * Monthly: a monthly period runs from the 1st of the month up to, but not
 * including, the current day (month-to-date, excluding today).
 */

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export interface DateRange {
  startDate: Date;
  endDate: Date;
}

/**
 * Returns the Monday-to-Sunday range of the calendar week immediately
 * preceding the one `referenceDate` falls in.
 */
export function getLastWeekRange(referenceDate: Date = new Date()): DateRange {
  const today = startOfDay(referenceDate);
  // getDay(): 0 = Sunday ... 6 = Saturday. Convert to an ISO weekday offset
  // from Monday (0 = Monday ... 6 = Sunday).
  const isoWeekday = (today.getDay() + 6) % 7;
  const mondayThisWeek = addDays(today, -isoWeekday);
  const mondayLastWeek = addDays(mondayThisWeek, -7);
  const sundayLastWeek = addDays(mondayLastWeek, 6);
  return { startDate: mondayLastWeek, endDate: sundayLastWeek };
}

/**
 * Returns the month-to-date range: the 1st of `referenceDate`'s month
 * through the day before `referenceDate`.
 */
export function getMonthToDateRange(referenceDate: Date = new Date()): DateRange {
  const today = startOfDay(referenceDate);
  const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const yesterday = addDays(today, -1);
  // If "today" is the 1st, there is no completed day yet this month; the
  // range collapses to the 1st itself so callers still get a valid window.
  const endDate = yesterday < firstOfMonth ? firstOfMonth : yesterday;
  return { startDate: firstOfMonth, endDate };
}

export function toIsoDate(date: Date): string {
  return startOfDay(date).toISOString().slice(0, 10);
}

export function isWithinRange(isoDate: string, range: DateRange): boolean {
  const date = startOfDay(new Date(isoDate));
  return date >= range.startDate && date <= range.endDate;
}
