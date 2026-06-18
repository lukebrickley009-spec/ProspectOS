import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const note = await prisma.note.create({
    data: {
      prospectId: body.prospectId,
      content: body.content,
      tags: body.tags || null
    }
  });
  await prisma.timelineEvent.create({
    data: { prospectId: body.prospectId, type: "note", title: "Note added", body: body.content.slice(0, 160) }
  });
  return NextResponse.json(note, { status: 201 });
}
