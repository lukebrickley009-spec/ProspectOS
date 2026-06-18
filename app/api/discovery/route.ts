import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDiscoveryProvider } from "@/lib/discovery";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const provider = getDiscoveryProvider();

  let results;
  try {
    results = await provider.discover({
      town: body.town,
      niche: body.niche,
      count: Math.max(1, Math.min(50, Number(body.count ?? 10)))
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Discovery failed", provider: provider.label },
      { status: 502 }
    );
  }

  if (body.importResults) {
    const created = await Promise.all(
      results.map((item) =>
        prisma.prospect.create({
          data: {
            businessName: item.businessName,
            niche: item.niche,
            town: item.town,
            phone: item.phone,
            email: item.email,
            website: item.website,
            address: item.address,
            googleRating: item.googleRating,
            reviewCount: item.reviewCount,
            ownerName: item.ownerName,
            opportunityScore: item.opportunityScore,
            notes: item.notes,
            status: "RESEARCHING",
            audit: { create: item.audit },
            timeline: { create: { type: "import", title: "Imported from discovery", body: `${item.town} ${item.niche}` } }
          }
        })
      )
    );
    return NextResponse.json({ results, imported: created.length, provider: provider.label });
  }

  return NextResponse.json({ results, imported: 0, provider: provider.label });
}
