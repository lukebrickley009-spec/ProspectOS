import { PageHeader } from "@/components/ui";
import { DiscoveryClient } from "@/components/DiscoveryClient";

export default function DiscoveryPage() {
  return (
    <div>
      <PageHeader title="Discovery" description="Add prospects manually or generate mock discovery lists ready for Google Places later." />
      <DiscoveryClient />
    </div>
  );
}
