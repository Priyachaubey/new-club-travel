import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const bodySchema = z.object({ hotelId: z.string() });

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const hotelId = searchParams.get("hotelId");

  if (hotelId) {
    const existing = await prisma.savedProperty.findUnique({
      where: { userId_hotelId: { userId: session.user.id, hotelId } },
    });
    return NextResponse.json({ saved: !!existing });
  }

  const saved = await prisma.savedProperty.findMany({
    where: { userId: session.user.id },
    include: { hotel: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ properties: saved.map((s) => s.hotel) });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

  await prisma.savedProperty.upsert({
    where: { userId_hotelId: { userId: session.user.id, hotelId: parsed.data.hotelId } },
    update: {},
    create: { userId: session.user.id, hotelId: parsed.data.hotelId },
  });
  return NextResponse.json({ success: true });
}

export async function DELETE(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

  await prisma.savedProperty.deleteMany({
    where: { userId: session.user.id, hotelId: parsed.data.hotelId },
  });
  return NextResponse.json({ success: true });
}
