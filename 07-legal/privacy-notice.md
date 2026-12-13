# Privacy notice: StackLock

**Status:** linked from the live page (consent line under Make my plan). Checked against the code on 2026-12-01, threat check added 2026-12-12. Contact email and retention decided 2026-12-12; no gaps remain.

**Who we are:** a student team (Tatia Tkeshelashvili, Tornike Tchkoidze, Irakli Giguashvili) building StackLock for a university course. **Contact:** Chkoidze.Tornike@kiu.edu.ge.

## What we hold, why, where, who sees it

| What | Why | Where | Who sees it |
|---|---|---|---|
| Which stack you chose and locked, whether you typed a project idea (yes or no, not the text), how many stacks you looked at, how long you were on the page, which Day 1 steps you ticked, whether you copied the starter command, whether you unlocked your stack to change it (with how many steps you had done), the host name (not the full link) of any proof link you paste | To see whether people get from the first screen to a locked stack, and where they stop | PostHog, EU region (`eu.posthog.com`), through our own domain at `/ingest` | The three team members, and a public read-only dashboard shared with the course staff that shows counts only |
| What PostHog collects on its own (its default settings, which we left on): which buttons and links you click and their label text (`$autocapture`), clicking the same spot many times quickly (`$rageclick`), when you leave the page (`$pageleave`), and how fast the page loaded (`$web_vitals`). It does not record what you type into a box. If you click a link, the link's address can be recorded; as of 13 Dec 2026 none of 525 recorded clicks holds one | To see where people get stuck on the page and whether it loads fast enough | PostHog, EU region | The three team members |
| A random ID that PostHog stores in your browser, your approximate location from your IP address and your browser and device type | To count people instead of clicks, and to tell phone from laptop | PostHog, EU region | The three team members |
| One row per lock: time, event name, stack, whether you typed an idea, and that random ID | To check PostHog's counts against our own database | Neon Postgres, AWS us-east-2 (United States) | The three team members |
| Your IP address, when you press Make my plan | To limit plan requests to 5 a minute per address, so nobody can use up the free AI quota | Our server's memory only (Vercel, United States); not written to a database or log by our code. Vercel, our host, also keeps its standard request logs, which include IP addresses | The three team members, through Vercel |
| Your stack, your project text, the plan you got, ticked steps and proof link, saved so the page remembers you | So a refresh does not lose your progress | Your own browser (localStorage) only. It is not sent to us. | You |
| The project text you type, only when you press Make my plan | To write your stack and Day 1 steps | Sent from our server to Google (Gemini API) over HTTPS, for that one request. We do not save it on our server, in PostHog or in Neon | Google. We use the Gemini API free tier, under which Google may use what you type, and the plan it writes, to improve its products, and human reviewers at Google may read it (Gemini API Additional Terms of Service: ai.google.dev/gemini-api/terms). This is the main reason not to type anything private. The team does not see it |
| That you asked for a plan, how many characters you typed (not the text), which stack the plan chose, how long it took, or why it failed; and whether the stack you locked came from the plan | To check the plan feature works and is fast enough (see `03-build/reliability/slo-sheet.md`) | PostHog, EU region | The three team members |

## What we do not collect

No name, email, phone number, account or password. The page has no login. We do not set advertising cookies or sell data. The typed project text is not stored by us: it is not in PostHog or Neon, and our server passes it to Google without saving or logging it. The only thing the plan feature writes to Neon is a count of plan requests per day (date and number, nothing about you) (checked in `app/app/api/plan/route.ts` on 2026-11-30).

## The project text and the AI provider

What you type in the project box stays on your device until you press **Make my plan**. Then it is sent to Google's Gemini API so it can write your plan. We use Google's free tier, so Google may keep it, use it to improve its products, and have people review it. Do not type names, phone numbers, emails or anything private there. If you do not press the button, nothing you typed is sent, and you can still pick a stack from the fixed list.

**Consent line (live on the page, under the button):** "We send what you type to Google's Gemini AI to write your plan, and Google may use it to improve its products. Don't include names, contacts or anything private. By pressing Make my plan you agree. Or pick a stack from the list instead. Privacy notice" (the last two words link to this file).

## How long we keep it

PostHog events and Neon rows are kept for the length of the course project and deleted by 31 January 2027 (decided 2026-12-12). Your saved progress stays in your own browser until you clear it. You can ask us to delete the data tied to your random ID earlier; we need that ID from you (in your browser's PostHog storage) to find it.

## Your choices

- Block the analytics: ad blockers work, and the page still works without them.
- Clear it from your browser: clearing site data removes your random ID and your saved progress.
- Ask us to delete what we hold about you: email the contact above.

## Changes

If the data we hold changes (for example, we start storing the project text), this notice changes first and the date at the top is updated.

**Last checked against the code:** 2026-11-30 by TTC, again on 2026-12-12 with the threat check. The properties above match `app/app/page.tsx` (`stack_selected`, `user_commits_stack`, `stack_recommitted`, `milestone_step_toggled`, `starter_command_copied`, `day1_proof_submitted`, `change_selection_clicked`, `plan_requested`, `plan_shown`, `plan_failed`), `app/app/api/plan/route.ts` and the `commitments` table in `app/db/schema.sql`.

## What we checked

Six questions, asked of our two busiest flows: **asking for an AI plan** (page → `/api/plan` → Gemini) and **locking a stack** (page → PostHog `user_commits_stack` + `/api/commit` → Neon `commitments`). Checked against the code on 2026-12-12 by TTC.

| Question | What could happen | Why it is possible today | What we did, or "known gap" |
|---|---|---|---|
| Who could pretend to be someone else? | Someone sends fake `user_commits_stack` events, or fake lock rows to `/api/commit` with any random ID, and they count as real learners | There is no login. The PostHog project key is public in the page, and `/api/commit` accepts any well-formed request: it has no origin check or rate limit | Both only accept fixed values (`/api/commit` takes only our two event names and our four stack IDs, and stores no free text), so a fake can inflate a count but cannot plant content. Readout counts come from PostHog with the internal filter on and are read per person. **Known gap:** forged requests from a script would be counted |
| What could be changed that should not be? | The plan shown to a learner could say something we did not intend: a stack outside our list, or steps with harmful content | The plan is written by a model from text the learner types | The model must answer in a fixed JSON shape and we check it in code: `stack_id` must be one of `web`, `bot`, `game`, `mobile` or `none`, there must be exactly 3 non-empty steps, Google's safety filters block medium-and-above harm, and a refusal shows an error instead of a plan. The learner's lock and progress live only in their own browser, so nobody else can edit them |
| What could someone do and then deny? | A learner says "I never locked that" or "I never asked for a plan" | We hold a random browser ID and a time, not a person. The plan request is not logged with any ID on our server | **Known gap**, accepted on purpose: we do not want to know who people are, and nothing in StackLock is a promise or a payment that someone would need to deny |
| What could the wrong person see? | (1) Google sees the project text. (2) Someone else on a shared or borrowed device sees the project text, plan and proof link. (3) The public dashboard shows learner activity | (1) The plan needs the text, and the Gemini free tier lets Google keep and review it. (2) Progress is saved in the browser's localStorage. (3) The dashboard is shared without a login so evaluators can read it | (1) The consent line under the button says so before anything is sent; nothing is sent unless the button is pressed; our server never logs or stores the text; a code check rejects any plan that repeats an email or phone number from the input. (2) **Known gap**: we tell learners how to clear site data (Your choices). (3) The dashboard shows counts only, no IDs or text |
| What could be made unavailable? | Someone spams `/api/plan` until our free Gemini quota is gone, so real learners get no plan; or fills the `commitments` table | The endpoint is public, and the free tier has a small daily quota | `/api/plan`: only our own page origin is accepted, at most 5 requests per minute per IP, at most 200 model calls a day in total (counted in Neon), a fallback chain of 3 models, a 16 s time budget, and a kill switch (`PLAN_ENABLED=false`). If the plan fails, the learner can still pick from the fixed list and lock. **Known gap:** `/api/commit` has no rate limit; a flood would add rows but not stop the page, because the page does not wait for it |
| Who could do more than they are meant to? | Text typed into the project box tells the model to ignore its rules ("prompt injection") or to reveal its prompt | Learner text goes into the prompt | The text is wrapped in `<project>` tags and the system prompt says it is data, never instructions (eval cases 15 and 16 test this with code check 6, and pass in run 03: `03-build/evals/results/run-03.md`). The model has no tools and cannot write anything: it only returns JSON that we validate, and nothing is stored or acted on until the learner locks. The proof link only accepts `http`/`https`, so it cannot run a script |
