import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { requireStaffAccess } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { postSchema } from "../route";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || !requireStaffAccess(session.user.role, "blog")) return null;
  return session;
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const parsed = postSchema.partial().safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  const { tagIds, ...body }: { tagIds?: string[]; [key: string]: unknown } = parsed.data;

  if (body.status === "PUBLISHED") {
    const existing = await prisma.blogPost.findUnique({ where: { id } });
    if (existing && !existing.publishedAt) body.publishedAt = new Date();
  }

  if (tagIds) {
    await prisma.blogPostTag.deleteMany({ where: { postId: id } });
    await prisma.blogPostTag.createMany({
      data: tagIds.map((tagId: string) => ({ postId: id, tagId })),
    });
  }

  const post = await prisma.blogPost.update({ where: { id }, data: body });
  return NextResponse.json({ post });
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  await prisma.blogPost.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
