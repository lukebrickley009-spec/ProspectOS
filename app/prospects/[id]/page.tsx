import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/ui";
import { ProspectDetailClient } from "@/components/ProspectDetailClient";

export const dynamic = "force-dynamic";

export default async function ProspectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const prospect = await prisma.prospect.findUnique({
    where: { id },
    include: {
      audit: true,
      notesList: { orderBy: { createdAt: "desc" } },
      outreach: { orderBy: { date: "desc" } },
      tasks: { orderBy: { dueDate: "asc" } },
      timeline: { orderBy: { createdAt: "desc" } }
    }
  });

  if (!prospect) notFound();

  return (
    <div>
      <PageHeader title={prospect.businessName} description={`${prospect.town} · ${prospect.niche}`} />
      <ProspectDetailClient prospect={prospect} />
    </div>
  );
}
