const MS_PER_DAY = 86_400_000;
export const MAX_BUSINESS_DAY_SPAN = 3650;

export interface ParsedTimelineRange {
  startDate: string;
  endDate: string;
}

/**
 * Parses a monday.com Timeline string such as "2026-12-01 - 2026-12-15"
 * or "12/01/2026 - 12/15/2026" BEFORE ordinary date parsing so end dates
 * are never silently discarded.
 */
export function parseTimelineRange(raw: unknown): ParsedTimelineRange | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const rangeMatch = /^(.+?)\s+(?:-|–|—|to)\s+(.+)$/i.exec(trimmed);
  if (!rangeMatch) return null;
  const start = parseSingleUtcDate(rangeMatch[1]!.trim());
  const end = parseSingleUtcDate(rangeMatch[2]!.trim());
  if (!start || !end) return null;
  return {
    startDate: formatUtcIsoDate(start),
    endDate: formatUtcIsoDate(end)
  };
}

/**
 * Converts an Excel serial date number into a UTC Date.
 * Supports both 1900 (Windows/default, handling Lotus 1-2-3 leap-year serial 60)
 * and 1904 (legacy Mac) workbook date systems.
 */
export function excelSerialToUtcDate(serial: number, use1904: boolean = false): Date | null {
  if (!Number.isFinite(serial) || serial < 1 || serial > 2958465) {
    return null;
  }
  const wholeDays = Math.floor(serial);
  if (use1904) {
    const epoch1904 = Date.UTC(1904, 0, 1);
    return new Date(epoch1904 + wholeDays * MS_PER_DAY);
  }
  // 1900 system: serial 1 = 1900-01-01; serial 60 is the non-existent 1900-02-29 (Lotus bug)
  const adjusted = wholeDays > 60 ? wholeDays - 1 : wholeDays;
  const epoch1899 = Date.UTC(1899, 11, 31);
  return new Date(epoch1899 + adjusted * MS_PER_DAY);
}

function parseSingleUtcDate(trimmed: string): Date | null {
  const isoPrefix = /^(\d{4})-(\d{2})-(\d{2})(?:$|T|\s)/.exec(trimmed);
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

  // US MM/DD/YYYY (default regional format)
  const slashMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed);
  if (slashMatch) {
    const first = Number(slashMatch[1]);
    const second = Number(slashMatch[2]);
    const year = Number(slashMatch[3]);
    const month = first > 12 && second <= 12 ? second : first;
    const day = first > 12 && second <= 12 ? first : second;
    if (month < 1 || month > 12 || day < 1 || day > 31) return null;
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

/**
 * Parses an ISO date string (YYYY-MM-DD, ISO timestamp, MM/DD/YYYY, or Timeline range)
 * into a UTC midnight Date. For Timeline ranges, defaults to startDate unless endpoint="end".
 */
export function parseUtcIsoDate(
  raw: unknown,
  endpoint: "start" | "end" = "start"
): Date | null {
  if (typeof raw !== "string") {
    return null;
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  const timeline = parseTimelineRange(trimmed);
  if (timeline) {
    return parseSingleUtcDate(endpoint === "end" ? timeline.endDate : timeline.startDate);
  }
  return parseSingleUtcDate(trimmed);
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
 * matching standard SLA business-day elapsed math.
 */
export function businessDaysBetween(
  startRaw: unknown,
  endRaw: unknown,
  holidays: ReadonlySet<string> = new Set(),
  onClamp?: (actualDays: number) => void
): number | null {
  const start = parseUtcIsoDate(startRaw, "start");
  const end = parseUtcIsoDate(endRaw, "end");
  if (!start || !end) {
    return null;
  }

  const diffDays = Math.round((end.getTime() - start.getTime()) / MS_PER_DAY);
  if (diffDays === 0) {
    return 0;
  }

  if (Math.abs(diffDays) > MAX_BUSINESS_DAY_SPAN && onClamp) {
    onClamp(Math.abs(diffDays));
  }
  const clampedSpan = Math.min(Math.abs(diffDays), MAX_BUSINESS_DAY_SPAN);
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
  holidays: ReadonlySet<string> = new Set(),
  onClamp?: (actualDays: number) => void
): string | null {
  const start = parseUtcIsoDate(startRaw, "start");
  if (!start || !Number.isFinite(daysRaw)) {
    return null;
  }

  if (Math.abs(daysRaw) > MAX_BUSINESS_DAY_SPAN && onClamp) {
    onClamp(Math.abs(Math.trunc(daysRaw)));
  }
  const targetSteps = Math.trunc(
    Math.max(-MAX_BUSINESS_DAY_SPAN, Math.min(MAX_BUSINESS_DAY_SPAN, daysRaw))
  );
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
  holidays: ReadonlySet<string> = new Set(),
  onClamp?: (actualDays: number) => void
): number | null {
  if (businessDaysOnly) {
    return businessDaysBetween(referenceIso, targetRaw, holidays, onClamp);
  }
  const ref = parseUtcIsoDate(referenceIso, "start");
  const target = parseUtcIsoDate(targetRaw, "end");
  if (!ref || !target) {
    return null;
  }
  return Math.round((target.getTime() - ref.getTime()) / MS_PER_DAY);
}
