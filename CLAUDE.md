# Claude/Agent Quick Reference

This file mirrors the main project instructions for coding agents.
Canonical detailed guidance lives in `AGENTS.md`.

## Use these defaults
- Treat `AGENTS.md` as the source of truth.
- Keep all generated content relevant to Nigerian/African audiences.
- Do not use em dashes or emojis in AI-generated copy.
- Keep reply drafts concise for X (target <= 240 chars).

## Product context
- JobHunch: African-focused jobs, workplace reviews, application tracking.
- Renwize: subscription reminders and SaaS spend control.

## Module behavior summary
- `/generate`: image generation is optional and defaults off.
- `/replies`: no Twitter API fetching; always draft from pasted text; has product + tone selectors.
- `/newsletter`: generate/edit/send and store in Supabase.
- `/` and `/queue`: queue management with optimistic updates.

## Data and APIs
- Read credentials from `.env.local`.
- Use Supabase JS client; no migration files.
- Keep compatibility with Next.js App Router and current shadcn/ui setup.

## Validation
After major edits, run:
- `npm run lint`
- `npm run build`
