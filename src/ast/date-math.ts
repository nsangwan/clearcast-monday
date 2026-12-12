const MS_PER_DAY = 86_400_000;

/**
 * Parses an ISO date string (YYYY-MM-DD or ISO timestamp) into a UTC midnight Date.
 * Returns null if empty or unparseable.
 */
export function parseUtcIsoDate(raw: unknown): Date | null {
  if (typeof raw !== "string") {
    return null;
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  const isoPrefix = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
  if (isoPrefix) {
    const year = Number(isoPrefix[1]);
    const month = Number(isoPrefix[2]);
    const day = Number(isoPrefix[3]);
    if (month < 1 || month > 12 || day < 1 || day > 31) {
      return null;
    }
    const dt = new Date(Date.UTC(year, month - 1, day));
    if (
      dt.getUTCFullYear() !== year ||
      dt.getUTCMonth() !== month - 1 ||
      dt.getUTCDate() !== day
    ) {
      return null;
    }
    return dt;
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return new Date(
    Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate())
  );
}

export function formatUtcIsoDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isBusinessDay(date: Date, holidays: ReadonlySet<string>): boolean {
  const dow = date.getUTCDay();
  if (dow === 0 || dow === 6) {
    return false;
  }
  if (holidays.size > 0 && holidays.has(formatUtcIsoDate(date))) {
    return false;
  }
  return true;
}

/**
 * Computes signed business days between startIso (exclusive of start day, inclusive of end day)
 * matching standard SLA business-day elapsed math:
 * - Same day -> 0
 * - Friday to Monday (no holidays) -> 1
 * - Monday to Friday (no holidays) -> 4
 * - Reversed range (start > end) -> negative business days.
 */
export function businessDaysBetween(
  startRaw: unknown,
  endRaw: unknown,
  holidays: ReadonlySet<string> = new Set()
): number | null {
  const start = parseUtcIsoDate(startRaw);
  const end = parseUtcIsoDate(endRaw);
  if (!start || !end) {
    return null;
  }

  const diffDays = Math.round((end.getTime() - start.getTime()) / MS_PER_DAY);
  if (diffDays === 0) {
    return 0;
  }

  // Bound extreme ranges (> 3,650 days = 10 years) safely
  const clampedSpan = Math.min(Math.abs(diffDays), 3650);
  const sign = diffDays > 0 ? 1 : -1;
  let count = 0;

  for (let step = 1; step <= clampedSpan; step++) {
    const cursor = new Date(start.getTime() + sign * step * MS_PER_DAY);
    if (isBusinessDay(cursor, holidays)) {
      count++;
    }
  }

  return sign * count;
}

/**
 * Adds (or subtracts when days < 0) business days to startRaw, skipping weekends and holidays.
 */
export function addBusinessDays(
  startRaw: unknown,
  daysRaw: number,
  holidays: ReadonlySet<string> = new Set()
): string | null {
  const start = parseUtcIsoDate(startRaw);
  if (!start || !Number.isFinite(daysRaw)) {
    return null;
  }

  const targetSteps = Math.trunc(Math.max(-3650, Math.min(3650, daysRaw)));
  if (targetSteps === 0) {
    return formatUtcIsoDate(start);
  }

  const direction = targetSteps > 0 ? 1 : -1;
  let remaining = Math.abs(targetSteps);
  let cursorMs = start.getTime();
  let safetyCounter = 0;

  while (remaining > 0 && safetyCounter < 7500) {
    safetyCounter++;
    cursorMs += direction * MS_PER_DAY;
    const candidate = new Date(cursorMs);
    if (isBusinessDay(candidate, holidays)) {
      remaining--;
    }
  }

  return formatUtcIsoDate(new Date(cursorMs));
}

/**
 * Computes days from referenceIso (or today UTC) until targetRaw.
 * Negative values indicate breached/overdue dates.
 */
export function daysUntilDate(
  targetRaw: unknown,
  referenceIso: string,
  businessDaysOnly: boolean = false,
  holidays: ReadonlySet<string> = new Set()
): number | null {
  if (businessDaysOnly) {
    return businessDaysBetween(referenceIso, targetRaw, holidays);
  }
  const ref = parseUtcIsoDate(referenceIso);
  const target = parseUtcIsoDate(targetRaw);
  if (!ref || !target) {
    return null;
  }
  return Math.round((target.getTime() - ref.getTime()) / MS_PER_DAY);
}
