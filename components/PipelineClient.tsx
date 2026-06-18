"use client";

import Link from "next/link";
import { useState } from "react";
import { pipelineStatuses, ProspectStatus, statusLabels } from "@/lib/status";
import { Score } from "@/components/ui";

type ProspectCard = {
  id: string;
  businessName: string;
  niche: string;
  town: string;
  status: string;
  opportunityScore: number;
};

export function PipelineClient({ prospects }: { prospects: ProspectCard[] }) {
  const [items, setItems] = useState(prospects);

  async function move(id: string, status: ProspectStatus) {
    setItems((current) => current.map((item) => item.id === id ? { ...item, status } : item));
    await fetch(`/api/prospects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
  }

  return (
    <div className="grid min-h-[70vh] gap-3 overflow-x-auto lg:grid-cols-7">
      {pipelineStatuses.map((status) => (
        <section
          key={status}
          className="panel min-w-64 p-3"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            const id = event.dataTransfer.getData("prospectId");
            if (id) move(id, status);
          }}
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">{status === "CALLED" ? "Contacted" : statusLabels[status]}</h2>
            <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-xs text-muted">{items.filter((p) => p.status === status).length}</span>
          </div>
          <div className="space-y-2">
          {items.filter((p) => p.status === status).map((prospect) => (
              <Link
                key={prospect.id}
                href={`/prospects/${prospect.id}`}
                draggable
                onDragStart={(event) => event.dataTransfer.setData("prospectId", prospect.id)}
                className="block rounded-md border border-line bg-zinc-950 p-3 hover:border-zinc-500"
              >
                <div className="text-sm font-medium">{prospect.businessName}</div>
                <div className="mt-1 text-xs text-muted">{prospect.town} · {prospect.niche}</div>
                <div className="mt-3"><Score value={prospect.opportunityScore} /></div>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
