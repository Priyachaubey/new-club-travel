import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { uploadMedia } from "@/lib/media";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await req.formData();
  const country = form.get("country") as string | null;
  const passportNumber = form.get("passportNumber") as string | null;
  const passportExpiry = form.get("passportExpiry") as string | null;
  const passportFile = form.get("passportFile") as File | null;
  const photoFile = form.get("photoFile") as File | null;

  if (!country) return NextResponse.json({ error: "Country is required" }, { status: 400 });

  const rule = await prisma.visaCountryRule.findUnique({ where: { country } });

  const document = await prisma.visaDocument.create({
    data: {
      userId: session.user.id,
      country,
      status: "Submitted",
      passportNumber: passportNumber || undefined,
      passportExpiry: passportExpiry ? new Date(passportExpiry) : undefined,
      ruleId: rule?.id,
      logs: { create: { status: "Submitted", actor: "user", note: "Application submitted by traveler." } },
    },
  });

  const uploads: { type: string; file: File | null }[] = [
    { type: "PASSPORT", file: passportFile },
    { type: "PHOTO", file: photoFile },
  ];

  for (const u of uploads) {
    if (!u.file || u.file.size === 0) continue;
    try {
      const buffer = Buffer.from(await u.file.arrayBuffer());
      const result = await uploadMedia(buffer, u.file.name, u.file.type);
      await prisma.visaFile.create({
        data: { documentId: document.id, type: u.type, url: result.url, provider: result.provider },
      });
    } catch (err) {
      console.error(`[visa] Upload failed for ${u.type}:`, err);
      // Non-fatal — application still exists; the traveler can add the file later.
    }
  }

  await prisma.notification.create({
    data: {
      userId: session.user.id,
      title: "Visa Application Submitted",
      message: `Your ${country} visa application has been received and is now in review.`,
    },
  });

  return NextResponse.json({ document }, { status: 201 });
}
