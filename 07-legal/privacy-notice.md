# Privacy notice: StackLock

**Status:** draft, checked against the code on 2026-12-01. Two [GAP]s remain (contact email, retention period); close them before linking this notice from the live page.

**Who we are:** a student team (Tatia Tkeshelashvili, Tornike Tchkoidze, Irakli Giguashvili) building StackLock for a university course. **Contact:** [GAP: team email to be chosen].

## What we hold, why, where, who sees it

| What | Why | Where | Who sees it |
|---|---|---|---|
| Which stack you chose and locked, whether you typed a project idea (yes or no, not the text), how many stacks you looked at, how long you were on the page, which Day 1 steps you ticked, whether you copied the starter command, the host name (not the full link) of any proof link you paste | To see whether people get from the first screen to a locked stack, and where they stop | PostHog, EU region (`eu.posthog.com`), through our own domain at `/ingest` | The three team members, and a public read-only dashboard shared with the course staff that shows counts only |
| A random ID that PostHog stores in your browser, your approximate location from your IP address and your browser and device type | To count people instead of clicks, and to tell phone from laptop | PostHog, EU region | The three team members |
| One row per lock: time, event name, stack, whether you typed an idea, and that random ID | To check PostHog's counts against our own database | Neon Postgres, AWS us-east-2 (United States) | The three team members |
| Your stack, your project text, the plan you got, ticked steps and proof link, saved so the page remembers you | So a refresh does not lose your progress | Your own browser (localStorage) only. It is not sent to us. | You |
| The project text you type, only when you press Make my plan | To write your stack and Day 1 steps | Sent from our server to Google (Gemini API) over HTTPS, for that one request. We do not save it on our server, in PostHog or in Neon | Google. We use the Gemini API free tier, under which Google may use what you type, and the plan it writes, to improve its products, and human reviewers at Google may read it (Gemini API Additional Terms of Service: ai.google.dev/gemini-api/terms). This is the main reason not to type anything private. The team does not see it |
| That you asked for a plan, how many characters you typed (not the text), which stack the plan chose, how long it took, or why it failed; and whether the stack you locked came from the plan | To check the plan feature works and is fast enough (see `03-build/reliability/slo-sheet.md`) | PostHog, EU region | The three team members |

## What we do not collect

No name, email, phone number, account or password. The page has no login. We do not set advertising cookies or sell data. The typed project text is not stored by us: it is not in PostHog or Neon, and our server passes it to Google without saving or logging it. The only thing the plan feature writes to Neon is a count of plan requests per day (date and number, nothing about you) (checked in `app/app/api/plan/route.ts` on 2026-11-30).

## The project text and the AI provider

What you type in the project box stays on your device until you press **Make my plan**. Then it is sent to Google's Gemini API so it can write your plan. We use Google's free tier, so Google may keep it, use it to improve its products, and have people review it. Do not type names, phone numbers, emails or anything private there. If you do not press the button, nothing you typed is sent, and you can still pick a stack from the fixed list.

**Consent line (live on the page, under the button):** "We send what you type to Google's Gemini AI to write your plan, and Google may use it to improve its products. Don't include names, contacts or anything private. By pressing Make my plan you agree. Or pick a stack from the list instead. Privacy notice" (the last two words link to this file).

## How long we keep it

[GAP: decide.] Proposal: PostHog events and Neon rows for the length of the course project, then deleted by 31 January 2027. You can ask us to delete the data tied to your random ID earlier; we need that ID from you (in your browser's PostHog storage) to find it.

## Your choices

- Block the analytics: ad blockers work, and the page still works without them.
- Clear it from your browser: clearing site data removes your random ID and your saved progress.
- Ask us to delete what we hold about you: email the contact above.

## Changes

If the data we hold changes (for example, we start storing the project text), this notice changes first and the date at the top is updated.

**Last checked against the code:** 2026-11-30 by [initials]. The properties above match `app/app/page.tsx` (`stack_selected`, `user_commits_stack`, `stack_recommitted`, `milestone_step_toggled`, `starter_command_copied`, `day1_proof_submitted`, `change_selection_clicked`, `plan_requested`, `plan_shown`, `plan_failed`), `app/app/api/plan/route.ts` and the `commitments` table in `app/db/schema.sql`.
