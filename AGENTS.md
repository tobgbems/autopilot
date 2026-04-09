<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# AutoPilot Project Guide

## Product overview
AutoPilot is a marketing automation dashboard for two SaaS products:

- JobHunch: workplace reviews, vetted jobs, and application tracking for Nigerian/African professionals.
- Renwize: subscription tracking and renewal reminders for Nigerian/African tech users.

Primary audience and tone: Nigerian/African context first, natural local phrasing, practical and clear.

## Tech stack
- Next.js App Router
- Tailwind CSS + shadcn/ui
- Supabase (`@supabase/supabase-js`)
- OpenAI API (GPT-4o and DALL-E 3)
- MailerLite API
- Twitter API package is installed but not used in reply drafting flow

## Environment variables
Use values from `.env.local` only:

- `OPENAI_API_KEY`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `TWITTER_API_KEY`
- `TWITTER_API_SECRET`
- `TWITTER_ACCESS_TOKEN`
- `TWITTER_ACCESS_SECRET`
- `MAILERLITE_API_KEY`
- `MAILERLITE_JOBHUNCH_GROUP_ID`
- `MAILERLITE_RENWIZE_GROUP_ID`

## Existing Supabase tables
- `content_queue`
  - id, product, type, platform, content, image_url, status, scheduled_at, created_at
- `newsletters`
  - id, product, subject, body, sent_at, created_at
- `replies`
  - created manually in Supabase SQL editor (see SQL comment block in `app/api/replies/route.ts`)

## Current app modules and routes

### Module 4: Content Queue
- Pages: `/` and `/queue`
- Key features: grouped by draft/approved/posted, filtering, stats, edit/mark posted/delete
- API: `app/api/content/route.ts`, `app/api/content/[id]/route.ts`

### Module 1: Content Generator
- Page: `/generate`
- Inputs: product, content type, tone, optional context, optional image generation checkbox
- Important behavior:
  - Default is text-only generation
  - DALL-E image generation only if checkbox is enabled
- API: `app/api/generate/route.ts`

### Module 2: Reply Drafter
- Page: `/replies`
- Inputs: product selector, tone selector, optional topic, source text textarea
- Important behavior:
  - No Twitter API fetch in drafting flow
  - Always draft reply from pasted text
  - Keep replies concise for X (target <= 240 chars)
  - Do not force product mention
- API: `app/api/replies/route.ts`

### Module 3: Newsletter Writer
- Page: `/newsletter`
- Inputs: product, subject, bullet points
- Features: generate with GPT-4o, edit, send via MailerLite, save sent record
- API: `app/api/newsletter/route.ts`

## Prompt and copy constraints
Apply to all generated copy:
- Do not use em dashes.
- Do not use emojis.
- Keep voice culturally relevant for Nigerian/African users.
- Avoid generic Western SaaS phrasing.

## UI constraints
- Neutral dashboard shell colors.
- Product colors only in product badges/chips.
- Mobile responsive.
- Dark mode supported.

## Reliability and UX conventions
- Show clear API failure toasts.
- Use optimistic updates in queue actions with rollback on failure.
- Provide retry actions for OpenAI generation failures.

## Agent editing rules for this repo
- Do not add Supabase migration files.
- Use existing Supabase tables directly via JS client.
- Keep code TypeScript-first and App Router compatible.
- Run `npm run lint` and `npm run build` after substantial changes.
