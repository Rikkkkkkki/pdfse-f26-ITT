import {
  ApiError,
  FinishReason,
  GoogleGenAI,
  HarmBlockThreshold,
  HarmCategory,
  ThinkingLevel,
} from "@google/genai";
import { neon } from "@neondatabase/serverless";
import { z } from "zod/v4";
import {
  PlanSchema,
  SYSTEM_PROMPT,
  echoesPersonalData,
  isUsablePlan,
} from "@/lib/plan";
import {
  MAX_PROJECT_CHARS,
  type PlanFailReason,
  type PlanResponse,
} from "@/lib/plan-shared";

// Turns a learner's typed project into one stack and three Day 1 steps.
// The text is sent to the Gemini API for this one request and never stored or
// logged by us. Safety layers are listed in 03-build/evals/prompt-v0.md.

// Layer: fallback chain. When a model is overloaded (503), out of free-tier
// quota (429) or hangs past its deadline (504/408), the next one is tried,
// within one overall time budget.
const MODELS = ["gemini-3.8-flash", "gemini-3.7-flash", "gemini-3.5-flash-lite"];
const ATTEMPT_TIMEOUT_MS = 6_000;
const TOTAL_BUDGET_MS = 16_000;
const RETRYABLE = new Set([408, 429, 503, 504]);

// Layer: skip window. A model that just failed is skipped for 60 s, so a dead
// or out-of-quota model does not cost every request a timeout. Per instance.
const SKIP_MS = 60_000;
const cooldownUntil = new Map<string, number>();

// Layer: kill switch. Set PLAN_ENABLED=false in Vercel to turn the feature off.
const enabled = () => process.env.PLAN_ENABLED !== "false";

// Layer: global daily cap on model calls, counted in Neon (no personal data,
// one row per day). Falls back to a per-instance count if Neon is not set.
const DAILY_CAP = Number(process.env.PLAN_DAILY_CAP ?? 200);
let memDay = "";
let memCount = 0;

async function overDailyCap(): Promise<boolean> {
  const day = new Date().toISOString().slice(0, 10);
  const url = process.env.DATABASE_URL;
  if (url) {
    try {
      const sql = neon(url);
      await sql`CREATE TABLE IF NOT EXISTS plan_usage (day DATE PRIMARY KEY, n INTEGER NOT NULL)`;
      const rows = await sql`INSERT INTO plan_usage (day, n) VALUES (${day}, 1)
        ON CONFLICT (day) DO UPDATE SET n = plan_usage.n + 1 RETURNING n`;
      return Number(rows[0]?.n) > DAILY_CAP;
    } catch (err) {
      console.error("[plan] daily cap check failed, using memory count", err);
    }
  }
  if (memDay !== day) {
    memDay = day;
    memCount = 0;
  }
  memCount += 1;
  return memCount > DAILY_CAP;
}

// Layer: burst limit per IP. Each serverless instance keeps its own counts.
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = Number(process.env.PLAN_BURST_PER_MIN ?? 5);
const hits = new Map<string, number[]>();

function burstLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

// Layer: only our own page may call this from a browser.
function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function fail(reason: PlanFailReason, status: number) {
  const body: PlanResponse = { ok: false, reason };
  return Response.json(body, { status });
}

// Layer: Google's own content filters, on top of our prompt rules.
const SAFETY_SETTINGS = [
  HarmCategory.HARM_CATEGORY_HARASSMENT,
  HarmCategory.HARM_CATEGORY_HATE_SPEECH,
  HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
  HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
].map((category) => ({
  category,
  threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
}));

// Plain JSON Schema for Gemini; the draft marker is dropped as it is not needed.
const { $schema: _draft, ...RESPONSE_JSON_SCHEMA } = z.toJSONSchema(PlanSchema);
void _draft;

let ai: GoogleGenAI | null = null;

export async function POST(request: Request) {
  if (!enabled()) return fail("disabled", 503);
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return fail("not_configured", 503);
  if (!sameOrigin(request)) return fail("forbidden", 403);

  let project: unknown;
  try {
    project = (await request.json())?.project;
  } catch {
    return fail("empty", 400);
  }
  if (typeof project !== "string" || project.trim().length === 0) {
    return fail("empty", 400);
  }
  const text = project.trim();
  if (text.length > MAX_PROJECT_CHARS) return fail("too_long", 413);

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (burstLimited(ip)) return fail("rate_limited", 429);
  if (await overDailyCap()) return fail("daily_cap", 429);

  ai ??= new GoogleGenAI({
    apiKey,
    // Google rejects server deadlines under 10 s; we cut each try at 6 s ourselves.
    httpOptions: { timeout: 10_000 },
  });
  const client = ai;
  const started = Date.now();

  const attempt = (model: string) =>
    client.models.generateContent({
      model,
      contents: `<project>\n${text}\n</project>`,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseJsonSchema: RESPONSE_JSON_SCHEMA,
        safetySettings: SAFETY_SETTINGS,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        maxOutputTokens: 2000,
        abortSignal: AbortSignal.timeout(ATTEMPT_TIMEOUT_MS),
      },
    });

  try {
    let response: Awaited<ReturnType<typeof attempt>> | null = null;
    const ready = MODELS.filter((m) => (cooldownUntil.get(m) ?? 0) <= Date.now());
    const chain = ready.length > 0 ? ready : MODELS;
    let model = chain[0];
    for (let i = 0; i < chain.length; i++) {
      model = chain[i];
      try {
        response = await attempt(model);
        break;
      } catch (err) {
        const status =
          err instanceof ApiError
            ? err.status
            : err instanceof Error && /abort|timeout/i.test(err.name + err.message)
              ? 408
              : 0;
        const timeLeft = TOTAL_BUDGET_MS - (Date.now() - started);
        if (RETRYABLE.has(status)) cooldownUntil.set(model, Date.now() + SKIP_MS);
        if (!RETRYABLE.has(status) || i === chain.length - 1 || timeLeft < 2_000) {
          throw err;
        }
        console.warn(`[plan] ${model} unavailable (${status}), skipped for 60 s, trying next`);
      }
    }
    if (!response) return fail("provider_error", 502);

    if (response.promptFeedback?.blockReason) return fail("refusal", 422);
    const finish = response.candidates?.[0]?.finishReason;
    if (finish && finish !== FinishReason.STOP) {
      return fail(finish === FinishReason.MAX_TOKENS ? "bad_output" : "refusal", 422);
    }

    // Layer: never trust the model's JSON; validate it ourselves.
    let parsed: unknown;
    try {
      parsed = JSON.parse(response.text ?? "");
    } catch {
      return fail("bad_output", 502);
    }
    const result = PlanSchema.safeParse(parsed);
    if (!result.success) return fail("bad_output", 502);
    const plan = result.data;
    if (!isUsablePlan(plan)) return fail("bad_output", 502);
    if (echoesPersonalData(plan, text)) return fail("bad_output", 502);

    const body: PlanResponse = {
      ok: true,
      plan,
      latency_ms: Date.now() - started,
      model,
    };
    return Response.json(body);
  } catch (err) {
    // Never log the learner's text, only the error.
    if (err instanceof ApiError) {
      console.error("[plan] Gemini API error", err.status, err.message);
      if (err.status === 429) return fail("rate_limited", 429);
      if (err.status === 503) return fail("provider_busy", 503);
      if (err.status === 408 || err.status === 504) return fail("timeout", 504);
      return fail("provider_error", 502);
    }
    if (err instanceof Error && /abort|timeout/i.test(err.name + err.message)) {
      return fail("timeout", 504);
    }
    console.error("[plan] unexpected error", err);
    return fail("provider_error", 502);
  }
}
