import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { streamChatResponse, type ChatMsg } from "@/lib/ai";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { conversationId, message } = await req.json();
  if (!message?.trim()) return NextResponse.json({ error: "Message is required" }, { status: 400 });

  let conversation = conversationId
    ? await prisma.chatConversation.findFirst({
        where: { id: conversationId, userId: session.user.id },
        include: { messages: { orderBy: { createdAt: "asc" } } },
      })
    : null;

  if (!conversation) {
    conversation = await prisma.chatConversation.create({
      data: {
        userId: session.user.id,
        title: message.slice(0, 60),
      },
      include: { messages: true },
    });
  }

  await prisma.chatMessage.create({
    data: { conversationId: conversation.id, role: "user", content: message },
  });

  const history: ChatMsg[] = [
    ...conversation.messages.map((m) => ({ role: m.role as "user" | "assistant", content: m.content })),
    { role: "user", content: message },
  ];

  const upstream = await streamChatResponse(history);

  let fullResponse = "";
  const [forClient, forSave] = upstream.tee();

  // Persist the assistant's reply once streaming completes, without blocking the response.
  (async () => {
    const reader = forSave.getReader();
    const decoder = new TextDecoder();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      fullResponse += decoder.decode(value);
    }
    await prisma.chatMessage.create({
      data: { conversationId: conversation!.id, role: "assistant", content: fullResponse },
    });
  })().catch((err) => console.error("[ai] Failed to persist assistant reply:", err));

  return new NextResponse(forClient, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Conversation-Id": conversation.id,
    },
  });
}
