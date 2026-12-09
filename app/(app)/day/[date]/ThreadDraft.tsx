"use client";

import { useState } from "react";

// The day's thread as drafts with copy buttons. Nothing is posted from here.
export function ThreadDraft({ posts }: { posts: string[] }) {
  const [copied, setCopied] = useState<number | null>(null);
  const copy = async (text: string, i: number) => {
    await navigator.clipboard.writeText(text);
    setCopied(i);
    setTimeout(() => setCopied((c) => (c === i ? null : c)), 1600);
  };
  return (
    <div className="max-w-3xl">
      <ol className="space-y-4">
        {posts.map((p, i) => (
          <li key={i} className="relative rounded-2xl bg-white/[0.03] p-5 ring-1 ring-white/[0.06]">
            <p className="mb-2 font-mono text-xs text-mist/60">
              {i + 1}/{posts.length}
            </p>
            <p className="whitespace-pre-line pr-16 leading-relaxed text-cream/90">{p}</p>
            <button
              type="button"
              onClick={() => copy(p, i)}
              className="absolute right-4 top-4 rounded-full px-3 py-1 text-xs text-mist ring-1 ring-white/15 transition hover:text-cream hover:ring-ghost/40"
            >
              {copied === i ? "Copied" : "Copy"}
            </button>
          </li>
        ))}
      </ol>
      <button
        type="button"
        onClick={() => copy(posts.join("\n\n"), -1)}
        className="mt-6 rounded-full px-5 py-2 text-sm font-medium text-cream ring-1 ring-ghost/40 transition hover:bg-ghost/10"
      >
        {copied === -1 ? "Copied the whole thread" : "Copy the whole thread"}
      </button>
    </div>
  );
}
