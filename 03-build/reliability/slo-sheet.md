# SLO sheet

**Status:** live. The AI plan has been in production since 2 Dec 2026 (`GEMINI_API_KEY` set in Vercel), and the measuring events below fire from the live page (`app/app/page.tsx`, `handleMakePlan`). How many real measurements exist today is under "Today, in production".

## The promise, in the learner's words

> "I type what I want to build, and a few seconds later I have one stack to use and three things to do tonight."

From interviews 01 and 05: the pain is weeks of deciding. A plan that takes a minute to appear, or does not appear, puts the learner back in the same wait.

## What measures it

| Part | Value |
|---|---|
| Start | `plan_requested` fires when the learner submits their project text |
| Good finish | `plan_shown` fires when the plan is on screen; property `latency_ms` = time from request to shown |
| Bad finish | `plan_failed` fires when the model call errors, times out, or its answer fails parsing (the learner then sees the fixed stack list); property `reason` (`timeout`, `bad_json`, `provider_error`) |
| Where it is read | PostHog Trends on those events, plus the Neon `commitments` table for what was locked |

All three are in `app/app/page.tsx`. `plan_shown` also fires when the answer is `none` (the learner got an honest "this does not fit"), which counts as a good finish. `plan_failed` reasons in the code: `timeout`, `provider_error`, `refusal` (blocked by Gemini's filters), `bad_output`, `rate_limited`, `daily_cap`, `disabled`, `forbidden`, `not_configured`, `too_long`, `empty`, `network`. Target 1 counts only failures we own or the provider causes (`timeout`, `provider_error`, `bad_output`, `network`); `refusal`, the limits and the kill switch are reported next to it, not inside it. All three are in `03-build/analytics/event-schema.md`, marked Live = yes.

## The targets

| # | Target | Window | How it is computed |
|---|---|---|---|
| 1 | At least 95% of requests end in `plan_shown`, not `plan_failed` | Rolling 7 days | `plan_shown` ÷ (`plan_shown` + `plan_failed`) |
| 2 | 90% of `plan_shown` events have `latency_ms` under 8000 | Rolling 7 days | 90th percentile of `latency_ms` in a PostHog Trends insight |

With fewer than 20 requests in a window the target is reported as "too few to say", not as met.

**Error budget:** target 1 allows 1 failed plan in every 20 requests (5%); target 2 allows 2 slow plans in every 20 shown (10%).

## When we miss it

- A learner who hits `plan_failed` still gets the fixed stack list, so the product stays usable; the miss costs the AI feature's value, not the core journey.
- Two windows in a row under target 1: stop adding features and read the failing `reason` values first. TTC (Build lead) reads the targets each Monday and makes that call.
- The provider's own uptime is outside our control. We measure what the learner experienced, not what the provider promises.

## The biggest known risk to target 1: free-tier quota

On 2026-12-01 three local test runs (about 60 plan calls) used up the day's free quota on `gemini-3.8-flash` and `gemini-3.7-flash`; from then on every plan came from `gemini-3.5-flash-lite`, the last model in the chain. Its quota is the last line before `plan_failed`. A busy launch day could hit it. Watch `plan_shown.model` (which model answered) next to the targets; if most answers come from Flash-Lite, or `plan_failed` with `rate_limited` appears, quota is the cause.

## Today, in production

**Real measurements: 0.** PostHog (SQL on `plan_requested`, `plan_shown`, `plan_failed`, localhost excluded, read 13 Dec 2026 by TTC) holds 14 plan events, and all of them come from one browser in 9 minutes on 2 Dec (21:57 to 22:06 Tbilisi time): TTC's own check while setting the key in Vercel. That browser ID predates every field-week learner's. No learner has asked for a plan since; the last lock of any kind was 26 Nov (`03-build/experiments/experiment-1.md`).

What the team check showed, not counted against the targets: 8 requests, 6 plans shown, 2 `plan_failed` with `not_configured` (sent before the new key had deployed), and the slowest plan at 10.5 seconds, over target 2's 8 seconds. One slow plan in 6 is no verdict, but it is the first production number, and it points at the same cause as the local runs (below): quota on the better models.

**Enough to claim the targets?** No. Both targets need at least 20 requests in a window and we have 0 real ones, so both read "too few to say". The first real numbers come with the next learners we send the link to (Lab 10's five named people).

## Measured so far (local eval, 2026-12-01, not production)

Eval run 02: 13 of 20 plans (65%) came back in under 8 seconds, against target 2 (90%); run 03: 20 of 20. Cause: when the two better models were out of quota or hanging, each hang cost about 6 seconds before the last model answered; the slowest plan took 16.6 seconds. Cases that went straight to the answering model took about 3 seconds. Fix applied: a model that fails is skipped for 60 seconds. Eval run 03 afterward: 20 of 20 plans under 8 seconds, slowest 4.4 s, median 2.7 s (`results/run-03.md`). This is a local run on the free tier, not production traffic, and it does not count against the targets; it shows where they will break first.

## Why these numbers, and what is a guess

- 8 seconds is a guess: a typed request on a phone starts to feel broken after roughly that long. It is a first number to be changed once real latencies exist, with the old value kept in this file.
- 95% is a guess for a prototype on a free tier. Real latencies and error rates from the first week of use replace both numbers.

## Not promised

Plan quality. That is judged by the eval set (`03-build/evals/eval-set.md`), not by an uptime number.
