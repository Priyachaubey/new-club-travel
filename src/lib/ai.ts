/**
 * AI concierge chat abstraction. Streams a real response from Anthropic's API when
 * ANTHROPIC_API_KEY is set, falls back to OpenAI if OPENAI_API_KEY is set instead, and
 * otherwise streams back a clear "not configured" message so the chat UI still works
 * end-to-end (no crashes, no silent hang) before a key is added.
 */

export type ChatMsg = { role: "user" | "assistant"; content: string };

const SYSTEM_PROMPT = `You are the Club Radiant International AI Concierge — a warm, knowledgeable luxury travel advisor. You help travelers plan trips, recommend destinations from Club Radiant's curated packages (Maldives, Dubai, Switzerland, Japan, Bali, Europe), estimate budgets, and answer visa questions at a general level (always recommend they confirm specifics on the /visa page). Keep responses concise, warm, and concrete. Never invent specific prices — direct travelers to /packages for exact current pricing.`;

export async function streamChatResponse(messages: ChatMsg[]): Promise<ReadableStream<Uint8Array>> {
  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  if (anthropicKey) {
    return streamFromAnthropic(messages, anthropicKey);
  }
  if (openaiKey) {
    return streamFromOpenAI(messages, openaiKey);
  }
  return notConfiguredStream();
}

function notConfiguredStream(): ReadableStream<Uint8Array> {
  const message =
    "The AI Concierge isn't connected to a language model yet — add ANTHROPIC_API_KEY or OPENAI_API_KEY to your environment to activate real trip-planning conversations. In the meantime, browse /packages or use the Budget Calculator and Destination Quiz below, which work without an AI key.";
  return new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(message));
      controller.close();
    },
  });
}

async function streamFromAnthropic(messages: ChatMsg[], apiKey: string): Promise<ReadableStream<Uint8Array>> {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 600,
      system: SYSTEM_PROMPT,
      messages,
      stream: true,
    }),
  });

  if (!res.ok || !res.body) {
    console.error("[ai] Anthropic API error:", await res.text().catch(() => ""));
    return notConfiguredStream();
  }

  return transformSSE(res.body, (event) => {
    if (event.type === "content_block_delta" && event.delta?.type === "text_delta") {
      return event.delta.text as string;
    }
    return null;
  });
}

async function streamFromOpenAI(messages: ChatMsg[], apiKey: string): Promise<ReadableStream<Uint8Array>> {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      max_tokens: 600,
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
      stream: true,
    }),
  });

  if (!res.ok || !res.body) {
    console.error("[ai] OpenAI API error:", await res.text().catch(() => ""));
    return notConfiguredStream();
  }

  return transformSSE(res.body, (event) => {
    return event.choices?.[0]?.delta?.content ?? null;
  });
}

/** Parses an SSE byte stream into plain text chunks using the given event->text extractor. */
function transformSSE(
  body: ReadableStream<Uint8Array>,
  extractText: (event: any) => string | null // eslint-disable-line @typescript-eslint/no-explicit-any
): ReadableStream<Uint8Array> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";

  return new ReadableStream({
    async pull(controller) {
      const { done, value } = await reader.read();
      if (done) {
        controller.close();
        return;
      }
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) continue;
        const data = trimmed.slice(5).trim();
        if (data === "[DONE]") continue;
        try {
          const event = JSON.parse(data);
          const text = extractText(event);
          if (text) controller.enqueue(encoder.encode(text));
        } catch {
          // ignore malformed/partial SSE lines
        }
      }
    },
    cancel() {
      reader.cancel();
    },
  });
}
