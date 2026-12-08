// Opens a prefilled post on X; the visitor decides whether to send it.
export function ShareOnX({ text, path }: { text: string; path: string }) {
  const url = `https://ghost-index-three.vercel.app${path}`;
  const href = `https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="group inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-cream ring-1 ring-white/15 transition hover:bg-white/[0.06] hover:ring-white/30"
    >
      Share on X <span className="inline-block transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
    </a>
  );
}
