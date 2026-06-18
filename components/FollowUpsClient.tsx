"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { bucketBy, FollowUpBucket, followUpBucketMeta, relativeDueLabel } from "@/lib/followups";
import { getStatusLabel, statusClass } from "@/lib/status";
import { EmptyState } from "@/components/ui";

export type FollowUpItem = {
  kind: "prospect" | "task";
  id: string;
  prospectId: string | null;
  businessName: string | null;
  title: string;
  status?: string;
  dueDate: string | null;
};

function isoDaysFromToday(days: number) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

export function FollowUpsClient({ items }: { items: FollowUpItem[] }) {
  const [list, setList] = useState(items);
  const [busyId, setBusyId] = useState<string | null>(null);

  const buckets = useMemo(() => bucketBy(list, (item) => item.dueDate), [list]);

  async function patch(item: FollowUpItem, body: Record<string, unknown>) {
    const url = item.kind === "prospect" ? `/api/prospects/${item.id}` : `/api/tasks/${item.id}`;
    setBusyId(item.id);
    await fetch(url, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    setBusyId(null);
  }

  async function complete(item: FollowUpItem) {
    await patch(item, item.kind === "prospect" ? { nextAction: "", nextActionDate: null } : { completed: true });
    setList((current) => current.filter((entry) => entry.id !== item.id));
  }

  async function reschedule(item: FollowUpItem, days: number) {
    const iso = isoDaysFromToday(days);
    await patch(item, item.kind === "prospect" ? { nextActionDate: iso } : { dueDate: iso });
    setList((current) => current.map((entry) => (entry.id === item.id ? { ...entry, dueDate: iso } : entry)));
  }

  const order: FollowUpBucket[] = ["overdue", "today", "upcoming"];

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        {order.map((key) => {
          const meta = followUpBucketMeta[key as Exclude<FollowUpBucket, "none">];
          return (
            <div key={key} className="panel p-4">
              <div className="text-xs uppercase tracking-wide text-muted">{meta.label}</div>
              <div className={`mt-2 text-2xl font-semibold ${meta.tone}`}>{buckets[key].length}</div>
            </div>
          );
        })}
      </div>

      {list.length === 0 ? (
        <EmptyState title="Nothing to follow up on" body="Set a next action on a prospect or add a dated task to see it here." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          {order.map((key) => {
            const meta = followUpBucketMeta[key as Exclude<FollowUpBucket, "none">];
            const bucket = buckets[key];
            return (
              <section key={key} className={`panel p-3 ${key === "overdue" ? "ring-1 ring-red-500/20" : ""}`}>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className={`text-sm font-semibold ${meta.tone}`}>{meta.label}</h2>
                  <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-xs text-muted">{bucket.length}</span>
                </div>
                <div className="space-y-2">
                  {bucket.length === 0 ? (
                    <p className="rounded-md border border-dashed border-line p-3 text-xs text-muted">Clear.</p>
                  ) : (
                    bucket.map((item) => <FollowUpCard key={`${item.kind}-${item.id}`} item={item} busy={busyId === item.id} onComplete={complete} onReschedule={reschedule} />)
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {buckets.none.length > 0 ? (
        <section className="panel p-3">
          <h2 className="mb-3 text-sm font-semibold text-muted">No date set</h2>
          <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
            {buckets.none.map((item) => (
              <FollowUpCard key={`${item.kind}-${item.id}`} item={item} busy={busyId === item.id} onComplete={complete} onReschedule={reschedule} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function FollowUpCard({
  item,
  busy,
  onComplete,
  onReschedule
}: {
  item: FollowUpItem;
  busy: boolean;
  onComplete: (item: FollowUpItem) => void;
  onReschedule: (item: FollowUpItem, days: number) => void;
}) {
  return (
    <div className="rounded-md border border-line bg-zinc-950 p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          {item.prospectId ? (
            <Link href={`/prospects/${item.prospectId}`} className="block truncate text-sm font-medium hover:text-brand">
              {item.businessName ?? "Prospect"}
            </Link>
          ) : (
            <span className="block truncate text-sm font-medium">{item.businessName ?? "General task"}</span>
          )}
          <p className="mt-1 text-sm text-muted">{item.title}</p>
        </div>
        <span className="shrink-0 rounded-full border border-line px-2 py-0.5 text-[10px] uppercase tracking-wide text-muted">
          {item.kind === "prospect" ? "Action" : "Task"}
        </span>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
        <span className="text-muted">{relativeDueLabel(item.dueDate)}</span>
        {item.status ? <span className={`rounded-full border px-2 py-0.5 ${statusClass(item.status)}`}>{getStatusLabel(item.status)}</span> : null}
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <button className="btn btn-primary px-2 py-1 text-xs" disabled={busy} onClick={() => onComplete(item)}>Done</button>
        <button className="btn px-2 py-1 text-xs" disabled={busy} onClick={() => onReschedule(item, 1)}>+1d</button>
        <button className="btn px-2 py-1 text-xs" disabled={busy} onClick={() => onReschedule(item, 3)}>+3d</button>
        <button className="btn px-2 py-1 text-xs" disabled={busy} onClick={() => onReschedule(item, 7)}>+1w</button>
      </div>
    </div>
  );
}
