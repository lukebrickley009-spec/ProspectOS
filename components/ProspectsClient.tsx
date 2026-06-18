"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { Score } from "@/components/ui";
import { getStatusLabel, statusClass, statusLabels } from "@/lib/status";
import { relativeDueLabel } from "@/lib/followups";

type ProspectRow = {
  id: string;
  businessName: string;
  niche: string;
  town: string;
  phone: string | null;
  email: string | null;
  status: string;
  opportunityScore: number;
  nextAction: string | null;
  nextActionDate: Date | string | null;
  updatedAt: Date | string;
};

export function ProspectsClient({ prospects }: { prospects: ProspectRow[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("score");
  const [selected, setSelected] = useState<string[]>([]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    const rows = prospects
      .filter((p) => !status || p.status === status)
      .filter((p) => [p.businessName, p.niche, p.town, p.email ?? ""].join(" ").toLowerCase().includes(q));
    return rows.sort((a, b) => {
      if (sort === "name") return a.businessName.localeCompare(b.businessName);
      if (sort === "updated") return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      return b.opportunityScore - a.opportunityScore;
    });
  }, [prospects, query, status, sort]);

  async function bulkStatus(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const nextStatus = form.get("bulkStatus");
    if (!nextStatus) return;
    await Promise.all(selected.map((id) => fetch(`/api/prospects/${id}`, { method: "PATCH", body: JSON.stringify({ status: nextStatus }) })));
    window.location.reload();
  }

  return (
    <div>
      <div className="panel mb-4 grid gap-3 p-4 lg:grid-cols-[1fr_180px_180px_auto]">
        <input className="field" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search business, niche, town, email" />
        <select className="field" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {Object.entries(statusLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
        <select className="field" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="score">Sort by score</option>
          <option value="updated">Sort by updated</option>
          <option value="name">Sort by name</option>
        </select>
        <form onSubmit={bulkStatus} className="flex gap-2">
          <select className="field" name="bulkStatus" disabled={!selected.length}>
            <option value="">Bulk status</option>
            {Object.entries(statusLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
          <button className="btn" disabled={!selected.length}>Apply</button>
        </form>
      </div>

      <div className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase text-muted">
              <tr>
                <th className="w-10 px-4 py-3"></th>
                <th className="px-4 py-3">Business</th>
                <th className="px-4 py-3">Market</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Next Action</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Opportunity</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((prospect) => (
                <tr key={prospect.id} className="border-b border-line last:border-0 hover:bg-zinc-900/50">
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selected.includes(prospect.id)}
                      onChange={(e) => setSelected((ids) => e.target.checked ? [...ids, prospect.id] : ids.filter((id) => id !== prospect.id))}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/prospects/${prospect.id}`} className="font-medium hover:text-brand">{prospect.businessName}</Link>
                  </td>
                  <td className="px-4 py-3 text-muted">{prospect.town} · {prospect.niche}</td>
                  <td className="px-4 py-3 text-muted">{prospect.phone ?? prospect.email ?? "No contact"}</td>
                  <td className="px-4 py-3">
                    {prospect.nextAction ? (
                      <div className="max-w-[220px]">
                        <div className="truncate text-zinc-200">{prospect.nextAction}</div>
                        {prospect.nextActionDate ? <div className="text-xs text-muted">{relativeDueLabel(prospect.nextActionDate)}</div> : null}
                      </div>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full border px-2 py-1 text-xs ${statusClass(prospect.status)}`}>{getStatusLabel(prospect.status)}</span>
                  </td>
                  <td className="px-4 py-3"><Score value={prospect.opportunityScore} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
