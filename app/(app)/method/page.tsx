import { readFileSync } from "node:fs";
import path from "node:path";

export const metadata = { title: "Method · Ghost Index" };

// Read once at module scope: the method document does not change between requests.
const method = readFileSync(path.join(process.cwd(), "docs", "METHOD.md"), "utf8");

export default function MethodPage() {
  return (
    <article className="prose-invert max-w-3xl space-y-3">
      {method.split(/\n{2,}/).map((block, i) => (
        <Block key={i} text={block} />
      ))}
    </article>
  );
}

function Block({ text }: { text: string }) {
  if (text.startsWith("# ")) return <h1 className="text-3xl font-semibold text-zinc-50">{text.slice(2)}</h1>;
  if (text.startsWith("## ")) return <h2 className="pt-4 text-lg font-semibold text-zinc-100">{text.slice(3)}</h2>;
  if (text.startsWith("|")) {
    const rows = text.split("\n").filter((r) => !/^\|\s*-/.test(r)).map((r) => r.split("|").slice(1, -1).map((c) => c.trim()));
    return (
      <table className="w-full text-sm">
        <tbody className="divide-y divide-white/10">
          {rows.map((r, i) => (
            <tr key={i} className={i === 0 ? "text-xs uppercase tracking-wide text-zinc-400" : "text-zinc-300"}>
              {r.map((c, j) => (
                <td key={j} className="py-1.5 pr-4 align-top">
                  {c.replaceAll("`", "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    );
  }
  if (text.startsWith("- ")) {
    return (
      <ul className="list-disc space-y-1 pl-5 text-zinc-300">
        {text.split("\n").map((l, i) => (
          <li key={i}>{l.replace(/^- /, "").replaceAll("`", "")}</li>
        ))}
      </ul>
    );
  }
  return <p className="text-zinc-300">{text.replaceAll("`", "")}</p>;
}
