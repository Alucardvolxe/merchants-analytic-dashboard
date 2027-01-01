import { getLastWeekRange, getMonthToDateRange, type DateRange } from "@/lib/dateRanges";

/**
 * Resolves a metric API route's period from query params:
 * - `period=last-week` -> the previous Monday-Sunday week
 * - `period=month-to-date` -> 1st of the month through yesterday
 * - explicit `startDate`/`endDate` (ISO dates) -> used as-is
 *
 * `referenceDate`, when given, stands in for "today" (useful for demos and
 * tests); it defaults to the real current date.
 */
export function resolvePeriodFromSearchParams(searchParams: URLSearchParams): DateRange {
  const referenceDateParam = searchParams.get("referenceDate");
  const referenceDate = referenceDateParam ? new Date(referenceDateParam) : new Date();

  const startDateParam = searchParams.get("startDate");
  const endDateParam = searchParams.get("endDate");
  if (startDateParam && endDateParam) {
    return { startDate: new Date(startDateParam), endDate: new Date(endDateParam) };
  }

  const period = searchParams.get("period") ?? "last-week";
  if (period === "month-to-date") {
    return getMonthToDateRange(referenceDate);
  }
  return getLastWeekRange(referenceDate);
}
