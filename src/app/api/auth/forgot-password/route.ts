import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { rateLimit, getClientIp } from "@/lib/rateLimit";

function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(req: Request) {
  const { allowed } = rateLimit(`forgot-password:${getClientIp(req)}`, { limit: 3, windowMs: 15 * 60_000 });
  if (!allowed) {
    return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
  }

  const { email } = await req.json();
  if (!email) return NextResponse.json({ error: "Email is required" }, { status: 400 });

  const user = await prisma.user.findUnique({ where: { email } });
  // Always return success to avoid leaking which emails are registered.
  if (!user) return NextResponse.json({ success: true });

  const code = generateOtp();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  await prisma.otpCode.create({
    data: { userId: user.id, code, purpose: "reset-password", expiresAt },
  });

  await sendEmail({
    to: user.email,
    subject: "Your Club Radiant password reset code",
    html: `<div style="font-family: sans-serif; background:#0d1423; color:#fff; padding:32px;"><h2 style="color:#c9a84c;">Reset Your Password</h2><p>Your verification code is:</p><p style="font-size:28px; font-weight:bold; letter-spacing:4px;">₹{code}</p><p>This code expires in 10 minutes. If you didn't request this, you can ignore this email.</p></div>`,
  }).catch(() => {});

  return NextResponse.json({ success: true });
}
