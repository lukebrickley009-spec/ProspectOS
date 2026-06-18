export type FollowUpBucket = "overdue" | "today" | "upcoming" | "none";

export const followUpBucketMeta: Record<Exclude<FollowUpBucket, "none">, { label: string; tone: string; accent: string }> = {
  overdue: { label: "Overdue", tone: "text-red-300", accent: "border-red-500/30 bg-red-500/10" },
  today: { label: "Today", tone: "text-amber-300", accent: "border-amber-500/30 bg-amber-500/10" },
  upcoming: { label: "Upcoming", tone: "text-sky-300", accent: "border-sky-500/30 bg-sky-500/10" }
};

function startOfDay(value: Date) {
  const d = new Date(value);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Classify a due date relative to "now" using calendar days in local time, so
 * an action due later today still counts as "today" rather than "overdue".
 */
export function bucketForDate(date: Date | string | null | undefined, now: Date = new Date()): FollowUpBucket {
  if (!date) return "none";
  const due = startOfDay(new Date(date));
  const today = startOfDay(now);
  if (due.getTime() < today.getTime()) return "overdue";
  if (due.getTime() === today.getTime()) return "today";
  return "upcoming";
}

export function bucketBy<T>(items: T[], getDate: (item: T) => Date | string | null | undefined, now: Date = new Date()) {
  const result: Record<FollowUpBucket, T[]> = { overdue: [], today: [], upcoming: [], none: [] };
  for (const item of items) {
    result[bucketForDate(getDate(item), now)].push(item);
  }
  return result;
}

const dayMs = 24 * 60 * 60 * 1000;

/** Days until (positive) or since (negative) the given date, in calendar days. */
export function daysUntil(date: Date | string, now: Date = new Date()) {
  const due = startOfDay(new Date(date));
  const today = startOfDay(now);
  return Math.round((due.getTime() - today.getTime()) / dayMs);
}

export function relativeDueLabel(date: Date | string | null | undefined, now: Date = new Date()) {
  if (!date) return "No date set";
  const diff = daysUntil(date, now);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  if (diff < 0) return `${Math.abs(diff)} days overdue`;
  return `In ${diff} days`;
}
