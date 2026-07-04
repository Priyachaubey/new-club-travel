import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({ email: z.string().email(), code: z.string().length(6) });

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }
  const { email, code } = parsed.data;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return NextResponse.json({ error: "Invalid code" }, { status: 400 });

  const otp = await prisma.otpCode.findFirst({
    where: { userId: user.id, code, purpose: "verify-email", expiresAt: { gt: new Date() } },
  });
  if (!otp) return NextResponse.json({ error: "Invalid or expired code" }, { status: 400 });

  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { emailVerified: new Date() } }),
    prisma.otpCode.delete({ where: { id: otp.id } }),
  ]);

  return NextResponse.json({ success: true });
}
