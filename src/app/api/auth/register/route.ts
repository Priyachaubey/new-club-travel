import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { rateLimit, getClientIp } from "@/lib/rateLimit";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().min(7).optional(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function POST(req: Request) {
  const { allowed } = rateLimit(`register:${getClientIp(req)}`, { limit: 5, windowMs: 15 * 60_000 });
  if (!allowed) {
    return NextResponse.json({ error: "Too many attempts. Please try again in a few minutes." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const { name, email, phone, password } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: { name, email, phone, passwordHash },
      select: { id: true, name: true, email: true },
    });

    // Seed welcome notification + starter reward points
    await prisma.notification.create({
      data: {
        userId: user.id,
        title: "Welcome to Club Radiant",
        message: "Your account has been created. Start planning your next luxury journey.",
      },
    });
    await prisma.rewardPoint.create({
      data: { userId: user.id, points: 500, reason: "Welcome bonus" },
    });

    // Email verification OTP (best-effort — welcome email still "sends" via console log
    // fallback if RESEND_API_KEY isn't set, so registration never fails on this).
    const verifyCode = Math.floor(100000 + Math.random() * 900000).toString();
    await prisma.otpCode.create({
      data: {
        userId: user.id,
        code: verifyCode,
        purpose: "verify-email",
        expiresAt: new Date(Date.now() + 30 * 60 * 1000),
      },
    });
    sendEmail({
      to: user.email,
      subject: "Welcome to Club Radiant — verify your email",
      html: `<div style="font-family: sans-serif; background:#0d1423; color:#fff; padding:32px;"><h2 style="color:#c9a84c;">Welcome, ${name}</h2><p>Your Club Radiant account is ready. Verify your email with this code:</p><p style="font-size:28px; font-weight:bold; letter-spacing:4px;">${verifyCode}</p><p>You've also received 500 welcome reward points.</p></div>`,
    }).catch(() => {});

    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
