import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateOpportunityScore, generateOpportunityNotes } from "@/lib/scoring";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const audit = body.audit;
  const score = audit
    ? calculateOpportunityScore({ ...audit, reviewCount: body.reviewCount, googleRating: body.googleRating })
    : body.opportunityScore;

  const nextActionDate =
    body.nextActionDate === undefined
      ? undefined
      : body.nextActionDate
        ? new Date(body.nextActionDate)
        : null;

  const timelineEvents: { type: string; title: string; body?: string }[] = [];
  if (body.status) {
    timelineEvents.push({ type: "status", title: "Status updated", body: `Moved to ${body.status.replaceAll("_", " ").toLowerCase()}.` });
  }
  if (body.nextAction !== undefined) {
    timelineEvents.push(
      body.nextAction
        ? { type: "next_action", title: "Next action set", body: body.nextAction }
        : { type: "next_action", title: "Next action cleared" }
    );
  }

  const prospect = await prisma.prospect.update({
    where: { id },
    data: {
      businessName: body.businessName,
      niche: body.niche,
      town: body.town,
      phone: body.phone,
      email: body.email,
      website: body.website,
      address: body.address,
      googleRating: body.googleRating === "" ? null : body.googleRating,
      reviewCount: body.reviewCount === "" ? null : body.reviewCount,
      ownerName: body.ownerName,
      status: body.status,
      notes: body.notes,
      nextAction: body.nextAction === undefined ? undefined : body.nextAction || null,
      nextActionDate,
      opportunityScore: score,
      audit: audit
        ? {
            upsert: {
              create: { ...audit, opportunityNotes: audit.opportunityNotes || generateOpportunityNotes({ ...audit, reviewCount: body.reviewCount, googleRating: body.googleRating }) },
              update: { ...audit, opportunityNotes: audit.opportunityNotes || generateOpportunityNotes({ ...audit, reviewCount: body.reviewCount, googleRating: body.googleRating }) }
            }
          }
        : undefined,
      timeline: timelineEvents.length ? { create: timelineEvents } : undefined
    },
    include: { audit: true }
  });
  return NextResponse.json(prospect);
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.prospect.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
