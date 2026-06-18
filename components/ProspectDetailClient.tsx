"use client";

import { FormEvent, useMemo, useState } from "react";
import { Score } from "@/components/ui";
import { ProspectStatus, statusLabels } from "@/lib/status";
import { outreachMethods, outreachMethodMeta, outreachMethodBadgeClass, outreachMethodIcon, outreachMethodLabel, outreachOutcomes } from "@/lib/outreach";
import { generateAutomationOpportunities, OpportunityImpact } from "@/lib/scoring";
import { relativeDueLabel } from "@/lib/followups";

type Detail = {
  id: string;
  businessName: string;
  niche: string;
  town: string;
  phone: string | null;
  email: string | null;
  website: string | null;
  address: string | null;
  googleRating: number | null;
  reviewCount: number | null;
  ownerName: string | null;
  status: string;
  opportunityScore: number;
  notes: string | null;
  nextAction: string | null;
  nextActionDate: Date | string | null;
  audit: {
    hasWebsite: boolean;
    contactForm: boolean;
    bookingSystem: boolean;
    testimonials: boolean;
    reviewSection: boolean;
    chatWidget: boolean;
    mobileFriendly: boolean;
    opportunityNotes: string | null;
  } | null;
  notesList: { id: string; content: string; tags: string | null; createdAt: Date | string }[];
  outreach: { id: string; method: string; result: string; notes: string | null; date: Date | string }[];
  tasks: { id: string; title: string; dueDate: Date | string | null; completed: boolean; notes: string | null }[];
  timeline: { id: string; type: string; title: string; body: string | null; createdAt: Date | string }[];
};

const auditFields = [
  ["hasWebsite", "Has Website"],
  ["contactForm", "Contact Form"],
  ["bookingSystem", "Booking System"],
  ["testimonials", "Testimonials"],
  ["reviewSection", "Review Section"],
  ["chatWidget", "Chat Widget"],
  ["mobileFriendly", "Mobile Friendly"]
] as const;

const impactBadge: Record<OpportunityImpact, string> = {
  high: "border-emerald-500/30 bg-emerald-500/12 text-emerald-200",
  medium: "border-amber-500/30 bg-amber-500/12 text-amber-100",
  low: "border-zinc-600 bg-zinc-800 text-zinc-300"
};

function toDateInput(value: Date | string | null | undefined) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

export function ProspectDetailClient({ prospect }: { prospect: Detail }) {
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    ...prospect,
    nextActionDate: toDateInput(prospect.nextActionDate),
    audit: prospect.audit ?? {
      hasWebsite: false,
      contactForm: false,
      bookingSystem: false,
      testimonials: false,
      reviewSection: false,
      chatWidget: false,
      mobileFriendly: false,
      opportunityNotes: ""
    }
  });

  const opportunities = useMemo(
    () =>
      generateAutomationOpportunities({
        ...form.audit,
        reviewCount: form.reviewCount ? Number(form.reviewCount) : null,
        googleRating: form.googleRating ? Number(form.googleRating) : null
      }),
    [form.audit, form.reviewCount, form.googleRating]
  );

  async function save() {
    setSaving(true);
    await fetch(`/api/prospects/${prospect.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    window.location.reload();
  }

  async function postAnd(url: string, event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, prospectId: prospect.id }) });
    window.location.reload();
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
      <div className="space-y-4">
        <section className="panel border-l-2 border-l-brand p-4">
          <h2 className="mb-3 font-semibold">Next Action</h2>
          <div className="grid gap-3 sm:grid-cols-[1fr_180px]">
            <label className="text-sm">
              <span className="mb-1 block text-muted">What&apos;s the next step?</span>
              <input
                className="field"
                value={form.nextAction ?? ""}
                onChange={(e) => setForm({ ...form, nextAction: e.target.value })}
                placeholder="e.g. Call owner about booking automation"
              />
            </label>
            <label className="text-sm">
              <span className="mb-1 block text-muted">Due</span>
              <input type="date" className="field" value={form.nextActionDate} onChange={(e) => setForm({ ...form, nextActionDate: e.target.value })} />
            </label>
          </div>
          {form.nextActionDate ? <p className="mt-2 text-xs text-muted">{relativeDueLabel(form.nextActionDate)}</p> : null}
        </section>

        <section className="panel p-4">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h2 className="font-semibold">Business Information</h2>
              <p className="text-sm text-muted">{form.town} · {form.niche}</p>
            </div>
            <Score value={form.opportunityScore} />
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {[
              ["businessName", "Business name"],
              ["niche", "Niche"],
              ["town", "Town"],
              ["phone", "Phone"],
              ["email", "Email"],
              ["website", "Website"],
              ["address", "Address"],
              ["ownerName", "Owner name"],
              ["googleRating", "Google rating"],
              ["reviewCount", "Review count"]
            ].map(([key, label]) => (
              <label key={key} className="text-sm">
                <span className="mb-1 block text-muted">{label}</span>
                <input className="field" value={(form as any)[key] ?? ""} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
              </label>
            ))}
            <label className="text-sm">
              <span className="mb-1 block text-muted">Status</span>
              <select className="field" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as ProspectStatus })}>
                {Object.entries(statusLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select>
            </label>
          </div>
          <label className="mt-3 block text-sm">
            <span className="mb-1 block text-muted">Research Notes</span>
            <textarea className="field min-h-28" value={form.notes ?? ""} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </label>
          <button className="btn btn-primary mt-4" onClick={save} disabled={saving}>{saving ? "Saving" : "Save Changes"}</button>
        </section>

        <section className="panel p-4">
          <h2 className="mb-3 font-semibold">Website Audit</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {auditFields.map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 rounded-md border border-line p-3 text-sm">
                <input
                  type="checkbox"
                  checked={Boolean(form.audit[key])}
                  onChange={(e) => setForm({ ...form, audit: { ...form.audit, [key]: e.target.checked } })}
                />
                {label}
              </label>
            ))}
          </div>
          <label className="mt-3 block text-sm">
            <span className="mb-1 block text-muted">Audit Notes</span>
            <textarea
              className="field min-h-24"
              value={form.audit.opportunityNotes ?? ""}
              onChange={(e) => setForm({ ...form, audit: { ...form.audit, opportunityNotes: e.target.value } })}
              placeholder="Leave blank to auto-generate from the audit checks above."
            />
          </label>
          <p className="mt-2 text-xs text-muted">Toggle audit checks then Save — the opportunity score and recommendations recalculate automatically.</p>
        </section>

        <section className="panel p-4">
          <h2 className="mb-1 font-semibold">Automation Opportunities</h2>
          <p className="mb-3 text-sm text-muted">Generated live from the audit — your pitch, ranked by impact.</p>
          {opportunities.length === 0 ? (
            <p className="rounded-md border border-dashed border-line p-3 text-sm text-muted">Strong online presence — lead with optimization and review velocity.</p>
          ) : (
            <div className="space-y-2">
              {opportunities.map((op) => (
                <div key={op.id} className="rounded-md border border-line p-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium">{op.title}</span>
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-wide ${impactBadge[op.impact]}`}>{op.impact} impact</span>
                  </div>
                  <p className="mt-1 text-sm text-muted">{op.detail}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="panel p-4">
          <h2 className="mb-3 font-semibold">Outreach Timeline</h2>
          <form onSubmit={(e) => postAnd("/api/outreach", e)} className="mb-4 grid gap-3 md:grid-cols-[150px_1fr_1fr_auto]">
            <select name="method" className="field">
              {outreachMethods.map((method) => (
                <option key={method} value={method}>{outreachMethodMeta[method].icon} {outreachMethodMeta[method].label}</option>
              ))}
            </select>
            <input name="result" className="field" placeholder="Result" list="outreach-outcomes" required />
            <datalist id="outreach-outcomes">
              {outreachOutcomes.map((outcome) => <option key={outcome} value={outcome} />)}
            </datalist>
            <input name="notes" className="field" placeholder="Notes" />
            <button className="btn">Log</button>
          </form>
          <div className="space-y-2">
            {prospect.outreach.length === 0 ? (
              <p className="rounded-md border border-dashed border-line p-3 text-sm text-muted">No outreach logged yet.</p>
            ) : (
              prospect.outreach.map((item) => (
                <div key={item.id} className="flex gap-3 rounded-md border border-line p-3 text-sm">
                  <span className="text-lg leading-none">{outreachMethodIcon(item.method)}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-wide ${outreachMethodBadgeClass(item.method)}`}>{outreachMethodLabel(item.method)}</span>
                      <span className="font-medium">{item.result}</span>
                    </div>
                    <div className="mt-1 text-xs text-muted">{new Date(item.date).toLocaleDateString()} {item.notes ? `· ${item.notes}` : ""}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <div className="space-y-4">
        <section className="panel p-4">
          <h2 className="mb-3 font-semibold">Notes</h2>
          <form onSubmit={(e) => postAnd("/api/notes", e)} className="mb-4 space-y-2">
            <textarea name="content" className="field min-h-24" placeholder="Pain points, owner info, ideas" required />
            <input name="tags" className="field" placeholder="Tags" />
            <button className="btn">Add Note</button>
          </form>
          <div className="space-y-2">
            {prospect.notesList.map((note) => (
              <div key={note.id} className="rounded-md border border-line p-3 text-sm">
                <p>{note.content}</p>
                <div className="mt-2 text-xs text-muted">{new Date(note.createdAt).toLocaleString()} {note.tags ? `· ${note.tags}` : ""}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="panel p-4">
          <h2 className="mb-3 font-semibold">Tasks</h2>
          <form onSubmit={(e) => postAnd("/api/tasks", e)} className="mb-4 space-y-2">
            <input name="title" className="field" placeholder="Task title" required />
            <input name="dueDate" type="date" className="field" />
            <textarea name="notes" className="field" placeholder="Task notes" />
            <button className="btn">Create Task</button>
          </form>
          <div className="space-y-2">
            {prospect.tasks.map((task) => (
              <div key={task.id} className="rounded-md border border-line p-3 text-sm">
                <div className={task.completed ? "text-muted line-through" : ""}>{task.title}</div>
                <div className="text-xs text-muted">{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No due date"}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="panel p-4">
          <h2 className="mb-3 font-semibold">Activity Timeline</h2>
          <div className="space-y-2">
            {prospect.timeline.map((event) => (
              <div key={event.id} className="rounded-md border border-line p-3 text-sm">
                <div className="font-medium">{event.title}</div>
                <div className="text-xs text-muted">{new Date(event.createdAt).toLocaleString()}</div>
                {event.body ? <p className="mt-1 text-muted">{event.body}</p> : null}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
