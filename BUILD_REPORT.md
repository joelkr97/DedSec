# CivicTrack Next.js — Build Report

**Location:** `~/workspace/civictrack-nextjs` (344 KB source tree; `node_modules/` and
`.next/` were removed after verification — run `npm install` before building)
**Stack:** Next.js 14.2.35 (latest 14.2 patch) + React 18 + TypeScript + Tailwind 3.4,
Leaflet + OpenStreetMap, Supabase JS client. No paid dependencies.
**Target repo:** `joelkr97/DedSec` (branch `main`) → Vercel free plan. Not pushed or
deployed by this build — ready for the parent agent to push/deploy.

## What was built

- **Pages (13):** landing (`/`, live stats computed from data, How It Works,
  categories, recent complaints), auth login/register/forgot (`/auth/*`),
  citizen dashboard (`/dashboard`), report an issue (`/report`, photo upload +
  GPS/map location picker), track by ID (`/track/[id]`, status timeline +
  updates + reopen), public issues list/map with filters (`/issues`),
  admin dashboard (`/admin`), department dashboard (`/department`),
  notifications (`/notifications`), About, Contact.
- **API routes (17):** auth register/login/logout/me/forgot/reset; complaints
  list/create and detail/update; admin overview/logs/users (create/update/delete);
  notifications; settings; media; health; contact.
- **Super Admin (sole owner):** `joelkazhudadiyil@gmail.com` is reserved in
  `lib/types.ts`. No hardcoded password, no demo admin account. Joel claims it
  by registering with that email and choosing a password in-app (one-time;
  a second claim is rejected). Server-side role checks on every admin route
  (`lib/auth.ts` `guardUserChange` + `requireRole`); ordinary users cannot
  self-promote or change their own role; the Super Admin cannot be demoted,
  suspended or deleted (also enforced by Postgres triggers in
  `supabase/migrations/002_rls.sql`).
- **Admin dashboard:** user add/edit/suspend/delete, role assignment, session
  revocation; complaint moderation (status, department, assignee, remark);
  analytics (by category/status/department, resolution rate — all computed
  from real data); content & media library (add/delete images); website
  settings; system health + audit/error log; contact messages.
- **Persistence:** Supabase PostgreSQL when `NEXT_PUBLIC_SUPABASE_URL` /
  `NEXT_PUBLIC_SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY` are set —
  complaint reads/writes go through `lib/supabase-data.ts` (with demo-store
  fallback on error), images can go to Supabase Storage. Full migrations in
  `supabase/migrations/001_init.sql` (tables, indexes, seed categories/
  departments) and `002_rls.sql` (RLS policies + Super Admin protection
  triggers). `.env.example` provided; **no `.env` file and no secrets in code**.
- **Demo mode (no keys):** fully working end-to-end on a seeded in-memory
  store (18 clearly-labelled DEMO complaints around Kochi). The header and
  landing page show "Demo mode — no Supabase keys set". Stats are computed
  from the data, never hardcoded. Every button does something real; no
  placeholder pages and no public demo admin/staff sign-in.
- **Docs:** `README.md` (setup, Supabase setup, Vercel deploy, GitHub push,
  Super Admin claim, limitations), `.gitignore` (`.env*`, `node_modules`, `.next`).

## What was verified (2026-12-07, local production build)

- `npm install` clean; `npm run build` — **passed** (30/30 static pages, all
  routes listed, no type errors). Next upgraded 14.2.5 → 14.2.35 for a patched
  security release.
- `npm start` on port 3100: landing `200` and renders "Your City. Your Voice"
  + live stats; `/issues` and `/admin` return `200`; `/api/health` returns
  `{"status":"ok","mode":"demo","complaints":18,"users":0}`.
- Live API smoke tests (in-memory store only — test accounts vanished when the
  server stopped, nothing test-related is in the codebase):
  - Citizen registration → role `citizen`; citizen `GET /api/admin/users` → **403**.
  - Citizen submitted a complaint → `CT-2026-0019`, status Submitted.
  - Registering `joelkazhudadiyil@gmail.com` → role `super_admin`; admin
    overview → **200** with live stats (19 complaints after the test one).
  - Second registration with the owner email → **409** (already exists).
  - Citizen attempting to create a `super_admin` via the admin API → **403**.
  - Super Admin demoting themself → **403** ("protected").
  - Super Admin updating CT-2026-0019 to Verified → **200**; the citizen
    immediately received a notification ("Your complaint … is now Verified").
  - Forgot-password in demo mode returned a recovery code on screen, as documented.
- No secrets found by grep in the source tree; no `.env` file present.

## Limitations / things the parent agent should know

1. **Demo-mode data is in-memory per server instance** — it resets on restart /
   redeploy and is not shared across Vercel serverless instances. Supabase is
   required for durable, shared data (migrations + wiring provided).
2. **Auth uses the app's own server-side store** (SHA-256 salted password
   hashes, httpOnly session cookies) in this build. Supabase Auth is *not*
   silently claimed: the `profiles` table references `auth.users`, and the
   README documents Supabase Auth as the next migration step. Complaint data
   and media *do* use Supabase when configured.
3. **Demo-mode images are data URLs, max ~500 KB**; configure Supabase Storage
   for larger uploads.
4. **Demo-mode password reset shows the recovery code on screen** (no email
   provider configured); with Supabase, use email reset.
5. The Leaflet map needs internet access for OpenStreetMap tiles at runtime.
6. `node_modules/` and `.next/` were deleted after verification to keep the
   push clean (344 KB). Run `npm install && npm run build` to re-verify.
7. Not pushed to GitHub and not deployed to Vercel — that is the parent
   agent's next step (repo `joelkr97/DedSec`, Vercel free plan, no env vars
   needed for demo mode).
