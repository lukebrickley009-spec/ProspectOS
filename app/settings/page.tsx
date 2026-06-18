import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/ui";
import { SettingsClient } from "@/components/SettingsClient";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const prospectCount = await prisma.prospect.count();
  return (
    <div>
      <PageHeader title="Settings" description="Theme, database, and local operating controls." />
      <SettingsClient prospectCount={prospectCount} />
    </div>
  );
}
