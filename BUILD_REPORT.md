# CivicTrack v2 — build report (1 Jan 2027)

Presentation version matched to the original in-app CivicTrack in Joel's
PPT/report screenshots: dark theme everywhere (page #0a1622, header #071c2f,
cards #122333, borders #1e3a52, yellow #ffd166, Public Sans), aerial city
photo hero, 6 stat cards (18 / 6 / 33% / 6.7 days / 10 / 7), How It Works,
8 category cards with Lucide icons, photo complaint cards with the original
18 demo records/dates/statuses, Public Issues list + Karnataka map with
"Select a pin" sidebar, centred 3-tab login with dashed Demonstration card,
About (Team — Group 4 / Faculty Guide) and Contact matched to screenshots.
No emoji icons; professional compact buttons/typography throughout.

Login/admin: joelkazhudadiyil@gmail.com is the sole Super Admin, enforced
server-side, no hardcoded password. Until claimed, a yellow-bordered
"Super Admin setup — site owner" card on Login/Register lets Joel create his
password (at least 10 characters) and land in the Super Admin Dashboard.
Every other email registers as a citizen only.

Verified: `npm run build` passes; 31/31 end-to-end checks on the production
build (auth, admin claim, citizen report/track, admin status update,
forgot/reset, all key pages, mobile viewport); desktop + mobile screenshots
compared against Joel's original screenshots. Demo mode (no Supabase keys):
seeded DEMO complaints, in-memory store resets on redeploy/restart — if it
resets, Register again with the owner email to re-claim admin. See README
for Supabase setup. Image credits in public/images/CREDITS.md (binary images
deploy via Vercel upload; the GitHub snapshot push carries text files only).
