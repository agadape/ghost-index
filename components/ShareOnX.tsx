// Opens a prefilled post on X; the visitor decides whether to send it.
export function ShareOnX({ text, path }: { text: string; path: string }) {
  const url = `https://ghost-index-three.vercel.app${path}`;
  const href = `https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-2 rounded-md bg-zinc-100 px-3 py-1.5 text-sm font-medium text-zinc-900 hover:bg-white"
    >
      Share on X
    </a>
  );
}
