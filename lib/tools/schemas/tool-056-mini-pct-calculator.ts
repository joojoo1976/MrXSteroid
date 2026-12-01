/**
 * Tool #056 — Mini PCT Calculator (R6.1 descriptive timeline)
 *
 * The historical tool invented washout windows, PCT duration and a "window
 * open" band. No approved source exists for those values, so this schema
 * accepts only calendar arithmetic inputs supplied by the user:
 *
 *   last_dose_date + stated_interval_days + stated_duration_days
 *
 * It never accepts a compound class, a dose, a SERM, a washout default or a
 * protocol recommendation. Dates are validated as real calendar dates, not
 * merely as strings, and every object is strict.
 */
import { z } from 'zod';

export const MINI_PCT_LIMITS = {
  intervalDaysMin: 1,
  intervalDaysMax: 365,
  durationDaysMin: 1,
  durationDaysMax: 365,
  totalDaysMax: 730,
  minYear: 1900,
  maxYear: 2100,
  maxResultYear: 2102,
  unit: 'days',
} as const;

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** Real Gregorian date in YYYY-MM-DD form; rejects 2026-02-30 and 2026-13-01. */
export function isRealCalendarDate(value: string): boolean {
  if (!ISO_DATE_PATTERN.test(value)) return false;
  const [yearText, monthText, dayText] = value.split('-');
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  if (year < MINI_PCT_LIMITS.minYear || year > MINI_PCT_LIMITS.maxResultYear) return false;
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const utc = new Date(Date.UTC(year, month - 1, day));
  return (
    utc.getUTCFullYear() === year &&
    utc.getUTCMonth() === month - 1 &&
    utc.getUTCDate() === day
  );
}

const BaseCalendarDateSchema = z
  .string()
  .regex(ISO_DATE_PATTERN, 'expected YYYY-MM-DD')
  .refine(isRealCalendarDate, 'not a real calendar date');

const CalendarDateSchema = BaseCalendarDateSchema.refine(
  (value) => {
    const year = Number(value.slice(0, 4));
    return year >= MINI_PCT_LIMITS.minYear && year <= MINI_PCT_LIMITS.maxYear;
  },
  `year must be ${MINI_PCT_LIMITS.minYear}..${MINI_PCT_LIMITS.maxYear}`,
);

const ResultCalendarDateSchema = BaseCalendarDateSchema.refine(
  (value) => Number(value.slice(0, 4)) <= MINI_PCT_LIMITS.maxResultYear,
  'result date is out of range',
);

const DayCountSchema = z
  .number()
  .int()
  .min(MINI_PCT_LIMITS.intervalDaysMin)
  .max(MINI_PCT_LIMITS.intervalDaysMax);

export const MiniPctInputSchema = z
  .object({
    last_dose_date: CalendarDateSchema,
    stated_interval_days: DayCountSchema,
    stated_duration_days: DayCountSchema,
  })
  .strict();

export type MiniPctInput = z.infer<typeof MiniPctInputSchema>;

export const MiniPctResultSchema = z
  .object({
    last_dose_date: CalendarDateSchema,
    stated_interval_days: DayCountSchema,
    stated_duration_days: DayCountSchema,
    interval_end_date: ResultCalendarDateSchema,
    duration_end_date: ResultCalendarDateSchema,
    total_days: z
      .number()
      .int()
      .min(MINI_PCT_LIMITS.intervalDaysMin + MINI_PCT_LIMITS.durationDaysMin)
      .max(MINI_PCT_LIMITS.totalDaysMax),
  })
  .strict();

export type MiniPctResult = z.infer<typeof MiniPctResultSchema>;

/**
 * The only result the UI may render. There is deliberately no washout, PCT
 * start recommendation, duration recommendation, band, warning or reference
 * range; clinical interpretation is not available.
 */
export const MiniPctDescriptiveResultSchema = z
  .object({
    last_dose_date: CalendarDateSchema,
    stated_interval_days: DayCountSchema,
    stated_duration_days: DayCountSchema,
    interval_end_date: ResultCalendarDateSchema,
    duration_end_date: ResultCalendarDateSchema,
    total_days: z
      .number()
      .int()
      .min(MINI_PCT_LIMITS.intervalDaysMin + MINI_PCT_LIMITS.durationDaysMin)
      .max(MINI_PCT_LIMITS.totalDaysMax),
    unit: z.literal('days'),
    clinical_assessment: z.literal('NOT_AVAILABLE'),
    clinical_assessment_reason: z.literal('PENDING_D_C4_D_CLIN'),
  })
  .strict();

export type MiniPctDescriptiveResult = z.infer<typeof MiniPctDescriptiveResultSchema>;
