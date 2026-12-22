import type { TaskRow } from "../db.js";

// Plain-words descriptions of upkeep intervals. The due-date math itself
// lives in the database (public.next_due) so the app and the server agree.

export type IntervalUnit = TaskRow["interval_unit"];

export function describeInterval(unit: IntervalUnit, value: number | null): string {
  const n = value ?? 1;
  switch (unit) {
    case "days":
      return n === 1 ? "every day" : `every ${n} days`;
    case "weeks":
      return n === 1 ? "every week" : `every ${n} weeks`;
    case "months":
      return n === 1 ? "every month" : `every ${n} months`;
    case "cycles":
      return `every ${n} uses`;
    case "once":
      return "once";
    case "as_needed":
      return "as needed";
  }
}

/** Today's date in the home's time zone (HOME_TIME_ZONE, such as America/Los_Angeles), else in UTC. */
export function today(now: Date = new Date(), zone = process.env.HOME_TIME_ZONE): string {
  if (zone) {
    try {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: zone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).formatToParts(now);
      const part = (type: string) => parts.find((p) => p.type === type)?.value;
      return `${part("year")}-${part("month")}-${part("day")}`;
    } catch {
      console.error(`HOME_TIME_ZONE is not a known time zone: ${zone}. Using UTC.`);
    }
  }
  return now.toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

/** "today", "tomorrow", "in 5 days", "3 days ago" */
export function relativeDay(day: string, from: string = today()): string {
  const d = daysBetween(from, day);
  if (d === 0) return "today";
  if (d === 1) return "tomorrow";
  if (d === -1) return "yesterday";
  return d > 0 ? `in ${d} days` : `${-d} days ago`;
}

export function addDays(day: string, days: number): string {
  return new Date(Date.parse(day) + days * 86_400_000).toISOString().slice(0, 10);
}

/** Whole months between a birth date and a day. */
export function ageInMonths(birthDate: string, on: string): number {
  return Math.floor(daysBetween(birthDate, on) / 30.4375);
}
