import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const outreach = await prisma.outreach.create({
    data: {
      prospectId: body.prospectId,
      method: body.method,
      result: body.result,
      notes: body.notes || null,
      date: body.date ? new Date(body.date) : new Date()
    }
  });
  await prisma.timelineEvent.create({
    data: { prospectId: body.prospectId, type: "outreach", title: `${body.method} logged`, body: body.result }
  });
  return NextResponse.json(outreach, { status: 201 });
}
