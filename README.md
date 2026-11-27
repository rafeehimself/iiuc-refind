# IIUC ReFind

Lost & found website for IIUC campus. React.js + Supabase (Auth, PostgreSQL, Storage) + Tailwind CSS.
Everything is behind login: logged-out visitors only see a landing page with no data.

## Features
- Register / log in (Supabase Auth), session kept across reloads
- Report lost or found items with a photo (private storage bucket, signed URLs)
- Search and filter by keyword, category, location and date (filters live in the URL)
- Claim system: claimant sends proof, reporter accepts or rejects, status becomes Returned
- Possible matches, claim timeline, notifications with unread badge
- Dashboard (my reports, incoming claims, claims I sent)
- Admin panel: stats, user block/unblock, pending claims, delete reports
- Security enforced by Row Level Security in the database, not just by the UI

## Setup
1. Set up the database first with the separate `iiuc-refind-supabase` package (schema, rules, storage).
2. In Supabase, copy the project URL and the publishable key (Settings > API Keys).
3. Keep both for the next step.
4. `cp .env.example .env` and fill in both values.
5. `npm install` then `npm run dev`
6. Register in the app, then make yourself admin in the SQL Editor:
   `update public.profiles set role = 'admin' where email = 'your@email.com';`

## Rules
- Only the publishable key goes in the frontend. Never put the secret / service_role key in this project.
- Never commit `.env`.

## Deploy (Vercel / Netlify)
Add the two `VITE_` variables in the host settings. `vercel.json` and `public/_redirects` are already
included, so routes like `/dashboard` work after a refresh.

## Structure
```
src/
  lib/         supabase client, constants, helpers
  context/     AuthContext (session + profile), ToastContext
  components/  Navbar, ProtectedRoute, ItemCard, ItemImage, ClaimRow, Sections
  pages/       Landing, Home, Auth, Items, ReportItem, ItemDetail, Dashboard, Admin
```
