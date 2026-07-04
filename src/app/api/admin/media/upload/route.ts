import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { uploadMedia } from "@/lib/media";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const form = await req.formData();
  const file = form.get("file") as File | null;
  const folder = (form.get("folder") as string | null) ?? "club-radiant/gallery";
  const resourceType = (form.get("resourceType") as "image" | "video" | "auto" | null) ?? "auto";

  if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });

  const buffer = Buffer.from(await file.arrayBuffer());
  try {
    const result = await uploadMedia(buffer, file.name, file.type, { folder, resourceType });
    return NextResponse.json({ url: result.url, publicId: result.publicId, provider: result.provider });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 400 }
    );
  }
}
