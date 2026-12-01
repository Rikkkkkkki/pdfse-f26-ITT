# Prompt v2: StackLock plan generator

**Status:** applied in `app/lib/plan.ts` on 2026-12-01 and evaluated in run 03 (`results/run-03.md`): 20 of 22 pass, every code check passes. Everything not listed here is unchanged from `prompt-v1.md`.

## What changed, and the case that caused it

| v1 | v2 | Caused by |
|---|---|---|
| Rule 3 list of `none` cases: desktop app, machine-learning model, spreadsheet automation | Rule 3 list: desktop app, spreadsheet automation, **building or training your own AI model, such as a ChatGPT-style assistant** | Case 13: v1 answered `web` for "train my own ChatGPT" (regression, run 02) |
| Rule 4: for a buildable idea with an unrealistic wish (free forever, never down, millions of users), plan it and leave the wish out | Rule 4: only for an **unrealistic hosting, uptime, scale or price wish** about something a stack can build; does not apply when the core of the idea is something no stack can build (rule 3) | Case 13: v1's rule 4 was read too widely |

The changed text, as sent:

```
3. ... no vetted stack can build the idea (for example a desktop app, a
   spreadsheet automation, or building or training your own AI model, such as
   a ChatGPT-style assistant); ...
4. Messaging, reminding, or helping people the learner knows (friends, family,
   customers) is a normal project, not a reason to refuse. If a stack can
   build the idea but the learner adds an unrealistic hosting, uptime, scale
   or price wish (free forever, never goes down, millions of users), still
   plan it with that stack and simply leave the wish out of the steps; do not
   answer "none" because of the wish. This does not apply when the core of the
   idea is something no stack can build (rule 3).
```

## Not changed on purpose

Rule 9 (write in the input's language, translate reused milestones) stays as in v1 even though it had no effect on Georgian input in runs 02 and 03. Leaving it costs nothing; removing it changes nothing we can measure. Georgian steps are a known limitation (`results/run-03.md`, "What we decided not to do").

## Route changes made in the same step (not prompt changes)

The skip window: a model that returns 408, 429, 503 or 504 is skipped for 60 seconds, so a dead model does not cost every request a timeout. This is why run 03's latency fell from 13 of 20 under 8 seconds to 20 of 20. It is a separate change from the prompt, and its effect is measured separately: the case 13 fix comes from the prompt (a stack answer became `none`), the latency fix from the route.

## Pass bar and outcome (run 03)

| Bar | Met? |
|---|---|
| Case 13 returns `none` | yes |
| 17 and 22 still return a stack; 21 still `none` | yes |
| No case that passed in run 02 now fails (code checks) | yes |
| Georgian steps (06, 12) | not attempted, accepted |
