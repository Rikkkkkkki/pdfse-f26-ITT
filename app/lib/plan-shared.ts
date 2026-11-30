// Client-safe types and limits for the AI plan feature.
// The prompt and schema live in lib/plan.ts (server only).
import { STACK_ORDER, type StackId } from "@/lib/stacks";

export const MAX_PROJECT_CHARS = 600;

export interface Plan {
  stack_id: StackId | "none";
  why: string;
  day1_steps: string[];
  note: string;
}

export type PlanFailReason =
  | "empty"
  | "too_long"
  | "rate_limited"
  | "not_configured"
  | "timeout"
  | "provider_error"
  | "refusal"
  | "bad_output"
  | "disabled"
  | "forbidden"
  | "daily_cap"
  | "provider_busy";

export type PlanResponse =
  | { ok: true; plan: Plan; latency_ms: number; model: string }
  | { ok: false; reason: PlanFailReason };

export function isStackId(id: string): id is StackId {
  return (STACK_ORDER as string[]).includes(id);
}
