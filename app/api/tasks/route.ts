import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const task = await prisma.task.create({
    data: {
      title: body.title,
      prospectId: body.prospectId || null,
      dueDate: body.dueDate ? new Date(body.dueDate) : null,
      notes: body.notes || null
    }
  });
  if (body.prospectId) {
    await prisma.timelineEvent.create({
      data: { prospectId: body.prospectId, type: "task", title: "Task created", body: body.title }
    });
  }
  return NextResponse.json(task, { status: 201 });
}
