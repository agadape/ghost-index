import { Reveal } from "@/components/app/motion";
import { Heading } from "@/components/landing/Heading";
import { PreregRecord } from "@/components/PreregRecord";
import { pct } from "@/lib/format";
import { forwardTest, type FtGrade } from "@/lib/forwardtest";

const RULES = "https://github.com/agadape/ghost-index/blob/main/forward-test/PREREGISTRATION.md";
const ERRATA = "https://github.com/agadape/ghost-index/blob/main/forward-test/ERRATA.md";
const FOLDER = "https://github.com/agadape/ghost-index/tree/main/forward-test";

const PREDICTIONS = [
  { id: "H1", claim: "The volume does not last", rule: "median pool keeps under 10% of its 24 h volume" },
  { id: "H2", claim: "The pools do not stay in the index", rule: "at most 7 of the 75 still listed on 13 Dec" },
  { id: "H3", claim: "The price does not hold", rule: "median token keeps under half its price" },
];

function shown(id: string, g: FtGrade) {
  const t = g.tested;
  if (id === "H1") return t.medianV === null ? "no data" : `median kept ${pct(t.medianV, 1)} of its volume`;
  if (id === "H2") return `${t.listed} of ${t.n} still listed`;
  return t.medianP === null ? "no prices" : `median kept ${pct(t.medianP, 1)} of its price (${t.withPrice} priced)`;
}

// The pre-registered forward test: rules fixed and recorded on Solana on 10 Dec, graded at 48 h and 72 h.
export function ForwardTest() {
  const { record, grades } = forwardTest();
  const latest = grades.at(-1);

  return (
    <section className="max-w-4xl">
      <Heading parts={["Written down ", ["before the result.", "text-ghost"]]} className="max-w-4xl text-4xl leading-[1.05] sm:text-6xl" />
      <Reveal className="mt-8 max-w-2xl space-y-4 text-lg leading-relaxed text-mist">
        <p>
          The tests further down look at one day. This one looks forward. On 10 Dec, three predictions about the 75 pools the index marked circular that day were
          written into a file, and the file&apos;s fingerprint was recorded on Solana before anything that happened afterwards was fetched.
        </p>
        <p>
          The hourly job grades them at 48 hours (12 Dec, 11:12 UTC) and at 72 hours (13 Dec, 11:12 UTC, final). The result appears here whatever it
          shows.
        </p>
      </Reveal>

      <ul className="mt-10 space-y-5">
        {PREDICTIONS.map((p) => {
          const h = latest?.hypotheses.find((x) => x.id === p.id);
          const status = !latest || !h ? "Waiting" : latest.final ? (h.held ? "Held" : "Did not hold") : h.held ? "On track at 48 h" : "Not on track at 48 h";
          const tone = !h ? "text-mist ring-white/15" : h.held ? "text-real ring-real/30" : "text-ghost ring-ghost/30";
          return (
            <li key={p.id} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline sm:gap-6">
              <div>
                <p className="text-cream">
                  <span className="font-mono text-xs text-mist/60">{p.id}</span> {p.claim}
                </p>
                <p className="text-sm text-mist">
                  {p.rule}
                  {latest && <span className="text-cream/80"> · {shown(p.id, latest)}</span>}
                </p>
              </div>
              <span className={`w-fit rounded-full px-3 py-1 text-xs ring-1 ${tone}`}>{status}</span>
            </li>
          );
        })}
      </ul>

      {latest && (
        <p className="mt-6 max-w-2xl text-sm text-mist">
          {latest.final ? "Final grade" : "Interim grade"}, taken {new Date(latest.gradedAt).toUTCString().replace(" GMT", " UTC")} with{" "}
          {latest.apiCalls} CoinGecko calls. Not tested, for context: the {latest.context.n} pools the index did not mark circular kept a median{" "}
          {latest.context.medianV === null ? "n/a" : pct(latest.context.medianV, 1)} of their volume. New tokens often fade even when their trading is real,
          so a held prediction fits the index&apos;s reading without proving the cause.
        </p>
      )}

      <div className="mt-8 space-y-4">
        <p className="text-sm text-mist">
          <a className="underline decoration-white/20 underline-offset-4 hover:text-cream" href={RULES} target="_blank" rel="noreferrer">
            The rules, as written
          </a>{" "}
          ·{" "}
          <a className="underline decoration-white/20 underline-offset-4 hover:text-cream" href={FOLDER} target="_blank" rel="noreferrer">
            every grade, pool by pool
          </a>
        </p>
        <p className="max-w-2xl text-xs text-mist/60">
          One correction, kept outside the recorded file: it says it was written about 13:00 UTC, but it was recorded at 11:57 UTC, the time Solana shows.
          t0 was 11:12 UTC, and no data about the cohort after t0 was fetched before the record (
          <a className="underline decoration-white/20 underline-offset-4 hover:text-cream" href={ERRATA} target="_blank" rel="noreferrer">
            errata
          </a>
          ).
        </p>
        {record ? <PreregRecord record={record} /> : <p className="text-sm text-mist">Being recorded on Solana.</p>}
      </div>
    </section>
  );
}
