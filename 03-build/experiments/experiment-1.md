# Experiment 1

Written before the first day, then frozen. The commit that adds this file is the freeze: after it, only the run log and the result sections change.

**The drop this is about:** between locking a stack and coming back: 13 locked, 0 came back on a later day (readout, section 3).

**Baseline, measured before any change:** 0 of 13 people who locked a stack between 20 and 25 Nov ticked a Day 1 step on any later day. Read from the retention tile on the shared PostHog dashboard (cohort: first `user_commits_stack`; return event: `milestone_step_toggled`; day 1 to day 7).

## The bet

| Part | Ours |
|---|---|
| Hypothesis | Learners who lock a stack do not come back because nothing reaches them after they close the tab; one personal message the next day is enough to bring at least half of them back to step 2. |
| Change | For 5 days, every new person we send the link to is asked to reply "locked" when they lock. The teammate who sent the link then messages them by hand on the same channel the next day, between 18:00 and 21:00: "Yesterday you locked [stack]. Did step 1 work? Step 2 is: [step 2, copied from the page]." One message, no second reminder. No code. |
| Metric | Of the people who got the message: how many ticked a step or pasted proof on a day after their lock day. Read two ways, both recorded: (1) PostHog retention tile, same definition as the baseline, filtered to cohorts that start on the experiment's days; (2) the person's own answer to the message ("did step 1 work?"). If the two disagree, the run log says so. |
| Success threshold | At least 3 people came back, out of at least 5 who got the message. |
| Failure threshold | 0 or 1 came back, out of at least 5. |
| Decision rule | Success: build an opt-in reminder into StackLock in Sprint 3 (email or Telegram, the learner's choice). Failure: a reminder is not the problem; we sit with two learners for their first evening (in person or on a call) to see where step 1 or 2 breaks, and test what that shows. Fewer than 5 messaged: run 5 more days and claim nothing. |

**Who runs it:** TT (sends and logs every message); TTC reads PostHog each evening · **Starts:** Wed 2 Dec 2026 · **Ends:** Sun 6 Dec 2026, read on Mon 7 Dec

**What we will not change while it runs:** the page, the stack list and the three Day 1 steps. The AI plan feature (`/api/plan`) is not deployed until the experiment ends, because it changes the steps learners see; if it has to go out earlier, every lock with `used_ai_plan = true` is reported separately and does not count toward the thresholds.

**What we already suspect:** some learners may have finished all three steps on the first evening and had no reason to return; the retention tile counts them as "did not come back". The questions in readout section 5 (Giorgi-K, Sandro-K) check this before the result is read. If most of them finished on day 0, this experiment measures the wrong thing and the decision rule's failure branch does not apply; the run log records that instead of a verdict.

## Run log

One line each day it runs: what happened, any case that did not follow the plan.

- Wed 2 Dec: **Off-plan:** the AI plan feature (`/api/plan`) went live today, before the experiment ends (TTC added `GEMINI_API_KEY` and `DATABASE_URL` in Vercel). Per the rule above, every lock with `used_ai_plan = true` from today on is reported separately and does not count toward the thresholds. [TT: today's messages]
- Wed 2 Dec: **The suspicion above is confirmed for the baseline:** PostHog (20 to 26 Nov, read 2 Dec) shows 12 of the 13 who locked ticked all three Day 1 steps on a single day. As written above, this experiment then measures the wrong thing: the run records that instead of a verdict, and the decision rule's failure branch does not apply. [Team: decide whether to keep sending messages, and what we test next]

## Result (filled in when it ends, not before)

**The metric:** [number, on how many cases] · **Which threshold it met:** [success, failure, or too few cases]

**What we did, per the decision rule:** [...] and the `DECISIONS.md` line that records it.
