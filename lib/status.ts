export const prospectStatuses = [
  "RESEARCHING",
  "NOT_CONTACTED",
  "CALLED",
  "EMAILED",
  "TEXTED",
  "DM_SENT",
  "FOLLOW_UP_NEEDED",
  "DISCOVERY_SCHEDULED",
  "PROPOSAL_SENT",
  "WON",
  "LOST"
] as const;

export type ProspectStatus = (typeof prospectStatuses)[number];

export const statusLabels: Record<ProspectStatus, string> = {
  RESEARCHING: "Researching",
  NOT_CONTACTED: "Not Contacted",
  CALLED: "Called",
  EMAILED: "Emailed",
  TEXTED: "Texted",
  DM_SENT: "DM Sent",
  FOLLOW_UP_NEEDED: "Follow Up Needed",
  DISCOVERY_SCHEDULED: "Discovery Scheduled",
  PROPOSAL_SENT: "Proposal Sent",
  WON: "Won",
  LOST: "Lost"
};

export const pipelineStatuses: ProspectStatus[] = [
  "RESEARCHING",
  "NOT_CONTACTED",
  "CALLED",
  "DISCOVERY_SCHEDULED",
  "PROPOSAL_SENT",
  "WON",
  "LOST"
];

export function getStatusLabel(status: string) {
  return statusLabels[status as ProspectStatus] ?? status.replaceAll("_", " ").toLowerCase();
}

export function statusClass(status: string) {
  if (status === "WON") return "border-emerald-500/30 bg-emerald-500/12 text-emerald-200";
  if (status === "LOST") return "border-red-500/30 bg-red-500/12 text-red-200";
  if (status === "PROPOSAL_SENT" || status === "DISCOVERY_SCHEDULED") {
    return "border-amber-500/30 bg-amber-500/12 text-amber-100";
  }
  if (status === "FOLLOW_UP_NEEDED") return "border-sky-500/30 bg-sky-500/12 text-sky-100";
  return "border-zinc-600 bg-zinc-800 text-zinc-200";
}
