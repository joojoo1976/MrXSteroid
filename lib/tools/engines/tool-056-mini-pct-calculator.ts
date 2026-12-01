/**
 * Tool #056 — Mini PCT Calculator (R6.1 descriptive timeline engine)
 *
 * The legacy engine invented compound-specific washout windows (21/14/7 days,
 * +7 for long cycles) and PCT durations (28/42 days), then labelled the result
 * as a PCT start recommendation. No approved source exists for those values,
 * and PCT is a therapeutic protocol, so all of that has been removed.
 *
 * This engine performs pure calendar arithmetic on three values supplied by the
 * user or their clinician:
 *
 *   interval_end_date = last_dose_date + stated_interval_days
 *   duration_end_date = interval_end_date + stated_duration_days
 *   total_days       = stated_interval_days + stated_duration_days
 *
 * It does not choose a washout, a duration, a compound class, a SERM, a dose or
 * a start date. "Days" are added as calendar days in UTC, so the result is
 * independent of the browser timezone.
 *
 * PURE MODULE — no I/O, no clock, no storage, no network.
 */
import {
  MINI_PCT_LIMITS,
  type MiniPctInput,
  type MiniPctResult,
} from '@/lib/tools/schemas/tool-056-mini-pct-calculator';

const DAY_MS = 86_400_000;

function parseCalendarDateUtc(value: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new RangeError('last_dose_date must be YYYY-MM-DD');
  }
  const [yearText, monthText, dayText] = value.split('-');
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const utc = Date.UTC(year, month - 1, day);
  if (!Number.isFinite(utc)) throw new RangeError('last_dose_date is not a real date');
  const parsed = new Date(utc);
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    throw new RangeError('last_dose_date is not a real calendar date');
  }
  return utc;
}

function formatUtcDate(utcMs: number): string {
  return new Date(utcMs).toISOString().slice(0, 10);
}

function assertDayCount(value: number, field: string): void {
  if (!Number.isFinite(value) || !Number.isInteger(value)) {
    throw new RangeError(`${field} must be a finite integer`);
  }
  if (value < MINI_PCT_LIMITS.intervalDaysMin || value > MINI_PCT_LIMITS.intervalDaysMax) {
    throw new RangeError(
      `${field} must be ${MINI_PCT_LIMITS.intervalDaysMin}..${MINI_PCT_LIMITS.intervalDaysMax}`,
    );
  }
}

export function calculateMiniPctTimeline(input: MiniPctInput): MiniPctResult {
  const lastDoseMs = parseCalendarDateUtc(input.last_dose_date);
  assertDayCount(input.stated_interval_days, 'stated_interval_days');
  assertDayCount(input.stated_duration_days, 'stated_duration_days');

  const totalDays = input.stated_interval_days + input.stated_duration_days;
  if (totalDays > MINI_PCT_LIMITS.totalDaysMax) {
    throw new RangeError(`total_days must be <= ${MINI_PCT_LIMITS.totalDaysMax}`);
  }

  const intervalEndMs = lastDoseMs + input.stated_interval_days * DAY_MS;
  const durationEndMs = intervalEndMs + input.stated_duration_days * DAY_MS;

  return {
    last_dose_date: input.last_dose_date,
    stated_interval_days: input.stated_interval_days,
    stated_duration_days: input.stated_duration_days,
    interval_end_date: formatUtcDate(intervalEndMs),
    duration_end_date: formatUtcDate(durationEndMs),
    total_days: totalDays,
  };
}

/**
 * Historical values retained only so the claim inventory can prove they are
 * not used by the engine. Never exported to a user-facing result.
 *
 * @deprecated UNAPPROVED — recorded for audit, not computation.
 */
export const HISTORICAL_MINI_PCT_PROTOCOL = {
  washoutDays: { '19nor': 21, aromatizing: 14, oral: 7 },
  longCycleExtensionDays: 7,
  longCycleThresholdWeeks: 8,
  baseDurationDays: 28,
  extendedDurationDays: 42,
  extendedDurationThresholdWeeks: 12,
} as const;
