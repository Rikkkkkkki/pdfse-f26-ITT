# Architecture

**Save this file as:** `03-build/architecture/architecture.md`

One diagram, one line of why per layer. Designed for reliable, zero-config deployment by Week 7.

## The diagram

```mermaid
flowchart LR
  A["Learner Browser (Phone / Desktop)"] --> B["Next.js 15 App (Vercel)"]
  B --> C["PostHog Analytics (/ingest reverse proxy)"]
  B --> D[("Neon Serverless Postgres (commitments, plan_usage)")]
  B --> E["Google Gemini API (AI plan, /api/plan)"]
```

## The stack, one line per layer

| Layer | Choice | Why we can deploy it by Week 7 (who has done it before, or the free tier that makes it easy) |
|---|---|---|
| Hosting | Vercel | Free Hobby tier connects directly to our GitHub repository with automatic builds and instant HTTPS preview URLs. |
| App framework | Next.js 15 (TypeScript + Tailwind CSS) | Industry standard React App Router with instant TypeScript type-checking and unified API routes. |
| Database | Neon Postgres (Serverless) | AWS us-east-2 (United States) database with zero-setup serverless connection pooling via `@neondatabase/serverless`. |
| Analytics | PostHog Cloud (EU) | Fixed for the course; reverse-proxied via `/ingest` in `next.config.ts` to prevent client ad-blocker dropoff. |
| Messages out | None in Sprint 1 | Not required for the single-screen commitment journey. |
| AI provider (since 2 Dec) | Google Gemini API, free tier, called only from `/api/plan` on our server | Free tier, no card; safety layers (daily cap, burst limit, kill switch) are in `03-build/evals/prompt-v0.md`. |
| Sign-in | None in Sprint 1 | Deliberately omitted to eliminate onboarding friction; learners commit to their stack immediately. |

**Layers we deliberately do not have in Sprint 1:** No authentication/login, no multi-tenant database migrations, and no background workers.

## The journey through the stack

| Step | Layer that handles it | Event fired |
|---|---|---|
| 1 · Learner opens app | Browser + Vercel CDN | `$pageview` |
| 2 · Learner picks a stack (or asks for an AI plan) | Client React state; `/api/plan` for the plan | `stack_selected` (`plan_requested`, `plan_shown`, `plan_failed`) |
| 3 · Learner reviews locked stack | Client React component | - |
| 4 · Learner clicks "Commit to This Stack" | Client handler | `user_commits_stack` ★ (North Star) |
| 5 · Learner checks Day 1 milestones / copies command | Client clipboard & state | `starter_command_copied`, `milestone_step_toggled` |

## Secrets and data

- **Secrets live in:** `app/.env.local` (and Vercel Project Environment Variables). `.env*` is confirmed listed in `.gitignore` at the repository root.
- **Personal data we store, and where:** no names, contacts or accounts. PostHog events carry stack IDs and names, counts and timings, and `has_idea` (true or false), never the project idea text; Neon holds one row per lock (`commitments`) and a daily plan count (`plan_usage`). The idea text stays in the learner's browser and goes to Gemini only when they press Make my plan. Full list: `07-legal/privacy-notice.md`.
- **The one thing in this design most likely to break on deploy day:** PostHog ingest rewrite proxy if `NEXT_PUBLIC_POSTHOG_KEY` is omitted in Vercel project environment settings.

**Correction, 13 Dec (TTC):** the journey table first named events that never fired (`learner_opens_app`, `learner_selects_category`; see the 2026-12-01 note in `03-build/analytics/event-schema.md`), the database was listed in Frankfurt (it is in AWS us-east-2), and the data line said events carry the idea text (they never did). Neon and the Gemini API are now shown as live layers.
