import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/ui";
import { ProspectsClient } from "@/components/ProspectsClient";

export const dynamic = "force-dynamic";

export default async function ProspectsPage() {
  const prospects = await prisma.prospect.findMany({ orderBy: { updatedAt: "desc" } });

  return (
    <div>
      <PageHeader
        title="Prospects"
        description="Search, filter, sort, and bulk manage local business opportunities."
        action={<Link href="/discovery" className="btn btn-primary">Add Prospect</Link>}
      />
      <ProspectsClient prospects={prospects} />
    </div>
  );
}
