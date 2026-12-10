import { readFileSync } from "node:fs";
import path from "node:path";
import { Reveal } from "@/components/app/motion";
import { Heading } from "@/components/landing/Heading";

export const metadata = { title: "Method · Ghost Index" };

// Read once at module scope: the method document does not change between requests.
const method = readFileSync(path.join(process.cwd(), "docs", "METHOD.md"), "utf8");
const blocks = method.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export default function MethodPage() {
  const title = blocks.find((b) => b.startsWith("# "))?.slice(2) ?? "Method";
  const sections = blocks.filter((b) => b.startsWith("## ")).map((b) => b.slice(3));
  const [lead, ...rest] = title.split(" method");

  return (
    <div>
      <Heading as="h1" parts={[`${lead} `, ["method", "text-ghost"], rest.join(" method")]} className="max-w-4xl text-5xl leading-[1.02] sm:text-7xl" />
      <div className="mt-20 grid gap-16 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <nav className="hidden lg:block">
          <ul className="sticky top-28 space-y-3 border-l border-white/[0.08] text-sm">
            {sections.map((s) => (
              <li key={s}>
                <a href={`#${slug(s)}`} className="-ml-px block border-l border-transparent pl-4 text-mist transition hover:border-ghost hover:text-cream">
                  {s}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <article className="max-w-3xl space-y-6">
          {blocks
            .filter((b) => !b.startsWith("# "))
            .map((block, i) => (
              <Block key={i} text={block} />
            ))}
        </article>
      </div>
    </div>
  );
}

// `code` spans keep their meaning as monospace instead of being stripped.
function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`)/).map((part, i) =>
        part.startsWith("`") ? (
          <code key={i} className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[0.85em] text-ghost/90">
            {part.slice(1, -1)}
          </code>
        ) : (
          part
        ),
      )}
    </>
  );
}

function Block({ text }: { text: string }) {
  if (text.startsWith("## ")) {
    const t = text.slice(3);
    return (
      <Reveal className="scroll-mt-28 pt-14 first:pt-0">
        <h2 id={slug(t)} className="font-display text-3xl font-medium tracking-[-0.03em] text-cream sm:text-4xl">
          {t}
        </h2>
      </Reveal>
    );
  }
  if (text.startsWith("### ")) {
    return <h3 className="pt-4 font-display text-xl font-medium tracking-[-0.02em] text-cream">{text.slice(4)}</h3>;
  }
  if (text.startsWith("|")) {
    const rows = text
      .split("\n")
      .filter((r) => !/^\|\s*-/.test(r))
      .map((r) => r.split("|").slice(1, -1).map((c) => c.trim()));
    return (
      <Reveal className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <table className="w-full min-w-[520px] text-sm">
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className={i === 0 ? "border-b border-white/[0.1] text-[13px] text-mist/70" : "border-b border-white/[0.05] text-cream/85"}>
                {r.map((c, j) => (
                  <td key={j} className={`py-3 pr-5 align-top ${j === 0 && i > 0 ? "font-display text-[15px] text-cream" : ""}`}>
                    <Inline text={c} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Reveal>
    );
  }
  if (text.startsWith("- ")) {
    return (
      <Reveal>
        <ul className="space-y-3 text-lg leading-relaxed text-mist">
          {text.split("\n").map((l, i) => (
            <li key={i} className="flex gap-4">
              <span className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-ghost/70 shadow-[0_0_8px_rgba(201,191,255,0.6)]" />
              <span>
                <Inline text={l.replace(/^- /, "")} />
              </span>
            </li>
          ))}
        </ul>
      </Reveal>
    );
  }
  return (
    <Reveal>
      <p className="text-lg leading-relaxed text-mist">
        <Inline text={text} />
      </p>
    </Reveal>
  );
}
