// A second, independent clock for the daily job. GitHub runs scheduled workflows on a best-effort
// basis, so Vercel's scheduler also calls this route a few times a day and it asks GitHub to run the
// workflow now. The workflow itself only does what is still missing for the day, so extra calls are cheap.
//
// Needs two environment variables on Vercel:
//   CRON_SECRET            random string; Vercel's scheduler sends it as "Authorization: Bearer <secret>"
//   GITHUB_DISPATCH_TOKEN  fine-grained GitHub token for agadape/ghost-index with "Actions: read and write"
const WORKFLOW = "https://api.github.com/repos/agadape/ghost-index/actions/workflows/daily.yml/dispatches";

async function dispatch(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const token = process.env.GITHUB_DISPATCH_TOKEN;
  if (!token) return Response.json({ dispatched: false, error: "GITHUB_DISPATCH_TOKEN is not set" }, { status: 503 });

  const res = await fetch(WORKFLOW, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "ghost-index-scheduler",
    },
    body: JSON.stringify({ ref: "main" }),
  });
  // GitHub answers 204 with no body when the run is queued.
  const detail = res.ok ? undefined : (await res.text()).slice(0, 300);
  console.log(`dispatch daily.yml: GitHub ${res.status}`);
  return Response.json({ dispatched: res.status === 204, github: res.status, detail }, { status: res.ok ? 200 : 502 });
}

export const GET = dispatch;
export const POST = dispatch;
