import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { calculateOpportunityScore, generateOpportunityNotes } from "@/lib/scoring";
import { ProspectStatus } from "@/lib/status";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? "";
  const status = searchParams.get("status") as ProspectStatus | null;
  const niche = searchParams.get("niche") ?? "";
  const town = searchParams.get("town") ?? "";
  const sort = searchParams.get("sort") ?? "updatedAt";

  const where: Prisma.ProspectWhereInput = {
    AND: [
      query
        ? {
            OR: [
              { businessName: { contains: query } },
              { niche: { contains: query } },
              { town: { contains: query } },
              { ownerName: { contains: query } }
            ]
          }
        : {},
      status ? { status } : {},
      niche ? { niche } : {},
      town ? { town } : {}
    ]
  };

  const prospects = await prisma.prospect.findMany({
    where,
    include: { audit: true, tasks: true },
    orderBy:
      sort === "score"
        ? { opportunityScore: "desc" }
        : sort === "name"
          ? { businessName: "asc" }
          : { updatedAt: "desc" }
  });

  return NextResponse.json(prospects);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const audit = body.audit ?? {};
  const opportunityScore = calculateOpportunityScore({ ...audit, reviewCount: body.reviewCount, googleRating: body.googleRating });

  const prospect = await prisma.prospect.create({
    data: {
      businessName: body.businessName,
      niche: body.niche,
      town: body.town,
      phone: body.phone || null,
      email: body.email || null,
      website: body.website || null,
      address: body.address || null,
      googleRating: body.googleRating ? Number(body.googleRating) : null,
      reviewCount: body.reviewCount ? Number(body.reviewCount) : null,
      ownerName: body.ownerName || null,
      status: body.status ?? "RESEARCHING",
      notes: body.notes || null,
      nextAction: body.nextAction || null,
      nextActionDate: body.nextActionDate ? new Date(body.nextActionDate) : null,
      opportunityScore,
      audit: {
        create: {
          hasWebsite: Boolean(audit.hasWebsite),
          contactForm: Boolean(audit.contactForm),
          bookingSystem: Boolean(audit.bookingSystem),
          testimonials: Boolean(audit.testimonials),
          reviewSection: Boolean(audit.reviewSection),
          chatWidget: Boolean(audit.chatWidget),
          mobileFriendly: Boolean(audit.mobileFriendly),
          opportunityNotes: audit.opportunityNotes || generateOpportunityNotes({ ...audit, reviewCount: body.reviewCount, googleRating: body.googleRating })
        }
      },
      timeline: { create: { type: "created", title: "Prospect added", body: "Created manually in ProspectOS." } }
    },
    include: { audit: true }
  });

  return NextResponse.json(prospect, { status: 201 });
}
