"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, Send } from "lucide-react";

type Comment = { id: string; content: string; authorName: string; createdAt: string };

export default function CommentSection({
  postId,
  isLoggedIn,
  comments,
}: {
  postId: string;
  isLoggedIn: boolean;
  comments: Comment[];
}) {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    setLoading(true);
    await fetch(`/api/blog/${postId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    });
    setContent("");
    setLoading(false);
    router.refresh();
  };

  return (
    <div className="mt-16 pt-10 border-t border-white/10">
      <h2 className="font-display text-2xl font-bold text-white mb-6">
        Comments ({comments.length})
      </h2>

      {isLoggedIn ? (
        <form onSubmit={handleSubmit} className="mb-8">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share your thoughts..."
            rows={3}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-gold-500 resize-none mb-3"
          />
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 bg-gold-500 hover:bg-gold-400 disabled:opacity-60 text-navy-950 font-semibold rounded-full px-5 py-2.5 text-sm transition-colors"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            Post Comment
          </button>
        </form>
      ) : (
        <p className="text-white/50 text-sm mb-8">
          <Link href="/auth/login" className="text-gold-400 hover:text-gold-300">
            Sign in
          </Link>{" "}
          to join the conversation.
        </p>
      )}

      <div className="space-y-5">
        {comments.map((c) => (
          <div key={c.id} className="glass rounded-xl p-4">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-white text-sm font-medium">{c.authorName}</span>
              <span className="text-white/30 text-xs">
                {new Date(c.createdAt).toLocaleDateString()}
              </span>
            </div>
            <p className="text-white/60 text-sm">{c.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
