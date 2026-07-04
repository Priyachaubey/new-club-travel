import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { subject, message } = await req.json();
  if (!subject || !message) {
    return NextResponse.json({ error: "Subject and message are required" }, { status: 400 });
  }

  const ticket = await prisma.supportTicket.create({
    data: {
      userId: session.user.id,
      subject,
      messages: { create: { sender: "user", message } },
    },
  });

  await prisma.activityLog.create({
    data: { userId: session.user.id, action: "SUPPORT_TICKET_CREATED", detail: subject },
  });

  return NextResponse.json({ ticket }, { status: 201 });
}
