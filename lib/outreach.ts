export const outreachMethods = ["CALL", "EMAIL", "TEXT", "DM", "IN_PERSON"] as const;

export type OutreachMethod = (typeof outreachMethods)[number];

type MethodMeta = {
  label: string;
  /** Short emoji glyph used in the timeline; keeps the UI dependency-free. */
  icon: string;
  /** Tailwind classes for the method badge. */
  badgeClass: string;
};

export const outreachMethodMeta: Record<OutreachMethod, MethodMeta> = {
  CALL: { label: "Call", icon: "📞", badgeClass: "border-sky-500/30 bg-sky-500/12 text-sky-100" },
  EMAIL: { label: "Email", icon: "✉️", badgeClass: "border-violet-500/30 bg-violet-500/12 text-violet-100" },
  TEXT: { label: "Text", icon: "💬", badgeClass: "border-emerald-500/30 bg-emerald-500/12 text-emerald-100" },
  DM: { label: "DM", icon: "📨", badgeClass: "border-pink-500/30 bg-pink-500/12 text-pink-100" },
  IN_PERSON: { label: "In-Person Visit", icon: "🤝", badgeClass: "border-amber-500/30 bg-amber-500/12 text-amber-100" }
};

/** Common results, offered as suggestions while keeping the field free-text. */
export const outreachOutcomes = [
  "Connected",
  "Left voicemail",
  "No answer",
  "Receptionist answered",
  "Owner unavailable",
  "Booked meeting",
  "Not interested",
  "Send follow-up"
] as const;

export function outreachMethodLabel(method: string) {
  return outreachMethodMeta[method as OutreachMethod]?.label ?? method.replaceAll("_", " ");
}

export function outreachMethodIcon(method: string) {
  return outreachMethodMeta[method as OutreachMethod]?.icon ?? "•";
}

export function outreachMethodBadgeClass(method: string) {
  return outreachMethodMeta[method as OutreachMethod]?.badgeClass ?? "border-zinc-600 bg-zinc-800 text-zinc-200";
}
