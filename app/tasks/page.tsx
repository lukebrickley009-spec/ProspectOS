import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/ui";
import { TasksClient } from "@/components/TasksClient";

export const dynamic = "force-dynamic";

export default async function TasksPage() {
  const tasks = await prisma.task.findMany({
    include: { prospect: { select: { businessName: true } } },
    orderBy: [{ completed: "asc" }, { dueDate: "asc" }]
  });

  return (
    <div>
      <PageHeader title="Tasks" description="Follow-ups, reviews, visits, and outreach next actions." />
      <div className="overflow-x-auto">
        <TasksClient tasks={tasks} />
      </div>
    </div>
  );
}
