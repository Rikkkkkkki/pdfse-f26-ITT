# Field-week readout

One page on what real people did between Lab 7 and Lab 8. Counts, never percentages. Source for every count: the public PostHog dashboard linked in `README.md` ("Stacklock north star"), read on 2026-12-01.

**Our state:** A: real people used it.

## 1. Is it real?

| Source | Count of `user_commits_stack` | Window | How it was counted |
|---|---|---|---|
| PostHog | 13 people; 16 events | Fri 20 Nov to Thu 26 Nov 2026 (first and last day with any commit: 20 Nov and 25 Nov) | People: funnel insight `Pageview → stack_selected → user_commits_stack`, last step. Events: 16, PostHog SQL insight counting `user_commits_stack` per `person_id`, 20 to 26 Nov, localhost hosts excluded, read 2026-12-02 (13 rows) |
| Database | none | same | The Neon `commitments` table did not exist during the field week; `/api/commit` was built on 30 Nov and is not deployed yet (no Vercel access). |

**Match:** cannot be checked for the field week, and we say so instead of claiming it. Two things follow. First, 13 people versus 16 events means some people locked more than once (each new browser counts as a new person in PostHog, and `stack_recommitted` is a separate event, so the repeats are unexplained). Per person: 11 fired it once, 1 twice, 1 three times, so 3 events are repeats from 2 people. Second, the reconcile against SQL starts the day `DATABASE_URL` is set in Vercel; from then on both counts are compared every week.

**Internal filter:** "Filter out internal and test users" is on (confirmed by TTC, 2026-12-02).

## 2. Prediction against reality

**Our prediction, pasted from `sprint-2.md` exactly as committed:** "By Lab 8: 12 `user_commits_stack` events from real external learners, not our team. Also: at least 6 `starter_command_copied` events. We are wrong if: fewer than 4 learners lock a stack, or if more than 60% drop off between category selection and committing."

| What we predicted | Predicted | Real |
|---|---|---|
| `user_commits_stack` from real external learners | 12 | 13 people (16 events) |
| `starter_command_copied` | at least 6 | 9 events from 7 people (5 of them among the 13 who locked in the window) |
| Of the 5 learners we sent it to, how many locked | (not predicted) | 5 of 5 |

**Did "we are wrong if" fire?** No. 13 people locked a stack, not fewer than 4. Between selecting and committing, 2 of 15 stopped, not more than 60% (9 of 15 would have had to stop).

**What the prediction did not foresee:** only 5 of the 13 are people we sent the link to. The other 8 came from the link being passed around in group chats and among friends. We do not know who they are, or whether they are in our ICP (first-time builders) or classmates trying a friend's project.

## 3. Where people stop

| Journey step (event name, pasted) | Count, real people only |
|---|---|
| `$pageview` (opened the page; shown as "Pageview" in the funnel) | 17 |
| `stack_selected` | 15 |
| `user_commits_stack` (north star) | 13 |
| Came back on any later day and ticked a Day 1 step (`milestone_step_toggled`, retention tile, day 1 to day 7) | 0 |

What the 13 who locked did between 20 and 26 Nov (PostHog SQL insight per `person_id`, localhost hosts excluded, read 2026-12-02). Each count is "did it at least once", in any order, not a strict funnel, and not limited to the day of the lock:

| Event, among the 13 who locked | People |
|---|---|
| `milestone_step_toggled` | 12 |
| `day1_proof_submitted` | 9 |
| `starter_command_copied` | 5 |

**Added 2026-12-02:** of the 13, 12 ticked all three Day 1 steps, and all 12 did every tick on a single day; 1 ticked fewer (same SQL source, counting distinct `step_index` values ever set to completed). So "0 came back" mostly describes people who had no step left to tick. A tick shows the box was clicked, not that the step was done.

**Widest drop:** between locking a stack and coming back: 13 locked, 0 came back on a later day. Before the lock the drops are 2 (17 to 15) and 2 (15 to 13).

## 4. Who is standing at the drop

**The actor:** the learner, after the lock, once the tab is closed. Nothing in StackLock reaches them after that: no account, no email, no reminder.

| Person or group (code names) | What reached them | What they did | What they did not do |
|---|---|---|---|
| Giorgi-K, 1st-year CS student (log 01) | Messenger DM from TTC | Opened, picked a stack, locked it | Come back on a later day |
| Nika-K, aspiring game dev (log 05) | Messenger DM from TTC | Opened, picked a stack, locked it | Come back on a later day |
| Mariam-T, frontend switcher (log 06) | Messenger message from TT | Opened, picked a stack, locked it | Come back on a later day |
| Konstantin-T, career changer (log 07) | Messenger / email from TT | Opened, picked a stack, locked it | Come back on a later day. His project (an Excel automation tool, log 07) fits none of our four stacks, so whatever he locked was a forced fit |
| Sandro-K, 2nd-year student (log 08) | Messenger DM from IG | Opened, picked a stack, locked it | Come back on a later day |
| 8 people from group chats and friends | The link, forwarded | Opened; 8 locked [check against the funnel's persons list] | Come back on a later day |

"Did not come back" for each named person is inferred from the total: 0 of 13 returned, so none of the five did. Which stack each one locked, and whether they ticked steps on the first day, is not yet matched to names.

**One count that sizes the drop, and where it came from:** 0 of 13. Retention tile on the shared dashboard: cohorts by first `user_commits_stack`, returning with `milestone_step_toggled`; cohort sizes 4 (20 Nov), 2 (21 Nov), 1 (22 Nov), 3 (23 Nov), 2 (24 Nov), 1 (25 Nov); day 1 to day 7 are 0 in every cohort.

## 5. What the data refuses to say

The retention tile cannot tell a learner who finished all three steps on the first evening (and had no reason to return) from one who closed the tab and gave up. That difference decides what we build next.

| Question | Who we ask (code name) | Asked by, and by when |
|---|---|---|
| After you locked the stack, what did you do that evening, and what happened next? | Giorgi-K | TTC; logged as `11-student-kutaisi.md` |
| Did you run the starter command? Where did you stop? | Sandro-K | IG; logged as `12-student-kutaisi.md` |
| Which stack did you lock for the Excel tool, and did it make sense for it? | Konstantin-T | TT, 4 Dec; logged as `13-careerchanger-tbilisi.md` |

Every conversation is logged in `01-discovery/interview-logs/`, numbered on from log 10. Ask "what happened next?", not "did you get stuck?" (log 10's note on leading questions).

## 6. Claims

**Direction (two claims our counts support):**
1. Getting people to a lock is not where StackLock is weak: 13 of 17 people who opened the page locked a stack, including all 5 we sent it to.
2. Nobody came back: 0 of 13 who locked returned on a later day to tick a step.

**Not yet (one claim we are tempted to make, and who we must ask first):** "Learners give up after locking because the Day 1 steps are too hard." The counts cannot separate giving up from finishing on day 0. Ask Giorgi-K and Sandro-K first (section 5).

## 7. What changes

**Comes off the plan:** more work on the screen before the lock (layout, category cards, copy). 13 of 15 who selected a stack also locked it; there is little left to win there.

**Goes on:** what happens after the lock. 0 of 13 came back. Experiment 1 (`03-build/experiments/experiment-1.md`) tests a hand-sent follow-up message the day after a lock. The AI plan (Wk8 line) also goes on, for a different reason: Konstantin-T's project fits none of our four stacks, and the fixed list made him pick one anyway.

Added to `DECISIONS.md`:

`Wk8 · Field-week read: predicted 12, real 13 people (5 we sent it to, 8 from forwarded links); widest drop after the lock, 13 locked and 0 came back on a later day, actor: the learner; pre-lock screen work comes off, day-after follow-up goes on as experiment 1 · evidence: 03-build/analytics/break-readout.md, 03-build/experiments/experiment-1.md · owner: TTC`

**Update, 12 Dec (after Experiment 1):** the "not yet" claim above is now answered. 12 of 13 who locked ticked all three Day 1 steps on the lock day, so "0 came back" mostly means nothing was left to do, not giving up. The two learners we know stopped broke the same evening: Giorgi-K (log 11, no npm, before step 1) and Konstantin-T (log 13, step-2 error, no stack fit his project). Sandro-K (log 12) finished on day 0 and came back the next day for day-two steps; his visit ticked nothing, so the retention tile cannot see it. The three follow-ups do not fully match PostHog (13 Dec check): all three say they locked `web`, which none of the 13 did, and the data has one person with fewer than three ticks, where the logs describe two. We keep the PostHog counts as the numbers and the logs as what learners told us; each log carries a data-check line. Experiment 1 stopped at 2 messaged, with no verdict. So "day-after follow-up goes on" is withdrawn: the roadmap pivots to what comes after Day 1 and to the step-2 break (`DECISIONS.md`, Wk11).

## 8. Who is next

**Our field table as a funnel:** asked 5 · link delivered 5 · opened 5 · did the first step (`stack_selected`) 5 · reached the north star 5. Plus 8 people we did not ask, who came through forwarded links.

| Next person (code name, role) | Channel, and our evidence for it | Sent by | Sent in the lab? |
|---|---|---|---|
| Nick-K, self-taught, building a Telegram bot (log 03) | Messenger. He allowed a follow-up; all 5 field-week learners were reached by Messenger and all 5 locked | IG | yes |
| Student5-K, 3rd-year, habit tracker (log 10) | In person at the student club, where TTC met him; agreed to a follow-up | TTC | yes |
| Ana-T, design student, portfolio site (log 09) | Messenger, the channel she was first reached on; allowed a follow-up | TT | yes |
| Giorgi-K's friend (log 01 commitment: "introduced a friend with the same situation") | Through Giorgi-K, on Messenger | TTC | no: in the 5 Dec follow-up (log 11) Giorgi-K allowed one more message but no introductions |
| Two classmates of Davit (log 04: "always ask me where to start") | Through Davit, via Tatia's friend. Second-hand lead, weaker evidence | TT | yes |

**The exact message we sent:** "Hi, it's [name] from the StackLock team, we talked in October about your [project]. Last week 13 people used it to lock one stack for their project. Could you try it on Thursday evening and tell us what you did after you locked it?"

**Target before Lab 9:** 5 new people holding a working link.
