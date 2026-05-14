/**
 * Helpers for parsing and converting club year strings.
 *
 * The project defines a club year using CLUB_YEAR_START_DATE and
 * CLUB_YEAR_END_DATE. For example, with a start of Aug 1 and end of Jun 30,
 * the academic year "2024-2025" should map to
 *   start: 2024-08-01T00:00:00Z
 *   end:   2025-06-30T23:59:59Z
 */

const CLUB_YEAR_START_DATE = "08-01"; // month-day for start (MM-DD)
const CLUB_YEAR_END_DATE = "06-30"; // month-day for end (MM-DD)

const YEAR_RE = /^(\d{4})-(\d{4})$/;

/**
 * Return true if yearStr is of the form YYYY-YYYY and the second year
 * is the first year + 1.
 *
 * Examples:
 *   isValidYearString("2024-2025") -> true
 *   isValidYearString("2024-2026") -> false
 */
export function isValidYearString(yearStr: string): boolean {
  if (typeof yearStr !== "string") {
    return false;
  }
  const match = YEAR_RE.exec(yearStr.trim());
  if (!match) {
    return false;
  }
  const startYear = parseInt(match[1], 10);
  const endYear = parseInt(match[2], 10);
  return endYear === startYear + 1;
}

/**
 * Return "startYear-endYear" for the academic year that contains the given date.
 *
 * Uses CLUB_YEAR_START_DATE to determine the boundary. If the date is on or
 * after the start-month/day in a calendar year, that calendar year is the
 * start year; otherwise the start year is the previous calendar year.
 */
export function academicYearForDate(date: Date): string {
  const [startMonth, startDay] = CLUB_YEAR_START_DATE.split("-").map(Number);
  const boundary = new Date(date.getFullYear(), startMonth - 1, startDay);

  if (date >= boundary) {
    return `${date.getFullYear()}-${date.getFullYear() + 1}`;
  } else {
    return `${date.getFullYear() - 1}-${date.getFullYear()}`;
  }
}

/**
 * Get the current academic year as a string in the format "YYYY-YYYY".
 *
 * Examples:
 *   If today is September 15, 2024 -> "2024-2025"
 *   If today is May 15, 2025 -> "2024-2025"
 *   If today is July 15, 2025 -> "2024-2025"
 *   If today is August 15, 2025 -> "2025-2026"
 */
export function getCurrentAcademicYear(): string {
  const today = new Date();
  const yearStr = academicYearForDate(today);
  return yearStr;
}

const START_YEAR = "2023-2024"; // first year to include in list (format: YYYY-YYYY)

/**
 * Get a list of academic years from START_YEAR to the current academic year,
 * in descending order (most recent first).
 *
 * Examples:
 *   If the current academic year is "2024-2025" -> ["2024-2025", "2023-2024"]
 */
export function getAcademicYearsList(): string[] {
  const currentYearStr = getCurrentAcademicYear();
  const matchCurrent = YEAR_RE.exec(currentYearStr);
  const matchStart = YEAR_RE.exec(START_YEAR);

  if (!matchCurrent || !matchStart) {
    return [];
  }

  const startYear = parseInt(matchStart[1], 10);
  const currentStartYear = parseInt(matchCurrent[1], 10);

  if (
    isNaN(startYear) ||
    isNaN(currentStartYear) ||
    startYear > currentStartYear
  ) {
    return [];
  }

  const list: string[] = [];
  for (let y = currentStartYear; y >= startYear; y--) {
    list.push(`${y}-${y + 1}`);
  }

  return list;
}
