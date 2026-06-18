import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/ui";
import { PipelineClient } from "@/components/PipelineClient";

export const dynamic = "force-dynamic";

export default async function PipelinePage() {
  const prospects = await prisma.prospect.findMany({ orderBy: { opportunityScore: "desc" } });
  return (
    <div>
      <PageHeader title="Pipeline" description="Drag prospects across outreach stages as conversations progress." />
      <PipelineClient prospects={prospects} />
    </div>
  );
}
