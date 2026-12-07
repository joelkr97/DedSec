# CivicTrack — Public Grievance and Civic Issue Reporting System

A complete, production-ready Next.js (App Router + TypeScript + Tailwind CSS) web
application. Citizens report civic issues with a photo and a map location, get a
unique complaint ID, and track it from **Submitted → Under Review → Verified →
Assigned → In Progress → Resolved** (plus Rejected / Reopened). Administrators
manage users, complaints, departments, content, settings and system health.
Department staff see only the complaints assigned to their department.

**Project Group 4** — Kishore MM, Jithesh Kumar, Joel K R, Jeevith AS, Ganesh Raj.
Faculty Guide: Mrs. Nithyashree R.

## Quick start (demo mode — no keys needed)

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start   # production build
```

With no Supabase variables set, the app runs in **demo mode**: it works end-to-end
using a seeded, clearly-labelled demo data store (18 DEMO complaints). The header
shows "Demo mode — no Supabase keys set" and the landing page says so too. Demo
data lives only in server memory, so it resets when the server restarts — that is
expected in demo mode.

## How Joel claims Super Admin (sole owner)

- Super Admin email: **joelkazhudadiyil@gmail.com** — reserved in code
  (`lib/types.ts` → `SUPER_ADMIN_EMAIL`).
- There is **no hardcoded password and no demo admin account**.
- To claim it: open the deployed site, go to **Register**, register with
  `joelkazhudadiyil@gmail.com` and choose your own password. That one-time
  registration creates the sole Super Admin account.
- After that, sign in with that email and password. Registering with that email
  again is rejected, citizen registration with it is blocked once claimed, and
  the account cannot be demoted, suspended or deleted by anyone (enforced in
  `lib/auth.ts` `guardUserChange` and by database triggers in
  `supabase/migrations/002_rls.sql`).
- Ordinary users can never self-promote: role changes are checked server-side
  on every admin API route — never by trusting client-side role information.
- Password reset in demo mode uses a recovery code shown on screen (no email
  provider is configured in demo mode); with Supabase configured, use Supabase
  Auth email reset instead.

## Roles

| Role | Can do |
| --- | --- |
| Citizen | Register, report issues (photo + GPS/map), track by ID, reopen own resolved complaint, notifications |
| Department Staff | View/update only complaints assigned to their department, add remarks and resolution evidence |
| Admin | Everything a citizen can do, plus user management, complaint moderation, analytics, media, settings, logs |
| Super Admin | Everything, plus granting roles; the sole initial Super Admin is the owner email above |

## Pages

Landing (`/`) · Login / Register / Forgot password (`/auth/*`) · Citizen dashboard
(`/dashboard`) · Report an issue (`/report`) · Track by ID (`/track/[id]`) ·
Public issues list + Leaflet/OpenStreetMap map with filters (`/issues`) · Admin
dashboard (`/admin`: Overview, Users, Complaints, Content & Media, Settings,
System & Logs, Contact Messages) · Department dashboard (`/department`) ·
Notifications (`/notifications`) · About (`/about`) · Contact (`/contact`).

## API routes (all server-side, role-checked)

- `POST /api/auth/register|login|logout`, `GET /api/auth/me`, `POST /api/auth/forgot|reset`
- `GET|POST /api/complaints`, `GET|PATCH /api/complaints/[id]`
- `GET /api/admin/overview`, `GET /api/admin/logs`, `GET|POST /api/admin/users`, `PATCH|DELETE /api/admin/users/[id]`
- `GET|PATCH /api/notifications`, `GET|PATCH /api/settings`, `GET|POST|DELETE /api/media`, `GET /api/health`, `GET|POST /api/contact`

## Supabase setup (optional, for live data)

1. Create a project at https://supabase.com, then in the SQL editor run, in order:
   `supabase/migrations/001_init.sql` then `supabase/migrations/002_rls.sql`.
2. Create a public Storage bucket named `civictrack-media` (for complaint/media uploads).
3. Copy `.env.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server only — never put it in a `NEXT_PUBLIC_` variable)
4. Restart the app. The header will show "Supabase connected" and complaint
   data will be read from / written to Supabase PostgreSQL.

> Note: when Supabase is configured, complaint data is stored in Supabase
> PostgreSQL (`lib/supabase-data.ts`) and images can be uploaded to Supabase
> Storage; the demo in-memory store is the fallback if a Supabase call fails.
> Authentication/sessions in this build use the app's own server-side store
> with SHA-256 salted password hashes (no passwords are ever stored in plain
> text). The `profiles` table in the migrations references Supabase Auth users,
> so moving auth to Supabase Auth is a documented next step — it is not
> silently claimed as done.

## Deploy to Vercel (free plan)

1. Push this folder to GitHub (e.g. `joelkr97/DedSec`, branch `main`).
2. In Vercel, **Add New → Project → Import** that repository.
3. Framework preset: **Next.js**. Build command: `npm run build`. Output: default.
4. No environment variables are required for demo mode. For live data, add the
   three Supabase variables above in Vercel → Settings → Environment Variables.
5. Deploy. The site is public at `https://<project>.vercel.app`.

## Deploy to GitHub

```bash
git init
git add .
git commit -m "CivicTrack — Next.js production build"
git branch -M main
git remote add origin https://github.com/joelkr97/DedSec.git
git push -u origin main
```

Never commit `.env.local` or any real secrets — `.gitignore` already excludes
`.env*`, `node_modules` and `.next`.

## Limitations

- Demo mode data is in-memory per server instance: it resets on restart/redeploy
  and is not shared between Vercel serverless instances. Use Supabase for
  durable, shared data.
- Demo-mode images are stored as data URLs (max ~500 KB per image); configure
  Supabase Storage for larger uploads.
- Demo-mode password reset shows the recovery code on screen because no email
  provider is configured; with Supabase, use email reset.
- The Leaflet map loads OpenStreetMap tiles from the public tile server at
  runtime (an internet connection is required for the map tiles).
