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

- Wed 2 Dec: **Off-plan:** the AI plan feature (`/api/plan`) went live today, before the experiment ends (TTC added `GEMINI_API_KEY` and `DATABASE_URL` in Vercel). Per the rule above, every lock with `used_ai_plan = true` from today on is reported separately and does not count toward the thresholds.
- Wed 2 Dec: **The suspicion above is confirmed for the baseline:** PostHog (20 to 26 Nov, read 2 Dec) shows 12 of the 13 who locked ticked all three Day 1 steps on a single day. As written above, this experiment then measures the wrong thing: the run records that instead of a verdict, and the decision rule's failure branch does not apply. Decided 12 Dec: stop sending messages (see Result).
- Fri 4 Dec (TT): Sent the next-day follow-up message to 1 learner; reply was a brief polite acknowledgment (along the lines of "yes, sure, will") without confirming whether step 1 worked.
- Sun 6 Dec (TT): Sent the next-day follow-up message to 1 learner; reply was similarly brief ("yes, sure, will") without specific step-1 feedback.

## Result (filled in when it ends, not before)

**The metric:** PostHog (SQL insight on `user_commits_stack` per day, Tbilisi time, 20 Nov to 12 Dec, read 12 Dec by TTC): **0 new locks between 2 and 6 Dec**, so there is no Dec 2–6 cohort for the retention tile to read and no `used_ai_plan` split (no lock carries `used_ai_plan = true` yet). The last lock was on 26 Nov; the 16 lock events found match the readout's 16. Neither of the two people TT messaged appears as a new lock in the window, so they locked before it or with analytics blocked; 2 learners messaged by TT on 4 Dec and 6 Dec (both gave brief "yes, sure, will" acknowledgments with no confirmation of step 1 or returning) · **Which threshold it met:** too few cases (2 messaged, < 5 required); additionally, the baseline Day-0 completion finding (12 of 13 ticked all 3 steps on day 0) and `/api/plan` going live on Dec 2 invalidate a standard threshold verdict per the pre-registered rules above.

**What we did, per the decision rule:** stopped, and did not run the 5 extra days the rule asks for when fewer than 5 are messaged. The run already showed the bet was aimed at the wrong drop: 12 of 13 finished all three Day 1 steps on the lock day, so there was no step 2 to come back for, and the two people messaged replied "yes, sure" without a step to report. The two learners we know stopped broke on the same evening: Giorgi-K (log 11) had no npm, so he stopped before step 1, and Konstantin-T (log 13) hit a step-2 error with a project none of our four stacks fit; a next-day message would not have reached either. The one who did come back, Sandro-K (log 12), had finished on day 0 and came looking for day-two steps that do not exist. No reminder is built in Sprint 3. Recorded in `DECISIONS.md` as Wk11, pivot the roadmap: Sprint 3 works on what comes after Day 1 and on the step-2 break.
