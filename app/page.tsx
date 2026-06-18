import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getStatusLabel } from "@/lib/status";
import { bucketForDate } from "@/lib/followups";
import { PageHeader, Score, StatCard } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [prospects, tasks, notes, outreach] = await Promise.all([
    prisma.prospect.findMany({ include: { audit: true }, orderBy: { updatedAt: "desc" } }),
    prisma.task.findMany({ where: { completed: false }, include: { prospect: true }, orderBy: { dueDate: "asc" }, take: 8 }),
    prisma.note.findMany({ include: { prospect: true }, orderBy: { createdAt: "desc" }, take: 6 }),
    prisma.outreach.findMany({ include: { prospect: true }, orderBy: { date: "desc" }, take: 6 })
  ]);

  const count = (status: string) => prospects.filter((p) => p.status === status).length;
  const recent = prospects.slice(0, 5);
  const top = [...prospects].sort((a, b) => b.opportunityScore - a.opportunityScore).slice(0, 5);

  const withAction = prospects.filter((p) => p.nextAction);
  const overdue = withAction.filter((p) => bucketForDate(p.nextActionDate) === "overdue").length;
  const dueToday = withAction.filter((p) => bucketForDate(p.nextActionDate) === "today").length;

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Daily command center for local business prospecting."
        action={<Link className="btn btn-primary" href="/discovery">Find Businesses</Link>}
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Prospects" value={prospects.length} />
        <StatCard label="New Prospects" value={count("RESEARCHING") + count("NOT_CONTACTED")} />
        <StatCard label="Need Follow Up" value={count("FOLLOW_UP_NEEDED")} tone="warn" />
        <StatCard label="Contacted" value={count("CALLED") + count("EMAILED") + count("TEXTED") + count("DM_SENT")} />
        <StatCard label="Discovery Scheduled" value={count("DISCOVERY_SCHEDULED")} />
        <StatCard label="Proposal Sent" value={count("PROPOSAL_SENT")} />
        <StatCard label="Won" value={count("WON")} tone="good" />
        <StatCard label="Lost" value={count("LOST")} />
      </div>

      <Link
        href="/follow-ups"
        className="panel mt-4 flex flex-wrap items-center justify-between gap-3 p-4 transition hover:border-zinc-500"
      >
        <div>
          <div className="font-semibold">Follow-Ups</div>
          <div className="text-sm text-muted">Next actions owed across your pipeline</div>
        </div>
        <div className="flex items-center gap-6 text-sm">
          <span className={overdue ? "text-red-300" : "text-muted"}>{overdue} overdue</span>
          <span className={dueToday ? "text-amber-300" : "text-muted"}>{dueToday} due today</span>
          <span className="text-muted">{withAction.length} total</span>
        </div>
      </Link>

      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <section className="panel p-4">
          <h2 className="mb-3 font-semibold">Recent Activity</h2>
          <div className="space-y-3">
            {outreach.map((item) => (
              <Link key={item.id} href={`/prospects/${item.prospectId}`} className="block rounded-md border border-line p-3 hover:border-zinc-500">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span>{item.prospect?.businessName}</span>
                  <span className="text-xs text-muted">{item.method.replace("_", " ")}</span>
                </div>
                <p className="mt-1 text-sm text-muted">{item.result}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="panel p-4">
          <h2 className="mb-3 font-semibold">Upcoming Tasks</h2>
          <div className="space-y-3">
            {tasks.map((task) => (
              <Link key={task.id} href={task.prospectId ? `/prospects/${task.prospectId}` : "/tasks"} className="block rounded-md border border-line p-3 hover:border-zinc-500">
                <div className="text-sm">{task.title}</div>
                <div className="mt-1 text-xs text-muted">
                  {task.prospect?.businessName ?? "General"} · {task.dueDate ? task.dueDate.toLocaleDateString() : "No due date"}
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="panel p-4">
          <h2 className="mb-3 font-semibold">Recent Notes</h2>
          <div className="space-y-3">
            {notes.map((note) => (
              <Link key={note.id} href={`/prospects/${note.prospectId}`} className="block rounded-md border border-line p-3 hover:border-zinc-500">
                <div className="text-sm">{note.prospect.businessName}</div>
                <p className="mt-1 line-clamp-2 text-sm text-muted">{note.content}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="panel p-4">
          <h2 className="mb-3 font-semibold">Top Opportunity Prospects</h2>
          <div className="space-y-3">
            {top.map((prospect) => (
              <Link key={prospect.id} href={`/prospects/${prospect.id}`} className="flex items-center justify-between gap-4 rounded-md border border-line p-3 hover:border-zinc-500">
                <div>
                  <div className="text-sm font-medium">{prospect.businessName}</div>
                  <div className="mt-1 text-xs text-muted">{prospect.town} · {prospect.niche} · {getStatusLabel(prospect.status)}</div>
                </div>
                <Score value={prospect.opportunityScore} />
              </Link>
            ))}
          </div>
        </section>
      </div>

      <section className="panel mt-6 p-4">
        <h2 className="mb-3 font-semibold">Recently Updated Prospects</h2>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          {recent.map((prospect) => (
            <Link key={prospect.id} href={`/prospects/${prospect.id}`} className="rounded-md border border-line p-3 hover:border-zinc-500">
              <div className="text-sm font-medium">{prospect.businessName}</div>
              <div className="mt-1 text-xs text-muted">{prospect.town} · {prospect.niche}</div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
