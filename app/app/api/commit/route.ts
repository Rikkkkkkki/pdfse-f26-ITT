import { neon } from "@neondatabase/serverless";
import { STACKS } from "@/lib/stacks";

// Records a stack commitment so PostHog counts can be reconciled against SQL.
// Stores no free text: the typed project idea is NOT saved here (has_idea only).

let ready: Promise<unknown> | null = null;

function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  return neon(url);
}

export async function POST(request: Request) {
  const sql = getSql();
  if (!sql) {
    return Response.json({ error: "database not configured" }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid json" }, { status: 400 });
  }

  const event = body.event;
  const stackId = body.stack_id;
  if (
    (event !== "user_commits_stack" && event !== "stack_recommitted") ||
    typeof stackId !== "string" ||
    !(stackId in STACKS)
  ) {
    return Response.json({ error: "invalid payload" }, { status: 400 });
  }
  const stackName = STACKS[stackId as keyof typeof STACKS].name;
  const hasIdea = body.has_idea === true;
  const distinctId =
    typeof body.distinct_id === "string" ? body.distinct_id.slice(0, 200) : null;

  try {
    ready ??= sql`CREATE TABLE IF NOT EXISTS commitments (
      id BIGSERIAL PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      event TEXT NOT NULL CHECK (event IN ('user_commits_stack', 'stack_recommitted')),
      stack_id TEXT NOT NULL,
      stack_name TEXT NOT NULL,
      has_idea BOOLEAN NOT NULL DEFAULT false,
      distinct_id TEXT
    )`;
    await ready;
    await sql`INSERT INTO commitments (event, stack_id, stack_name, has_idea, distinct_id)
      VALUES (${event}, ${stackId}, ${stackName}, ${hasIdea}, ${distinctId})`;
  } catch (err) {
    ready = null;
    console.error("[commit] insert failed:", err);
    return Response.json({ error: "insert failed" }, { status: 500 });
  }

  return Response.json({ ok: true });
}
