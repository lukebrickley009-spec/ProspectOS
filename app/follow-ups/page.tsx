import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/ui";
import { FollowUpsClient, FollowUpItem } from "@/components/FollowUpsClient";

export const dynamic = "force-dynamic";

export default async function FollowUpsPage() {
  const [prospects, tasks] = await Promise.all([
    prisma.prospect.findMany({
      where: { nextAction: { not: null } },
      orderBy: { nextActionDate: "asc" },
      select: { id: true, businessName: true, status: true, nextAction: true, nextActionDate: true }
    }),
    prisma.task.findMany({
      where: { completed: false },
      include: { prospect: { select: { businessName: true } } },
      orderBy: { dueDate: "asc" }
    })
  ]);

  const items: FollowUpItem[] = [
    ...prospects.map((p) => ({
      kind: "prospect" as const,
      id: p.id,
      prospectId: p.id,
      businessName: p.businessName,
      title: p.nextAction ?? "Follow up",
      status: p.status,
      dueDate: p.nextActionDate ? p.nextActionDate.toISOString() : null
    })),
    ...tasks.map((t) => ({
      kind: "task" as const,
      id: t.id,
      prospectId: t.prospectId,
      businessName: t.prospect?.businessName ?? null,
      title: t.title,
      dueDate: t.dueDate ? t.dueDate.toISOString() : null
    }))
  ];

  return (
    <div>
      <PageHeader
        title="Follow-Ups"
        description="Everything owed a touch — overdue first, then today, then what's coming up."
      />
      <FollowUpsClient items={items} />
    </div>
  );
}
