"use client";

import { useState, useRef, useEffect } from "react";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X, Send, History, Loader2, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

type Message = { role: "user" | "assistant"; content: string };
type ConversationSummary = { id: string; title: string; updatedAt: string };

export default function AIConciergeWidget() {
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Lets other pages (e.g. a property detail page's "Ask AI Concierge" button) open
  // this widget pre-filled with context, without needing a global state library.
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ message: string }>).detail;
      if (detail?.message) setInput(detail.message);
      setOpen(true);
    };
    window.addEventListener("open-ai-concierge", handler);
    return () => window.removeEventListener("open-ai-concierge", handler);
  }, []);

  if (!session?.user) return null; // concierge is a member perk

  const loadHistory = async () => {
    const res = await fetch("/api/ai/conversations");
    const json = await res.json();
    setConversations(json.conversations ?? []);
    setShowHistory(true);
  };

  const loadConversation = async (id: string) => {
    const res = await fetch(`/api/ai/conversations/${id}`);
    const json = await res.json();
    setMessages(json.conversation.messages.map((m: Message) => ({ role: m.role, content: m.content })));
    setConversationId(id);
    setShowHistory(false);
  };

  const startNew = () => {
    setMessages([]);
    setConversationId(null);
    setShowHistory(false);
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setMessages((prev) => [...prev, { role: "assistant", content: "" }]);
    setLoading(true);

    const res = await fetch("/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId, message: userMessage }),
    });

    const newConvId = res.headers.get("X-Conversation-Id");
    if (newConvId) setConversationId(newConvId);

    const reader = res.body?.getReader();
    const decoder = new TextDecoder();
    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        setMessages((prev) => {
          const next = [...prev];
          next[next.length - 1] = {
            role: "assistant",
            content: next[next.length - 1].content + chunk,
          };
          return next;
        });
      }
    }
    setLoading(false);
  };

  return (
    <>
      <motion.button
        onClick={() => setOpen((o) => !o)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-gold-500 hover:bg-gold-400 flex items-center justify-center shadow-[0_0_30px_rgba(201,168,76,0.4)]"
      >
        {open ? <X className="w-5 h-5 text-navy-950" /> : <Sparkles className="w-5 h-5 text-navy-950" />}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-24 right-6 z-40 w-[calc(100vw-3rem)] sm:w-96 h-[520px] glass rounded-2xl flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-gold-400" />
                <p className="text-white font-display font-semibold text-sm">AI Concierge</p>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={startNew} className="p-1.5 text-white/50 hover:text-white">
                  <Plus className="w-4 h-4" />
                </button>
                <button onClick={loadHistory} className="p-1.5 text-white/50 hover:text-white">
                  <History className="w-4 h-4" />
                </button>
              </div>
            </div>

            {showHistory ? (
              <div className="flex-1 overflow-y-auto p-3">
                {conversations.length === 0 ? (
                  <p className="text-white/40 text-xs text-center mt-8">No past conversations yet.</p>
                ) : (
                  conversations.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => loadConversation(c.id)}
                      className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-white/5 text-white/70 text-xs truncate"
                    >
                      {c.title}
                    </button>
                  ))
                )}
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 && (
                  <p className="text-white/40 text-xs text-center mt-8">
                    Ask about destinations, budgets, or visa requirements — I&apos;m here to help
                    plan your next journey.
                  </p>
                )}
                {messages.map((m, i) => (
                  <div
                    key={i}
                    className={cn(
                      "max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm",
                      m.role === "user"
                        ? "ml-auto bg-gold-500 text-navy-950"
                        : "bg-white/5 text-white/80"
                    )}
                  >
                    {m.content || (loading && i === messages.length - 1 ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      ""
                    ))}
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>
            )}

            <div className="p-3 border-t border-white/10 flex items-center gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                placeholder="Ask the concierge..."
                className="flex-1 bg-white/5 border border-white/10 rounded-full px-4 py-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-gold-500"
              />
              <button
                onClick={sendMessage}
                disabled={loading}
                className="w-9 h-9 rounded-full bg-gold-500 hover:bg-gold-400 disabled:opacity-50 flex items-center justify-center shrink-0"
              >
                <Send className="w-4 h-4 text-navy-950" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
