export type TargetDate = {
  isoDate: string; // YYYY-MM-DD
  display: string; // e.g. "Mar 26, 2025"
};

function clampDayToMonth(year: number, month0: number, day: number) {
  // month0 is 0-11
  const daysInMonth = new Date(year, month0 + 1, 0).getDate();
  return Math.min(day, daysInMonth);
}

/**
 * "Same month/day one month ago" based on the current local date.
 * For dates like the 31st, clamps to the last day of the target month.
 */
export function getSameMonthDayOneMonthAgo(now: Date = new Date()): TargetDate {
  const day = now.getDate();
  const month0 = now.getMonth();
  const year = now.getFullYear();
  const targetMonth0 = month0 - 1;

  // JS Date rolls years automatically for month underflow/overflow, so we derive target year too.
  const target = new Date(year, targetMonth0, 1);
  const targetYear = target.getFullYear();
  const targetMonth0Actual = target.getMonth();

  const targetDay = clampDayToMonth(targetYear, targetMonth0Actual, day);
  const safeTarget = new Date(targetYear, targetMonth0Actual, targetDay);

  // Use local date parts to avoid UTC timezone shifting.
  const isoDate = `${targetYear}-${String(targetMonth0Actual + 1).padStart(2, "0")}-${String(targetDay).padStart(2, "0")}`;
  const display = safeTarget.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  return { isoDate, display };
}

