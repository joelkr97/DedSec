# CivicTrack v2 — build report (1 Jan 2027)

New presentation-ready version: redesigned landing (live stats, urgent list),
clear Login / Register / Forgot tabs with show/hide password, state-aware admin
guidance via `/api/auth/status`, one-time Super Admin setup for
joelkazhudadiyil@gmail.com (no hardcoded password; owner registers first and
lands in the Admin Dashboard), scrypt password hashing, secure session cookie
in production, and no session tokens exposed by the admin users API.

Verified: `npm run build` passes; 31/31 end-to-end checks on the production
build (auth, admin claim, citizen report/track, admin status update,
forgot/reset, all key pages, mobile viewport); mobile + desktop screenshots
checked. Demo mode (no Supabase keys): seeded DEMO complaints, in-memory store
resets on redeploy/restart. See README for Supabase setup.
