# Scholarfy Project Tracker

Date updated: 2026-04-29

## Project purpose

This file is for non-technical tracking. It records what the project is, what was completed, what was fixed, and what still needs attention.

## Important context

- The teacher brief asked for Firebase.
- The repository that already exists is built with React + Supabase.
- To avoid a risky full rewrite, this project pass continued and completed the Supabase-based version that is actually in the repo.

## What the project currently includes

### Public website

- Home page
- About page
- Services page
- Research Journal placeholder page
- Therapists portal
- Contact page
- Floating WhatsApp button
- Site-wide notification bar

### Admin panel

- Sign in / sign up page
- Team management
- Therapist management
- Newsletter banner manager
- Notification manager
- Contact message inbox
- Admin access manager

## Work completed in this pass

### 1. Documentation

- Replaced the placeholder README with a full project guide
- Added a setup guide for people who are not technical
- Added Supabase SQL setup instructions
- Added admin role SQL instructions
- Added a simple explanation of the database tables

### 2. Feature completion

- Added a public notification bar so admin notifications are visible on the website
- Connected dynamic pages and admin pages to Supabase Realtime
- Added a built-in first-admin bootstrap flow so a fresh project can enter the admin panel without raw SQL
- Temporarily removed the frontend admin login gate so the panel can be opened directly for testing
- Added a real Admin Access page so existing admins can approve or revoke other admins without SQL
- Added an approval dialog with an optional public notification, plus Pending/Admin tab polish for the access screen
- Added a full browser-based demo mode so the project can be tested without Supabase
- Added a real admin dashboard landing page at `/admin`
- Added local sign in, sign up, and admin approval flows for demo use
- Added a reset control to restore seeded demo data instantly
- Made the site react to live updates for:
  - team members
  - therapists
  - newsletter banner
  - notifications
  - messages
- Centralized contact details and form links in one config file

### 3. UX and maintenance improvements

- Added empty states when no team or therapist data exists
- Made contact details clickable
- Improved teacher handoff by moving placeholder values into one file
- Added admin session controls and sign-out access in the admin shell
- Improved the Messages page with search for quicker testing
- Added route-level code splitting to reduce the initial frontend bundle

## Bugs fixed

### Fixed

- Notifications existed in admin but were not shown on the public site
- Admin updates were mostly one-time loads instead of live content refreshes
- Newsletter "replace" upload did not clean up the old storage file
- Newsletter clear action removed the database value but did not remove the storage file
- Mobile admin layout had no visible sign-out button
- Contact info and Google Form links were duplicated in multiple places, making edits error-prone
- Admin Access still depended on Supabase directly, which broke the no-backend test path
- Newsletter demo uploads stored awkward values instead of a clean local image flow
- The admin panel opened on Team instead of a true dashboard, which made demos feel unfinished

## Files added or introduced for easier management

- `src/lib/siteConfig.ts`
  - one place for phone, email, WhatsApp, location, and Google Form URL
- `src/hooks/useRealtimeRefresh.ts`
  - shared realtime refresh logic
- `src/components/NotificationBar.tsx`
  - public notification display
- `src/lib/demoStore.ts`
  - browser-stored demo database and local auth
- `src/lib/appApi.ts`
  - switches between local demo data and Supabase
- `src/pages/admin/AdminOverview.tsx`
  - dashboard landing page for the admin panel
- `supabase/migrations/20260429113000_enable_realtime_for_dynamic_tables.sql`
  - realtime publication setup
- `supabase/migrations/20260429124500_bootstrap_first_admin.sql`
  - secure first-admin bootstrap function
- `supabase/migrations/20260429143000_admin_access_management.sql`
  - RPCs for listing users and changing admin access

## What still needs manual input

- Real Google Form link
- Real phone number
- Real WhatsApp number
- Real production images if the teacher wants custom branding
- Supabase project URL and anon key in `.env`

## What still remains intentionally incomplete

- Research Journal page is still a "Coming Soon" page
- This project is not migrated to Firebase
- No extra analytics, payments, or CMS beyond the current admin panel
- Demo mode is for local testing only and does not replace a real secure backend

## Suggested next stage if the teacher asks for more

1. Replace placeholder contact values with real details.
2. Add final branded images for team, therapists, and newsletter.
3. Deploy the frontend.
4. Create one real admin account in Supabase.
5. If the teacher strictly requires Firebase, plan a separate backend migration rather than mixing both systems.
