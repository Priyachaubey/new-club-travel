import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { name, phone } = await req.json();

  await prisma.user.update({
    where: { id: session.user.id },
    data: { name, phone },
  });

  await prisma.activityLog.create({
    data: { userId: session.user.id, action: "PROFILE_UPDATED" },
  });

  return NextResponse.json({ success: true });
}
