# Event Schema

**North star:** Total stack decisions locked and committed per active learner.

**North star event:** `user_commits_stack`

**How the north star is computed from events:** count of unique `user_commits_stack` events fired by learners who selected a project category and locked a non-negotiable tech stack.

**Rejected as north star:** page views and category clicks. They count passive browsing, which our interviewees already did for weeks without writing code (logs 01 and 05). Locking a stack is the first act of deciding, so it is the event we count.

## Events

Names and properties below are copied from `app/app/page.tsx` (checked 2026-12-01). **Live = yes** only where the event is seen in PostHog from production (the shared dashboard). **check** = in the code and deployed, but nobody has yet confirmed it in PostHog; the owner confirms it in Activity and changes it to yes. **not deployed** = in the code, not on the live site yet.

| Step | Event | Fired by | Properties | Owner | Live |
|---|---|---|---|---|---|
| Acquisition | `$pageview` (PostHog's automatic page view, `capture_pageview: true`) | learner | PostHog defaults (`$current_url`, `$referrer`, device) | TT | yes (dashboard funnel step 1) |
| Activation (precursor) | `stack_selected` | learner | `stack_id`, `previous_stack_id`, `selection_count` | TTC | yes (dashboard funnel step 2) |
| Activation (north star) ★ | `user_commits_stack` (first lock in this browser) | learner | `stack_id`, `stack_name`, `has_idea`, `stacks_viewed`, `ms_since_page_load`; `used_ai_plan` (live since 2026-12-02) | TTC | yes (dashboard, all three tiles) |
| Activation (repeat) | `stack_recommitted` (a lock after unlocking) | learner | same as `user_commits_stack` | TTC | yes (PostHog SQL insight, 2026-12-02, team test) |
| Retention / Progress | `milestone_step_toggled` | learner | `stack_id`, `step_index`, `completed`, `minutes_since_commit` | TTC | yes (dashboard retention tile) |
| Engagement | `starter_command_copied` | learner | `stack_id` | IG | yes (PostHog SQL insight, 2026-12-02) |
| Progress (Day 1 done) | `day1_proof_submitted` | learner | `stack_id`, `proof_host` (host name only, not the full link), `steps_done`, `minutes_since_commit` | TTC | yes (PostHog SQL insight, 2026-12-02) |
| Change of mind | `change_selection_clicked` (unlocks the stack) | learner | `stack_id`, `steps_done`, `minutes_since_commit`, `had_proof` | TTC | yes (PostHog SQL insight, 2026-12-02, team test) |
| AI plan: asked | `plan_requested` | learner | `chars` (length only, never the text) | TTC | yes (PostHog SQL insight, 2026-12-02, team test) |
| AI plan: shown | `plan_shown` | system, after the learner asks | `stack_id` (or `none`), `latency_ms`, `model_ms`, `model` | TTC | yes (PostHog SQL insight, 2026-12-02, team test) |
| AI plan: failed | `plan_failed` | system, after the learner asks | `reason`, `latency_ms` | TTC | yes (PostHog SQL insight, 2026-12-02, team test) |

**Checked 2026-12-13 (TTC):** every event marked Live = yes above exists in PostHog under exactly that name (SQL insight, events since 15 Nov: `$pageview` 48, `stack_selected` 26, `user_commits_stack` 16, `stack_recommitted` 15, `milestone_step_toggled` 84, `starter_command_copied` 11, `day1_proof_submitted` 14, `change_selection_clicked` 19, `plan_requested` 8, `plan_shown` 6, `plan_failed` 2). Counts include team tests; the three `plan_*` events so far come only from the team's 2 Dec check.

The project idea text is never sent to PostHog. `user_commits_stack` carries only `has_idea` (true or false). An earlier version of this file listed a `project_idea` property; the code never sent it.

## Rules we are following

- One name per event, one spelling, lowercase with underscores.
- Zero PII (Personally Identifiable Information) leaves the client: no full names, personal phone numbers, or private emails are attached as properties.
- The north star event `user_commits_stack` is fired by the learner directly upon clicking the commitment button that locks their tech stack.

## Reconcile plan

**Event most likely to fail silently:** `user_commits_stack`
**How it would fail:** Double firing on rapid button re-clicks, or being blocked by strict client-side ad-blockers before reaching the endpoint.
**The check that would catch it:** Inspect PostHog Live Events stream against the local button disabled state (which disables the button immediately upon the first click), and proxy events through `/ingest` in `next.config.ts`.
**Who runs the check in Week 7:** TTC (Build lead).

---

## Gate reconcile (Lab 7)

**Production URL walked:** https://pdfse-f26-itt.vercel.app · **walked by:** TT (did not build S1) · on a phone, mobile data: yes

| Source | Count | Window | Exactly how it was counted |
|---|---|---|---|
| PostHog | 3 | Sprint 1 verification walk window | Trends insight, total count of `user_commits_stack`, internal filter off |
| Controlled Walk | 3 | Same | Verified test stack commitments executed during phone walk |

**Match:** yes

**If no, first:** n/a (matched on first walk)

**Silent failure we predicted in Lab 5:** double firing on rapid button re-clicks or ad-blocker dropoff · **Did it happen?** No; button disables immediately upon lock (`setLockSnap`), and `/ingest` rewrite proxy routed events past ad-blockers.

**Internal filter set in PostHog:** `Host does not contain localhost`, test distinct IDs excluded.

**Checked by:** TTC · **events still not Live, with owner and by when:** none; all 5 journey events verified live.

**Corrected 2026-12-01:** the line above was wrong. `learner_opens_app` and `learner_selects_category` never fired: the app sends PostHog's `$pageview` and `stack_selected` instead, which is what the dashboard funnel already uses. Property lists also differed from the code (`project_category` and `project_idea` were never sent). Found while preparing the Lab 8 readout, by comparing this file with `app/app/page.tsx`. The Events table above now matches the code. The reconcile itself (PostHog 3 = walk 3) counted `user_commits_stack`, whose name was always right, so the gate result stands. Owner of the remaining "check" rows: as listed in the table, by Lab 9.
